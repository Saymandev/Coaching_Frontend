import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface OMRSheetGeneratorProps {
  exam: any;
  courseTitle: string;
  batchName: string;
  numberOfSets?: number;
}

export const OMRSheetGenerator = React.forwardRef<HTMLDivElement, OMRSheetGeneratorProps>(({ exam, courseTitle, batchName, numberOfSets = 4 }, ref) => {
  if (!exam) return null;

  // For a beautiful 2-column or 4-column layout, we calculate rows
  const numQuestions = exam.questions?.length || 50;
  const questions = Array.from({ length: numQuestions }, (_, i) => i + 1);

  // Determine columns (up to 25 questions per column)
  const columns = [];
  const chunkSize = 25;
  for (let i = 0; i < questions.length; i += chunkSize) {
    columns.push(questions.slice(i, i + chunkSize));
  }

  return (
    <div className="hidden">
      <style type="text/css" media="print">
        {`
          @page { size: A4; margin: 0; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        `}
      </style>
      <div 
        ref={ref} 
        className="bg-white text-black font-sans w-[210mm] h-[297mm] p-[10mm] relative box-border overflow-hidden"
        style={{
           width: '210mm',
           height: '297mm',
           pageBreakAfter: 'always',
        }}
      >
        {/* Fiducial Markers - Absolute Corners */}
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
            
            <div className="flex flex-col items-center gap-1 absolute right-10 top-10">
              <div className="border-[3px] border-black p-0.5">
                <QRCodeSVG 
                  value={JSON.stringify({ type: 'OMR', eId: exam._id })} 
                  size={60} 
                  level="H" 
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
                    <div className="w-[16px] h-[16px] rounded-full border-[1.5px] border-black flex items-center justify-center text-[9px] font-bold mt-2">
                      {set}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Answer Matrix - BOTTOM */}
          <div className="flex-1 p-4">
            <div className="flex justify-between px-4">
              {columns.map((columnGroup, colGroupIndex) => (
                <div key={`col-${colGroupIndex}`} className="flex flex-col border-r last:border-r-0 border-black/20 pr-4 last:pr-0">
                  {columnGroup.map((qNum) => (
                    <div key={`q-${qNum}`} className="flex items-center gap-2 mb-[6px]">
                      <span className="text-[11px] font-black w-5 text-right">{qNum}.</span>
                      <div className="flex gap-1.5">
                        {['A', 'B', 'C', 'D'].map((opt) => (
                          <div 
                            key={`opt-${qNum}-${opt}`}
                            className="w-[16px] h-[16px] rounded-full border border-black flex items-center justify-center text-[8px] font-bold text-black/80"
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
