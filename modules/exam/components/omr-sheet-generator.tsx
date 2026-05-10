import React, { useEffect, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import api from '@/lib/api-client';

interface OMRSheetGeneratorProps {
  exam: any;
  courseTitle: string;
  batchName: string;
  numberOfSets?: number;
}

// Fixed 100-slot layout constants
const TOTAL_SLOTS = 100;
const ROWS_PER_COL = 20;
const NUM_COLS = 5;
const OPTIONS = ['A', 'B', 'C', 'D'];
const REG_DIGITS = 10;
const SET_CODES = ['A', 'B', 'C', 'D'];
const TIMING_MARK_COUNT = 22;

export const OMRSheetGenerator = React.forwardRef<HTMLDivElement, OMRSheetGeneratorProps>(({ exam, courseTitle, batchName, numberOfSets = 4 }, externalRef) => {
  const internalRef = useRef<HTMLDivElement>(null);
  
  const setRefs = (element: HTMLDivElement) => {
    internalRef.current = element;
    if (typeof externalRef === 'function') {
      externalRef(element);
    } else if (externalRef) {
      externalRef.current = element;
    }
  };

  if (!exam) return null;

  // Build the 5-column answer grid
  const columns: number[][] = [];
  for (let col = 0; col < NUM_COLS; col++) {
    const start = col * ROWS_PER_COL + 1;
    const end = Math.min(start + ROWS_PER_COL - 1, TOTAL_SLOTS);
    const group: number[] = [];
    for (let q = start; q <= end; q++) group.push(q);
    columns.push(group);
  }

  // Auto-Calibration: Measure all bubble positions and send to backend
  useEffect(() => {
    if (!exam?._id || !internalRef.current) return;
    
    const timer = setTimeout(async () => {
      const container = internalRef.current;
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      if (containerRect.width === 0) return;

      const layoutMap: Record<string, any> = {
        qr: null,
        bubbles: {},
        regBubbles: [],
        setBubbles: {},
        timingMarksRight: [],
      };

      // Measure QR
      const qrEl = container.querySelector('[data-omr-qr]');
      if (qrEl) {
        const rect = qrEl.getBoundingClientRect();
        layoutMap.qr = {
          x: rect.left - containerRect.left,
          y: rect.top - containerRect.top,
          width: rect.width,
          height: rect.height
        };
      }

      // Measure Answer Bubbles
      const bubbles = container.querySelectorAll('[data-omr-bubble]');
      bubbles.forEach(b => {
        const id = b.getAttribute('data-omr-bubble');
        if (!id) return;
        const [qNum, opt] = id.split('-');
        if (!layoutMap.bubbles[qNum]) layoutMap.bubbles[qNum] = {};
        const rect = b.getBoundingClientRect();
        layoutMap.bubbles[qNum][opt] = {
          x: (rect.left - containerRect.left) + (rect.width / 2),
          y: (rect.top - containerRect.top) + (rect.height / 2),
          width: rect.width,
          height: rect.height
        };
      });

      // Measure Registration Bubbles
      const regBubbles = container.querySelectorAll('[data-omr-reg]');
      regBubbles.forEach(b => {
        const id = b.getAttribute('data-omr-reg');
        if (!id) return;
        const [col, row] = id.split('-').map(Number);
        if (!layoutMap.regBubbles[col]) layoutMap.regBubbles[col] = [];
        const rect = b.getBoundingClientRect();
        layoutMap.regBubbles[col][row] = {
          x: (rect.left - containerRect.left) + (rect.width / 2),
          y: (rect.top - containerRect.top) + (rect.height / 2),
          width: rect.width,
          height: rect.height
        };
      });

      // Measure Set Code Bubbles
      const setBubbles = container.querySelectorAll('[data-omr-set]');
      setBubbles.forEach(b => {
        const setCode = b.getAttribute('data-omr-set');
        if (!setCode) return;
        const rect = b.getBoundingClientRect();
        layoutMap.setBubbles[setCode] = {
          x: (rect.left - containerRect.left) + (rect.width / 2),
          y: (rect.top - containerRect.top) + (rect.height / 2),
          width: rect.width,
          height: rect.height
        };
      });

      // Measure Timing Marks (Right edge)
      const rightMarks = container.querySelectorAll('[data-omr-timing-right]');
      rightMarks.forEach(b => {
        const idx = Number(b.getAttribute('data-omr-timing-right'));
        const rect = b.getBoundingClientRect();
        layoutMap.timingMarksRight[idx] = {
          x: (rect.left - containerRect.left) + (rect.width / 2),
          y: (rect.top - containerRect.top) + (rect.height / 2),
          width: rect.width,
          height: rect.height
        };
      });

      try {
        await api.post(`/exam/${exam._id}/omr-layout`, layoutMap);
        console.log('[OMR] Auto-calibrated layout map sent to server.');
      } catch (err) {
        console.error('[OMR] Failed to save layout map', err);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [exam._id, exam.questions?.length, exam.questionsToShow]);

  return (
    <div className="absolute top-0 left-0 -z-[9999] opacity-0 pointer-events-none">
      <style type="text/css" media="print">
        {`
          @page { size: A4 landscape; margin: 0; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        `}
      </style>
      <div 
        ref={setRefs} 
        className="bg-white text-black relative box-border overflow-hidden"
        style={{
          width: '297mm',
          height: '210mm',
          fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Arial, sans-serif",
          pageBreakAfter: 'always',
        }}
      >
        {/* ====== FIDUCIAL CORNER MARKERS ====== */}
        <div className="absolute top-[3mm] left-[3mm] w-[4mm] h-[4mm] bg-black" />
        <div className="absolute top-[3mm] right-[3mm] w-[4mm] h-[4mm] bg-black" />
        <div className="absolute bottom-[3mm] left-[3mm] w-[4mm] h-[4mm] bg-black" />
        <div className="absolute bottom-[3mm] right-[3mm] w-[4mm] h-[4mm] bg-black" />

        {/* ====== TIMING MARKS — RIGHT EDGE (matching physical sheet) ====== */}
        <div className="absolute right-[3mm] top-[10mm] flex flex-col" style={{ gap: '6.5mm' }}>
          {Array.from({ length: TIMING_MARK_COUNT }).map((_, i) => (
            <div 
              key={`tr-${i}`}
              data-omr-timing-right={i}
              className="bg-black"
              style={{ width: '4mm', height: '2.5mm' }}
            />
          ))}
        </div>

        {/* ====== MAIN CONTENT AREA ====== */}
        <div 
          className="absolute flex flex-col"
          style={{
            top: '8mm',
            left: '8mm',
            right: '10mm',
            bottom: '6mm',
          }}
        >
          {/* ======== TOP SECTION: HEADER + STUDENT INFO + ROLL NUMBER ======== */}
          <div className="flex" style={{ marginBottom: '2mm', gap: '3mm' }}>

            {/* LEFT: Logo & Branding */}
            <div className="flex items-center shrink-0" style={{ width: '75mm' }}>
              <div className="flex items-center" style={{ gap: '3mm' }}>
                {/* Logo circle */}
                <div 
                  className="rounded-full border-[2.5px] border-[#c0392b] flex items-center justify-center shrink-0"
                  style={{ width: '18mm', height: '18mm' }}
                >
                  <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
                    <path d="M20 4L4 14L20 24L36 14Z" fill="#c0392b" opacity="0.8"/>
                    <path d="M8 16V28L20 34L32 28V16" stroke="#c0392b" strokeWidth="2" fill="none"/>
                    <rect x="19" y="14" width="2" height="12" fill="#c0392b"/>
                    <circle cx="20" cy="12" r="3" fill="#c0392b"/>
                  </svg>
                </div>
                <div className="flex flex-col">
                  <h1 
                    className="font-black text-[#c0392b] leading-none"
                    style={{ fontSize: '22pt' }}
                  >
                    জাহিদ
                  </h1>
                  <span 
                    className="font-bold text-[#c0392b] leading-tight"
                    style={{ fontSize: '8pt', letterSpacing: '0.05em' }}
                  >
                    এ্যাডমিশন কেয়ার
                  </span>
                </div>
              </div>
            </div>

            {/* CENTER: Student Info Fields (pink background like physical sheet) */}
            <div className="flex-1 flex flex-col" style={{ gap: '1mm' }}>
              {[
                { label: 'Name:', key: 'name' },
                { label: 'Batch Name:', key: 'batch' },
                { label: 'Exam Name:', key: 'exam' },
                { label: 'Exam Date:', key: 'date' },
              ].map((field, idx) => (
                <div 
                  key={field.key}
                  className="flex items-center"
                  style={{
                    backgroundColor: idx < 3 ? '#fce4ec' : '#f8bbd0',
                    padding: '0.8mm 2mm',
                    borderRadius: '0.5mm',
                  }}
                >
                  <span 
                    className="font-black uppercase shrink-0"
                    style={{ 
                      fontSize: '7pt', 
                      width: '22mm',
                      color: '#c0392b',
                    }}
                  >
                    {field.label}
                  </span>
                  <div 
                    className="flex-1 border-b border-[#c0392b]/30"
                    style={{ minHeight: '3.5mm' }}
                  />
                </div>
              ))}
            </div>

            {/* RIGHT: Roll Number Grid + QR Code */}
            <div className="shrink-0 flex flex-col items-end" style={{ width: '42mm', gap: '1mm' }}>
              {/* Roll Number Label */}
              <span 
                className="font-black uppercase text-center w-full"
                style={{ fontSize: '5.5pt', letterSpacing: '0.1em' }}
              >
                Roll Number
              </span>
              {/* Roll Number Bubble Grid */}
              <div className="border border-black" style={{ padding: '0.5mm' }}>
                <div className="flex" style={{ gap: '0.3mm' }}>
                  {Array.from({ length: REG_DIGITS }).map((_, colIndex) => (
                    <div key={`reg-${colIndex}`} className="flex flex-col items-center" style={{ gap: '0.2mm' }}>
                      {/* Write-in box */}
                      <div 
                        className="border border-black bg-white"
                        style={{ width: '3.2mm', height: '3.5mm' }}
                      />
                      {/* 0-9 bubbles */}
                      {Array.from({ length: 10 }).map((_, rowIndex) => (
                        <div 
                          key={`rg-${colIndex}-${rowIndex}`} 
                          data-omr-reg={`${colIndex}-${rowIndex}`}
                          className="rounded-full border-[0.8px] border-black flex items-center justify-center"
                          style={{
                            width: '2.8mm',
                            height: '2.8mm',
                            fontSize: '4pt',
                            fontWeight: 700,
                            lineHeight: 1,
                          }}
                        >
                          {rowIndex}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* QR Code (small, tucked under roll number) */}
              <div className="flex items-center" style={{ gap: '1mm', marginTop: '0.5mm' }}>
                <div className="border border-black p-[0.5px]" data-omr-qr="true">
                  <QRCodeCanvas 
                    value={JSON.stringify({ type: 'OMR', eId: exam._id })} 
                    size={28} 
                    level="H"
                    includeMargin={false}
                  />
                </div>
                <div className="flex flex-col" style={{ gap: '0.5mm' }}>
                  {SET_CODES.slice(0, Math.max(2, Math.min(numberOfSets, 4))).map((set) => (
                    <div key={`set-${set}`} className="flex items-center" style={{ gap: '1mm' }}>
                      <span className="font-black" style={{ fontSize: '5pt' }}>{set}</span>
                      <div 
                        data-omr-set={set}
                        className="rounded-full border-[0.8px] border-black"
                        style={{ width: '3mm', height: '3mm' }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ======== INSTRUCTIONS (Bengali) ======== */}
          <div 
            className="border-t border-b border-black/40"
            style={{ padding: '1mm 2mm', marginBottom: '1.5mm', fontSize: '5.5pt', lineHeight: 1.4 }}
          >
            <span className="font-bold">
              ১. উত্তরপত্রে ইংরেজি বল, কালো ও মোটার প্রভৃতি কলম দিয়ে পূরণ করতে হবে।
            </span><br/>
            <span className="font-bold">
              ২. প্রত্যেক প্রশ্নের সঠিক উত্তরের বৃত্ত সম্পূর্ণভাবে কালো (⬤) করতে হবে।
            </span><br/>
            <span className="font-bold">
              ৩. প্রতিটি ভুল উত্তরের জন্য (০.২৫) নম্বর কাটা যাবে।
            </span>
          </div>

          {/* Signature of Invigilator (right-aligned, before grid) */}
          <div className="flex justify-end" style={{ marginBottom: '1mm', paddingRight: '15mm' }}>
            <div className="text-center">
              <div className="border-b border-black" style={{ width: '40mm', marginBottom: '0.3mm' }} />
              <span className="font-bold italic" style={{ fontSize: '5.5pt' }}>
                Signature of Invigilator
              </span>
            </div>
          </div>

          {/* ======== ANSWER GRID (5 columns × 20 rows) — LANDSCAPE LAYOUT ======== */}
          <div className="flex-1 flex" style={{ gap: '1.5mm' }}>
            {columns.map((colQuestions, colIdx) => (
              <div 
                key={`acol-${colIdx}`}
                className="flex flex-col border border-black"
                style={{ flex: 1 }}
              >
                {/* Column Header */}
                <div 
                  className="bg-black/5 font-black text-center uppercase border-b border-black"
                  style={{ fontSize: '5pt', padding: '0.3mm 0', letterSpacing: '0.1em' }}
                >
                  Q
                </div>

                {/* Question Rows */}
                {colQuestions.map((qNum, rowIdx) => (
                  <div 
                    key={`q-${qNum}`}
                    className="flex items-center border-t border-black/20"
                    style={{ 
                      padding: '0.2mm 0.8mm',
                      backgroundColor: rowIdx % 2 === 0 ? '#ffffff' : '#fafafa',
                    }}
                  >
                    <span 
                      className="font-black text-right shrink-0"
                      style={{ fontSize: '6pt', width: '5mm', marginRight: '1mm' }}
                    >
                      {String(qNum).padStart(2, '0')}
                    </span>
                    <div className="flex items-center" style={{ gap: '1.8mm' }}>
                      {OPTIONS.map((opt) => (
                        <div
                          key={`opt-${qNum}-${opt}`}
                          data-omr-bubble={`${qNum}-${opt}`}
                          className="rounded-full border-[1px] border-black flex items-center justify-center font-bold"
                          style={{
                            width: '3.8mm',
                            height: '3.8mm',
                            fontSize: '5pt',
                            lineHeight: 1,
                          }}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
OMRSheetGenerator.displayName = 'OMRSheetGenerator';
