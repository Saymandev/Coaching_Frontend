import React, { useEffect, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import api from '@/lib/api-client';

interface OMRSheetGeneratorProps {
  exam: any;
  courseTitle: string;
  batchName: string;
  numberOfSets?: number;
}

export const OMRSheetGenerator = React.forwardRef<HTMLDivElement, OMRSheetGeneratorProps>(({ exam, courseTitle, batchName, numberOfSets = 4 }, externalRef) => {
  const internalRef = useRef<HTMLDivElement>(null);
  
  // Use combined ref to support both printing and local measurement
  const setRefs = (element: HTMLDivElement) => {
    internalRef.current = element;
    if (typeof externalRef === 'function') {
      externalRef(element);
    } else if (externalRef) {
      externalRef.current = element;
    }
  };

  if (!exam) return null;

  // Auto-Calibration
  useEffect(() => {
    if (!exam?._id || !internalRef.current) return;
    
    // Slight delay to ensure DOM is fully painted with proper dimensions
    const timer = setTimeout(async () => {
      const container = internalRef.current;
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      
      // Safety check: if width is 0, component is likely completely hidden/unmounted
      if (containerRect.width === 0) return;

      const layoutMap: Record<string, any> = {
        qr: null,
        bubbles: {},
        regBubbles: [],
        setBubbles: {}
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
        const id = b.getAttribute('data-omr-bubble'); // format: "1-A"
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
        const id = b.getAttribute('data-omr-reg'); // format: "col-row"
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

      try {
        await api.post(`/exam/${exam._id}/omr-layout`, layoutMap);
        console.log('[OMR] Auto-calibrated layout map sent to server.');
      } catch (err) {
        console.error('[OMR] Failed to save layout map', err);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [exam._id, exam.questions?.length, exam.questionsToShow]);

  // Use questionsToShow if set, otherwise fall back to total questions
  const totalQuestions = exam.questions?.length || 50;
  const numQuestions = (exam.questionsToShow && exam.questionsToShow > 0) ? Math.min(exam.questionsToShow, totalQuestions) : totalQuestions;
  const questions = Array.from({ length: numQuestions }, (_, i) => i + 1);

  // Determine columns — use 4 columns for compact layout
  const columns = [];
  const numCols = numQuestions <= 20 ? 2 : numQuestions <= 60 ? 4 : 4;
  const chunkSize = Math.ceil(numQuestions / numCols);
  for (let i = 0; i < questions.length; i += chunkSize) {
    columns.push(questions.slice(i, i + chunkSize));
  }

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
        className="bg-white text-black font-sans w-[210mm] h-[297mm] p-[10mm] relative box-border overflow-hidden"
        style={{
           width: '210mm',
           height: '297mm',
           pageBreakAfter: 'always',
        }}
      >
        {/* Fiducial Markers - 4 corners for professional alignment */}
        <div className="absolute top-4 left-4 w-6 h-6 bg-black" />
        <div className="absolute top-4 right-4 w-6 h-6 bg-black" />
        <div className="absolute bottom-4 left-4 w-6 h-6 bg-black" />
        <div className="absolute bottom-4 right-4 w-6 h-6 bg-black" />

        <div className="px-6 py-4 h-full flex flex-col border-[3px] border-black">
          {/* Header Section */}
          <div className="flex justify-between items-center border-b-2 border-black pb-4 mb-4 px-4 pt-2">
            <div className="flex flex-col items-center flex-1">
              <h1 className="text-3xl font-black uppercase tracking-widest text-center">Zahid Vai Coaching</h1>
              <h2 className="text-lg font-bold uppercase mt-1 text-center bg-black text-white px-4 py-1">{exam.title}</h2>
              <div className="flex gap-8 text-xs font-bold uppercase text-black/80 mt-2">
                <span>Course: {courseTitle}</span>
                <span>Batch: {batchName}</span>
              </div>
            </div>
            
            <div className="flex flex-col items-center gap-1 ml-4 shrink-0">
              <div className="border-[3px] border-black p-0.5" data-omr-qr="true">
                <QRCodeCanvas 
                  value={JSON.stringify({ type: 'OMR', eId: exam._id })} 
                  size={60} 
                  level="H"
                  includeMargin={false}
                />
              </div>
              <span className="text-[7px] font-black uppercase tracking-widest">{exam._id.slice(-6)}</span>
            </div>
          </div>

          {/* Instructions Box */}
          <div className="mx-4 mb-4 border border-black p-2 bg-gray-50/50">
            <p className="text-[9px] font-bold uppercase text-center leading-tight">
              ⚠️ INSTRUCTIONS: Use a black ballpoint pen to fill the circles completely (⬤). Do not use pencil. Do not fold the sheet. Stray marks may cause invalidation.
            </p>
          </div>

          {/* Identity Section - TOP */}
          <div className="flex justify-around items-start border-b-2 border-black pb-6 mx-4">
            {/* Roll Number */}
            <div className="flex flex-col items-center border-2 border-black p-2">
              <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black w-full text-center pb-1 mb-2">Roll Number</h3>
              <div className="flex justify-between gap-1">
                {Array.from({ length: 6 }).map((_, colIndex) => (
                  <div key={`roll-${colIndex}`} className="flex flex-col gap-1 items-center">
                    <div className="w-5 h-6 border border-black mb-1 bg-white" />
                    {Array.from({ length: 10 }).map((_, rowIndex) => (
                      <div 
                        key={`r-${colIndex}-${rowIndex}`} 
                        className="w-[14px] h-[14px] rounded-full border border-black flex items-center justify-center text-[7px] font-bold"
                      >
                        {rowIndex}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Registration Number */}
            <div className="flex flex-col items-center border-2 border-black p-2">
              <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black w-full text-center pb-1 mb-2">Registration No.</h3>
              <div className="flex justify-between gap-1">
                {Array.from({ length: 10 }).map((_, colIndex) => (
                  <div key={`reg-${colIndex}`} className="flex flex-col gap-1 items-center">
                    <div className="w-5 h-6 border border-black mb-1 bg-white" />
                    {Array.from({ length: 10 }).map((_, rowIndex) => (
                      <div 
                        key={`rg-${colIndex}-${rowIndex}`} 
                        data-omr-reg={`${colIndex}-${rowIndex}`}
                        className="w-[14px] h-[14px] rounded-full border border-black flex items-center justify-center text-[7px] font-bold"
                      >
                        {rowIndex}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Set Code */}
            <div className="flex flex-col items-center border-2 border-black p-2">
              <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black w-full text-center pb-1 mb-2">Set Code</h3>
              <div className="flex justify-center gap-2">
                {['A', 'B', 'C', 'D'].slice(0, Math.max(2, Math.min(numberOfSets, 4))).map((set) => (
                  <div key={`set-${set}`} className="flex flex-col gap-2 items-center">
                    <span className="text-[10px] font-black bg-black text-white w-4 h-4 flex items-center justify-center">{set}</span>
                    <div 
                      data-omr-set={set}
                      className="w-[16px] h-[16px] rounded-full border-[1.5px] border-black flex items-center justify-center text-[9px] font-bold mt-2"
                    >
                      {set}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Answer Matrix - BOTTOM */}
          <div className="flex-1 flex items-start justify-center pt-4">
            <div className="flex gap-6">
              {columns.map((columnGroup, colGroupIndex) => (
                <div key={`col-${colGroupIndex}`} className="flex flex-col  ">
                  {columnGroup.map((qNum) => (
                    <div key={`q-${qNum}`} className="flex items-center gap-3 mb-[5px]">
                      <span className="text-[11px] font-black w-6 text-right">{qNum}.</span>
                      <div className="flex gap-2.5">
                        {['A', 'B', 'C', 'D'].map((opt) => (
                          <div 
                            key={`opt-${qNum}-${opt}`}
                            data-omr-bubble={`${qNum}-${opt}`}
                            className="w-[18px] h-[18px] rounded-full border-[1.5px] border-black flex items-center justify-center text-[8px] font-bold text-black/80"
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

          {/* Signatures */}
          <div className="border-t-2 border-black pt-8 px-8 pb-4 mt-auto flex justify-between">
            <div className="w-48 text-center border-t border-black pt-1">
              <p className="text-[10px] font-black uppercase">Candidate's Signature</p>
            </div>
            <div className="w-48 text-center border-t border-black pt-1">
              <p className="text-[10px] font-black uppercase">Invigilator's Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
OMRSheetGenerator.displayName = 'OMRSheetGenerator';
