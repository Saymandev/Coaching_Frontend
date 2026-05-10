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
const NUM_COLS = 5; // 5 columns × 20 rows = 100
const OPTIONS = ['A', 'B', 'C', 'D'];
const REG_DIGITS = 10;
const SET_CODES = ['A', 'B', 'C', 'D'];
const TIMING_MARK_COUNT = 25; // Timing marks along edges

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
    for (let q = start; q <= end; q++) {
      group.push(q);
    }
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
        timingMarksLeft: [],
        timingMarksBottom: [],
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

      // Measure Timing Marks (Left)
      const leftMarks = container.querySelectorAll('[data-omr-timing-left]');
      leftMarks.forEach(b => {
        const idx = Number(b.getAttribute('data-omr-timing-left'));
        const rect = b.getBoundingClientRect();
        layoutMap.timingMarksLeft[idx] = {
          x: (rect.left - containerRect.left) + (rect.width / 2),
          y: (rect.top - containerRect.top) + (rect.height / 2),
          width: rect.width,
          height: rect.height
        };
      });

      // Measure Timing Marks (Bottom)
      const bottomMarks = container.querySelectorAll('[data-omr-timing-bottom]');
      bottomMarks.forEach(b => {
        const idx = Number(b.getAttribute('data-omr-timing-bottom'));
        const rect = b.getBoundingClientRect();
        layoutMap.timingMarksBottom[idx] = {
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
          @page { size: A4; margin: 0; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        `}
      </style>
      <div 
        ref={setRefs} 
        className="bg-white text-black relative box-border overflow-hidden"
        style={{
          width: '210mm',
          height: '297mm',
          fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', Arial, sans-serif",
          pageBreakAfter: 'always',
        }}
      >
        {/* ====== FIDUCIAL CORNER MARKERS ====== */}
        <div className="absolute top-[3mm] left-[3mm] w-[5mm] h-[5mm] bg-black" />
        <div className="absolute top-[3mm] right-[3mm] w-[5mm] h-[5mm] bg-black" />
        <div className="absolute bottom-[3mm] left-[3mm] w-[5mm] h-[5mm] bg-black" />
        <div className="absolute bottom-[3mm] right-[3mm] w-[5mm] h-[5mm] bg-black" />

        {/* ====== TIMING MARKS — LEFT EDGE ====== */}
        <div className="absolute left-[3mm] top-[12mm] flex flex-col" style={{ gap: '8.5mm' }}>
          {Array.from({ length: TIMING_MARK_COUNT }).map((_, i) => (
            <div 
              key={`tl-${i}`}
              data-omr-timing-left={i}
              className="bg-black"
              style={{ width: '4mm', height: '2.5mm' }}
            />
          ))}
        </div>

        {/* ====== TIMING MARKS — BOTTOM EDGE ====== */}
        <div className="absolute bottom-[3mm] left-[12mm] flex flex-row" style={{ gap: '5.5mm' }}>
          {Array.from({ length: TIMING_MARK_COUNT }).map((_, i) => (
            <div 
              key={`tb-${i}`}
              data-omr-timing-bottom={i}
              className="bg-black"
              style={{ width: '2.5mm', height: '4mm' }}
            />
          ))}
        </div>

        {/* ====== MAIN CONTENT AREA ====== */}
        <div 
          className="absolute flex flex-col"
          style={{
            top: '10mm',
            left: '10mm',
            right: '6mm',
            bottom: '10mm',
          }}
        >
          {/* ---- HEADER ---- */}
          <div className="flex items-start border-b-[2px] border-black" style={{ paddingBottom: '3mm', marginBottom: '2mm' }}>
            {/* Left: Branding */}
            <div className="flex-1 flex flex-col items-center justify-center" style={{ paddingTop: '1mm' }}>
              <h1 
                className="font-black uppercase tracking-[0.15em] text-center leading-none"
                style={{ fontSize: '18pt' }}
              >
                জাহিদ কোচিং
              </h1>
              <div 
                className="bg-black text-white font-bold uppercase text-center leading-tight"
                style={{ fontSize: '8pt', padding: '1mm 4mm', marginTop: '1.5mm', letterSpacing: '0.1em' }}
              >
                {exam.title}
              </div>
              <div className="flex gap-4 items-center" style={{ marginTop: '1.5mm' }}>
                <span className="font-bold uppercase" style={{ fontSize: '7pt', color: '#333' }}>
                  কোর্স: {courseTitle}
                </span>
                <span style={{ fontSize: '7pt', color: '#999' }}>|</span>
                <span className="font-bold uppercase" style={{ fontSize: '7pt', color: '#333' }}>
                  ব্যাচ: {batchName}
                </span>
              </div>
            </div>

            {/* Right: QR Code */}
            <div className="flex flex-col items-center shrink-0" style={{ marginLeft: '3mm' }}>
              <div className="border-[2px] border-black p-[1px]" data-omr-qr="true">
                <QRCodeCanvas 
                  value={JSON.stringify({ type: 'OMR', eId: exam._id })} 
                  size={52} 
                  level="H"
                  includeMargin={false}
                />
              </div>
              <span className="font-black uppercase tracking-[0.2em]" style={{ fontSize: '5pt', marginTop: '0.5mm' }}>
                {exam._id.slice(-6)}
              </span>
            </div>
          </div>

          {/* ---- INSTRUCTIONS ---- */}
          <div 
            className="border border-black text-center leading-tight"
            style={{ padding: '1.2mm 2mm', marginBottom: '2mm', fontSize: '6.5pt', backgroundColor: '#fafafa' }}
          >
            <span className="font-bold">
              ১. উত্তরপত্র পূরণের জন্য কালো বল পয়েন্ট কলম ব্যবহার করুন।
              ২. সঠিক উত্তরের বৃত্ত সম্পূর্ণ কালো করুন (⬤)।
              ৩. পেন্সিল বা হোয়াইটনার ব্যবহার করবেন না।
              ৪. ভাঁজ করবেন না।
            </span>
          </div>

          {/* ---- STUDENT INFO FIELDS ---- */}
          <div className="flex border-b-[2px] border-black" style={{ paddingBottom: '2mm', marginBottom: '2mm', gap: '3mm' }}>
            <div className="flex-1 flex flex-col" style={{ gap: '1.5mm' }}>
              <div className="flex items-center" style={{ gap: '2mm' }}>
                <span className="font-black uppercase whitespace-nowrap" style={{ fontSize: '7pt' }}>Name:</span>
                <div className="flex-1 border-b border-black" style={{ minHeight: '4mm' }} />
              </div>
              <div className="flex items-center" style={{ gap: '2mm' }}>
                <span className="font-black uppercase whitespace-nowrap" style={{ fontSize: '7pt' }}>Exam Name:</span>
                <div className="flex-1 border-b border-black" style={{ minHeight: '4mm' }} />
              </div>
            </div>
            <div className="flex-1 flex flex-col" style={{ gap: '1.5mm' }}>
              <div className="flex items-center" style={{ gap: '2mm' }}>
                <span className="font-black uppercase whitespace-nowrap" style={{ fontSize: '7pt' }}>Batch Name:</span>
                <div className="flex-1 border-b border-black" style={{ minHeight: '4mm' }} />
              </div>
              <div className="flex items-center" style={{ gap: '2mm' }}>
                <span className="font-black uppercase whitespace-nowrap" style={{ fontSize: '7pt' }}>Exam Date:</span>
                <div className="flex-1 border-b border-black" style={{ minHeight: '4mm' }} />
              </div>
            </div>
          </div>

          {/* ---- ANSWER GRID (5 columns × 20 rows) ---- */}
          <div className="flex-1 flex flex-col">
            <div 
              className="flex justify-center"
              style={{ gap: '1mm' }}
            >
              {columns.map((colQuestions, colIdx) => (
                <div 
                  key={`acol-${colIdx}`}
                  className="flex flex-col border border-black"
                  style={{ flex: 1 }}
                >
                  {/* Column Header */}
                  <div 
                    className="bg-black text-white font-black text-center uppercase"
                    style={{ fontSize: '6pt', padding: '0.5mm 0', letterSpacing: '0.1em' }}
                  >
                    {colQuestions[0]}–{colQuestions[colQuestions.length - 1]}
                  </div>

                  {/* Question Rows */}
                  {colQuestions.map((qNum, rowIdx) => (
                    <div 
                      key={`q-${qNum}`}
                      className="flex items-center border-t border-black/30"
                      style={{ 
                        padding: '0.3mm 1mm',
                        backgroundColor: rowIdx % 2 === 0 ? '#ffffff' : '#f7f7f7',
                      }}
                    >
                      <span 
                        className="font-black text-right shrink-0"
                        style={{ fontSize: '7pt', width: '5mm', marginRight: '1.5mm' }}
                      >
                        {String(qNum).padStart(2, '0')}
                      </span>
                      <div className="flex items-center" style={{ gap: '2mm' }}>
                        {OPTIONS.map((opt) => (
                          <div
                            key={`opt-${qNum}-${opt}`}
                            data-omr-bubble={`${qNum}-${opt}`}
                            className="rounded-full border-[1.2px] border-black flex items-center justify-center font-bold"
                            style={{
                              width: '4mm',
                              height: '4mm',
                              fontSize: '5.5pt',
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

          {/* ---- BOTTOM SECTION: REG NO + SET CODE + SIGNATURE ---- */}
          <div 
            className="border-t-[2px] border-black flex items-start"
            style={{ paddingTop: '2mm', marginTop: '1.5mm', gap: '3mm' }}
          >
            {/* Registration Number Grid */}
            <div className="border-[1.5px] border-black shrink-0" style={{ padding: '1.5mm' }}>
              <h3 
                className="font-black uppercase text-center border-b border-black"
                style={{ fontSize: '6pt', paddingBottom: '0.5mm', marginBottom: '1mm', letterSpacing: '0.15em' }}
              >
                Registration No.
              </h3>
              <div className="flex" style={{ gap: '0.5mm' }}>
                {Array.from({ length: REG_DIGITS }).map((_, colIndex) => (
                  <div key={`reg-${colIndex}`} className="flex flex-col items-center" style={{ gap: '0.3mm' }}>
                    {/* Write-in box */}
                    <div 
                      className="border border-black bg-white"
                      style={{ width: '3.5mm', height: '4mm', marginBottom: '0.3mm' }}
                    />
                    {/* 0-9 bubbles */}
                    {Array.from({ length: 10 }).map((_, rowIndex) => (
                      <div 
                        key={`rg-${colIndex}-${rowIndex}`} 
                        data-omr-reg={`${colIndex}-${rowIndex}`}
                        className="rounded-full border-[1px] border-black flex items-center justify-center font-bold"
                        style={{
                          width: '3.2mm',
                          height: '3.2mm',
                          fontSize: '4.5pt',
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

            {/* Set Code */}
            <div className="border-[1.5px] border-black shrink-0" style={{ padding: '1.5mm' }}>
              <h3 
                className="font-black uppercase text-center border-b border-black"
                style={{ fontSize: '6pt', paddingBottom: '0.5mm', marginBottom: '1mm', letterSpacing: '0.15em' }}
              >
                Set Code
              </h3>
              <div className="flex flex-col items-center" style={{ gap: '1.5mm' }}>
                {SET_CODES.slice(0, Math.max(2, Math.min(numberOfSets, 4))).map((set) => (
                  <div key={`set-${set}`} className="flex items-center" style={{ gap: '2mm' }}>
                    <span 
                      className="font-black bg-black text-white flex items-center justify-center"
                      style={{ width: '3.5mm', height: '3.5mm', fontSize: '6pt' }}
                    >
                      {set}
                    </span>
                    <div 
                      data-omr-set={set}
                      className="rounded-full border-[1.2px] border-black flex items-center justify-center font-bold"
                      style={{
                        width: '4mm',
                        height: '4mm',
                        fontSize: '5.5pt',
                        lineHeight: 1,
                      }}
                    >
                      {set}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Signatures */}
            <div className="flex-1 flex items-end justify-between" style={{ paddingTop: '10mm' }}>
              <div className="text-center" style={{ width: '35mm' }}>
                <div className="border-t border-black" style={{ marginBottom: '0.5mm' }} />
                <span className="font-black uppercase" style={{ fontSize: '5.5pt' }}>
                  পরীক্ষার্থীর স্বাক্ষর
                </span>
              </div>
              <div className="text-center" style={{ width: '35mm' }}>
                <div className="border-t border-black" style={{ marginBottom: '0.5mm' }} />
                <span className="font-black uppercase" style={{ fontSize: '5.5pt' }}>
                  তত্ত্বাবধায়কের স্বাক্ষর
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
OMRSheetGenerator.displayName = 'OMRSheetGenerator';
