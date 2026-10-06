type RegistryPdfOptions = { date: string; batch: string; exam: string; inquiry: string; search?: string };

export async function downloadRiskRegistryPdf(rows: any[], options: RegistryPdfOptions, onProgress?: (pages: number) => void) {
  const { jsPDF } = await import('jspdf');
  await document.fonts.ready;
  const width = 1120, height = 792, margin = 36, lineHeight = 20;
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PDF rendering is unavailable in this browser.');
  ctx.scale(2, 2);
  const fontFamily = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const font = (bold = false, size = 15) => { ctx.font = (bold ? 'bold ' : '') + size + 'px ' + fontFamily; };
  const wrap = (value: unknown, available: number): string[] => {
    const lines: string[] = [];
    for (const paragraph of String(value ?? '—').split(/\r?\n/)) {
      let current = '';
      for (const word of paragraph.split(/\s+/)) {
        if (ctx.measureText((current ? current + ' ' : '') + word).width <= available) {
          current = (current ? current + ' ' : '') + word;
        } else {
          if (current) lines.push(current);
          current = '';
          for (const char of Array.from(word)) {
            if (current && ctx.measureText(current + char).width > available) {
              lines.push(current); current = '';
            }
            current += char;
          }
        }
      }
      lines.push(current);
    }
    return lines.length ? lines : [''];
  };
  const columns = [238, 270, 218, 322];
  const headings = ['Student / phone / roll', 'Batch / exam', 'Guardian / phone', 'Inquiry / note / follow-up'];
  const filterText = 'Batch: ' + options.batch + ' · Exam: ' + options.exam + ' · Inquiry: ' + options.inquiry +
    (options.search ? ' · Search: ' + options.search : '');
  let y = 0, pageCount = 0;
  const beginPage = () => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#111827'; font(true, 19);
    ctx.fillText('Zahid Admission Care — Missed Exam Registry', margin, 38);
    font(false, 14);
    // A long filter description is printed on its own lines without clipping.
    const filterLines = wrap(filterText, width - margin * 2);
    if (filterLines.length > 12) throw new Error('Filter description is too long for a PDF. Shorten the search and try again.');
    filterLines.forEach((line, i) => ctx.fillText(line, margin, 64 + i * 18));
    ctx.fillText('Date: ' + options.date + ' · Records: ' + rows.length, margin, 86 + (filterLines.length - 1) * 18);
    y = 100 + (filterLines.length - 1) * 18;
    ctx.fillStyle = '#e5e7eb'; ctx.fillRect(margin, y, width - margin * 2, 30);
    ctx.fillStyle = '#111827'; font(true, 14);
    let x = margin;
    headings.forEach((title, i) => { ctx.fillText(title, x + 8, y + 20); x += columns[i]; });
    y += 30; font();
  };
  const finishPage = async () => {
    font(false, 12); ctx.fillStyle = '#374151';
    ctx.fillText('Date: ' + options.date, margin, height - 20);
    ctx.fillText('Page ' + (pageCount + 1), width - margin - 90, height - 20);
    if (pageCount > 0) pdf.addPage();
    // Encode outside the uninterrupted rendering loop; avoid a base64 PNG copy
    // and jsPDF's expensive PNG decoding/compression for every report page.
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Could not render the PDF page.')), 'image/jpeg', 0.9);
    });
    const image = new Uint8Array(await blob.arrayBuffer());
    pdf.addImage(image, 'JPEG', 0, 0, 297, 210);
    pageCount++;
    onProgress?.(pageCount);
    // Allow progress, input and paint events between pages on slower devices.
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  };
  try {
  beginPage();
  for (const student of rows) {
    font();
    const values = [
      (student.fullName || '—') + '\nPhone: ' + (student.phoneNumber || '—') + '\nID: ' + (student.studentId || '—') + ' · OMR: ' + (student.omrRoll || '—'),
      (student.batch?.name || '—') + '\n' + (student.exam?.title || '—'),
      (student.guardianName || '—') + '\n' + (student.guardianPhone || '—'),
      (student.inquiry?.status || 'NOT_CONTACTED').replace(/_/g, ' ') + '\n' +
        (student.inquiry?.note || '—') + (student.inquiry?.nextFollowUpAt ? '\nFollow-up: ' + student.inquiry.nextFollowUpAt : ''),
    ];
    const lines = values.map((value, i) => wrap(value, columns[i] - 16));
    const count = Math.max(...lines.map((column) => column.length));
    const fullRowHeight = count * lineHeight + 16;
    const freshCapacity = height - 46 - (130 + (wrap(filterText, width - margin * 2).length - 1) * 18);
    if (fullRowHeight <= freshCapacity && y + fullRowHeight > height - 46) {
      await finishPage(); beginPage();
    }
    let offset = 0;
    while (offset < count) {
      let capacity = Math.floor((height - 46 - y - 16) / lineHeight);
      if (capacity < 1) { await finishPage(); beginPage(); capacity = Math.floor((height - 46 - y - 16) / lineHeight); }
      const take = Math.min(capacity, count - offset);
      const rowHeight = take * lineHeight + 16;
      let x = margin;
      ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = 1;
      lines.forEach((column, i) => {
        ctx.strokeRect(x, y, columns[i], rowHeight);
        ctx.fillStyle = '#111827';
        const visibleLines = i < 3 && offset >= column.length ? column.slice(0, take) : column.slice(offset, offset + take);
        visibleLines.forEach((line, index) => ctx.fillText(line, x + 8, y + 22 + index * lineHeight));
        x += columns[i];
      });
      y += rowHeight; offset += take;
      if (offset < count) { await finishPage(); beginPage(); }
    }
  }
  if (!rows.length) { ctx.fillStyle = '#111827'; ctx.fillText('No missed students match these filters.', margin + 8, y + 30); }
  await finishPage();
  await pdf.save('missed-exam-registry-' + options.date + '.pdf', { returnPromise: true });
  } finally {
    // Release the backing bitmap after success or any rendering/download error.
    canvas.width = 0;
    canvas.height = 0;
  }
}
