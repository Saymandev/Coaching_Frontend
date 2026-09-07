import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { MathRenderer } from '@/components/ui/math-renderer';

interface QuestionPaperGeneratorProps {
  exam: any;
  courseTitle: string;
  batchName: string;
  numberOfSets?: number;
}

export const QuestionPaperGenerator = React.forwardRef<HTMLDivElement, QuestionPaperGeneratorProps>(({ exam, courseTitle, batchName, numberOfSets = 4 }, ref) => {
  if (!exam || !exam.questions) return null;

  // The system uses a seeded shuffle so that Set A is always exactly the same if generated twice.
  // But for simplicity in this React component, we just shuffle on render.
  // In a real production environment, you might want to save the sets to the DB.
  
  const shuffleArray = (array: any[], seedOffset: number) => {
    let shuffled = [...array];
    // Simple deterministic-ish shuffle using the index and offset
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = (i + seedOffset) % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const pool = exam.questions;
  const numQuestions = exam.questionsToShow && exam.questionsToShow > 0 ? exam.questionsToShow : pool.length;
  
  // Create Dynamic Sets
  const allSetCodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const limitSets = Math.min(Math.max(1, numberOfSets), 8);
  
  const sets = [];
  for (let i = 0; i < limitSets; i++) {
    sets.push({
      code: allSetCodes[i],
      questions: i === 0 ? pool.slice(0, numQuestions) : shuffleArray(pool, i).slice(0, numQuestions)
    });
  }

  return (
    <div className="hidden">
      <div ref={ref} className="bg-white text-black font-sans box-border">
        <style type="text/css" media="print">
          {`
            @page { size: A4 portrait; margin: 10mm 12mm; }
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          `}
        </style>

        {/* Render Question Papers for Each Set */}
        {sets.map((set, setIndex) => (
          <div 
            key={`set-${set.code}`}
            style={{ pageBreakAfter: 'always' }}
          >
            {/* Set Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              borderBottom: '2px solid #000',
              paddingBottom: '3mm',
              marginBottom: '3mm',
            }}>
              <div style={{ maxWidth: '75%' }}>
                <h1 style={{ fontSize: '16pt', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.02em', margin: 0 }}>
                  Zahid Admission Care
                </h1>
                <h2 style={{ fontSize: '11pt', fontWeight: 700, textTransform: 'uppercase', margin: '1mm 0 0 0' }}>
                  {exam.title}
                </h2>
                <div style={{ display: 'flex', gap: '4mm', fontSize: '7pt', fontWeight: 700, textTransform: 'uppercase', color: 'rgba(0,0,0,0.55)', marginTop: '1mm' }}>
                  <span>Course: {courseTitle}</span>
                  <span>Batch: {batchName}</span>
                  <span>Total Marks: {exam.totalMarks}</span>
                </div>
              </div>
              
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                border: '3px solid #000',
                padding: '1.5mm 4mm',
                backgroundColor: '#000',
                color: '#fff',
              }}>
                <span style={{ fontSize: '6pt', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700 }}>SET CODE</span>
                <span style={{ fontSize: '24pt', fontWeight: 900 }}>{set.code}</span>
              </div>
            </div>

            {/* Questions — Compact layout */}
            <div style={{ columns: '2', columnGap: '5mm', fontSize: '8.5pt', lineHeight: 1.45 }}>
              {set.questions.map((q: any, i: number) => (
                <div 
                  key={q._id || i} 
                  style={{ 
                    display: 'flex', 
                    gap: '1.5mm', 
                    marginBottom: '2mm',
                    breakInside: 'avoid',
                    pageBreakInside: 'avoid',
                  }}
                >
                  <span style={{ fontWeight: 700, minWidth: '5mm', flexShrink: 0 }}>{i + 1}.</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, margin: 0, display: 'inline' }}>
                       <MathRenderer content={q.questionText} />
                    </div>
                    {q.questionImageUrl && (
                      <img 
                        src={q.questionImageUrl} 
                        alt={`Q${i+1}`} 
                        style={{ maxHeight: '25mm', marginTop: '1mm', marginBottom: '1mm', maxWidth: '100%', objectFit: 'contain' }} 
                      />
                    )}
                    {q.type === 'mcq' && q.options && (
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '1fr 1fr', 
                        gap: '0.5mm 3mm', 
                        fontSize: '8pt',
                        marginTop: '0.5mm',
                      }}>
                        {q.options.map((opt: string, optIdx: number) => (
                          <div key={optIdx} style={{ display: 'flex', gap: '1mm', alignItems: 'center' }}>
                            <span style={{ fontWeight: 700 }}>({String.fromCharCode(65 + optIdx)})</span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2mm' }}>
                              {opt && <MathRenderer content={opt} />}
                              {q.optionImageUrls && q.optionImageUrls[optIdx] && (
                                <img 
                                  src={q.optionImageUrls[optIdx]} 
                                  alt={`Option ${String.fromCharCode(65 + optIdx)}`} 
                                  style={{ maxHeight: '15mm', maxWidth: '30mm', objectFit: 'contain' }} 
                                />
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: '7pt', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>[{q.marks}]</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Render Master Answer Key Page */}
        <div style={{ pageBreakBefore: 'always' }}>
           <h1 style={{ fontSize: '16pt', fontWeight: 900, textTransform: 'uppercase', borderBottom: '3px solid #000', paddingBottom: '3mm', marginBottom: '5mm' }}>
             Master Answer Keys
           </h1>
           
           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8mm' }}>
             {sets.map((set) => (
               <div key={`key-${set.code}`} style={{ border: '2px solid #000', padding: '3mm' }}>
                 <h2 style={{ 
                   fontSize: '12pt', fontWeight: 900, textTransform: 'uppercase', textAlign: 'center',
                   borderBottom: '2px solid #000', paddingBottom: '2mm', marginBottom: '3mm',
                   backgroundColor: '#000', color: '#fff', padding: '1.5mm',
                   margin: '-3mm -3mm 3mm -3mm',
                 }}>
                   SET {set.code} KEY
                 </h2>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5mm 4mm', fontSize: '8pt' }}>
                   {set.questions.map((q: any, i: number) => (
                     <div key={`ans-${set.code}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '0.5px solid rgba(0,0,0,0.15)', padding: '0.3mm 0' }}>
                       <span style={{ fontWeight: 700 }}>{i + 1}.</span>
                       <span style={{ fontWeight: 900 }}>{q.correctAnswer || '—'}</span>
                     </div>
                   ))}
                 </div>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
});
QuestionPaperGenerator.displayName = 'QuestionPaperGenerator';
