import { useEffect, useRef } from 'react';
import { dayLabel, timeLabel, type Batch, type Week } from './routine-api';

type Props = Week & {
  batches: Pick<Batch, 'id' | 'name'>[];
  teachers: ReadonlyMap<string, string>;
};

const printCss = `
  #weekly-report { display: none; }
  @media print {
    /* Suppress browser metadata so it cannot overlap the report bands. */
    @page {
      size: A4 landscape;
      margin: 0 9mm;
      /* Move the page count into the space reserved at the foot of each sheet. */
      @bottom-right {
        content: counter(page) " / " counter(pages);
        margin-top: -12mm;
        margin-bottom: 6mm;
        width: 19mm;
        text-align: center;
        vertical-align: middle;
        font: bold 9pt Arial, sans-serif;
        color: white;
        background: #252137;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
    html:has(#weekly-report), body:has(#weekly-report) { background: white !important; color-scheme: only light !important; display: block !important; margin: 0 !important; height: auto !important; overflow: visible !important; }
    body :has(#weekly-report) { display: contents !important; }
    body *:not(:has(#weekly-report), #weekly-report, #weekly-report *) { display: none !important; }
    #weekly-report { display: block; isolation: isolate; }
    #weekly-report .watermark {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      width: 95mm; height: auto; opacity: .065; z-index: -1; pointer-events: none;
    }
    #weekly-report .band {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1mm 3mm; font: 9pt/1.3 Arial, sans-serif;
      color: #fff !important; background: #252137 !important;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    #weekly-sheet thead .band { margin: 7mm 0 2mm; }
    #weekly-sheet tfoot { display: table-footer-group; }
    #weekly-sheet tfoot .band { margin: 2mm 0 13mm; }
    #weekly-sheet { display: table !important; width: 100%; border-collapse: collapse; table-layout: fixed;
      font: 10pt/1.25 Arial, "Noto Sans Bengali", sans-serif; color: black; background: transparent; }
    #weekly-sheet thead { display: table-header-group; }
    #weekly-sheet thead th { text-align: center; padding-bottom: 3mm; font-weight: normal; }
    #weekly-sheet strong { font-size: 14pt; }
    #weekly-sheet tr, #weekly-sheet article { break-inside: avoid; }
    #weekly-sheet tbody th, #weekly-sheet td { border: .25mm solid #444; padding: 1.4mm 2mm;
      overflow-wrap: anywhere; white-space: normal; word-break: normal; }
    #weekly-sheet tbody th { vertical-align: middle; text-align: center; }
    #weekly-sheet td { vertical-align: top; text-align: left; }
    #weekly-sheet article + article { border-top: .2mm dotted #777; margin-top: 1mm; padding-top: 1mm; }
  }
`;

function PrintTime() {
  const ref = useRef<HTMLTimeElement>(null);
  useEffect(() => {
    const update = () => {
      if (ref.current) ref.current.textContent = new Date().toLocaleString('en-GB', {
        timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short', hour12: true,
      }) + ' · Dhaka';
    };
    update();
    window.addEventListener('beforeprint', update);
    return () => window.removeEventListener('beforeprint', update);
  }, []);
  return <time ref={ref} />;
}

export function WeeklyPrint({ days, exams, batches, teachers }: Props) {
  if (!days.length) return null;
  return <>
    <style>{printCss}</style>
    <section id="weekly-report">
    {/* A real image prints even when background graphics are disabled. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="watermark" alt="" src="/logo.png?v=20261019" loading="eager" />
    <table id="weekly-sheet">
    <colgroup><col style={{width:'31mm'}}/><col span={12}/></colgroup>
    <thead><tr><th colSpan={13}>
      <div className="band"><b>Zahid Admission Care</b><PrintTime /></div>
      <strong>Weekly timetable</strong><br/>
      {days[0].date} – {days[days.length-1].date} · Asia/Dhaka
    </th></tr></thead>
    <tbody>{days.flatMap(day => {
      const dailyExams = exams.filter(e => e.date === day.date);
      const groups = batches.flatMap(batch => {
        const entries = day.entries.filter(e => e.status !== 'cancelled' && e.batchIds.includes(batch.id));
        const actual = dailyExams.filter(e => e.batchIds.includes(batch.id) &&
          !entries.some(r => r.examId === e.id && r.start === e.start));
        const items = [...entries, ...actual].sort((a,b) => a.start.localeCompare(b.start));
        return items.length ? [{batch, items}] : [];
      }).sort((a,b) => a.items[0].start.localeCompare(b.items[0].start));

      // Twelve equal tracks let one, two, three or four batches share the full row.
      return Array.from({length: Math.max(1, Math.ceil(groups.length / 4))}, (_, i) => {
        const row = groups.slice(i * 4, i * 4 + 4);
        return <tr key={day.date + '-' + i}>
          <th scope="row">{dayLabel(day.date)}</th>
          {!row.length && <td colSpan={12}>—</td>}
          {row.map(({batch, items}) => <td key={batch.id} colSpan={12 / row.length}>
            <b>{batch.name}</b>
            {items.map(item => {
              if (!('kind' in item)) return <article key={'exam-' + item.id}>
                {timeLabel(item.start)}{item.durationMinutes ? ' · ' + item.durationMinutes + ' min' : ''}
                <div><b>Exam</b> {item.title}</div>
              </article>;
              const details = [item.teacherName || (item.teacherId && teachers.get(item.teacherId)), item.room].filter(Boolean);
              return <article key={item.id}>
                {timeLabel(item.start)} – {timeLabel(item.end)}
                <div><b>{item.kind === 'class' ? 'Class' : 'Exam plan'}</b> {item.title}{item.status === 'draft' && ' (Draft)'}</div>
                {!!item.topics.length && <div>Topic · {item.topics.map(t => t.name).join(', ')}</div>}
                {!!details.length && <div>{details.join(' · ')}</div>}
              </article>;
            })}
          </td>)}
        </tr>;
      });
    })}</tbody>
    <tfoot><tr><th colSpan={13}>
      <div className="band"><span>zahidadmission-care.com/admin/academic-routine</span><span>{days[0].date} – {days[days.length-1].date}</span></div>
    </th></tr></tfoot>
    </table>
    </section>
  </>;
}
