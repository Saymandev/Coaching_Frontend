import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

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
        {/* Render Question Papers for Each Set */}
        {sets.map((set, setIndex) => (
          <div 
            key={`set-${set.code}`}
            className="w-[210mm] min-h-[297mm] p-[15mm] relative"
            style={{ pageBreakAfter: 'always' }}
          >
            <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-6">
              <div className="space-y-1 max-w-[70%]">
                <h1 className="text-3xl font-black uppercase tracking-tighter">Zahid Vai Coaching</h1>
                <h2 className="text-xl font-bold uppercase">{exam.title}</h2>
                <div className="flex gap-4 text-xs font-bold uppercase text-black/60">
                  <span>Course: {courseTitle}</span>
                  <span>Batch: {batchName}</span>
                  <span>Total Marks: {exam.totalMarks}</span>
                </div>
              </div>
              
              <div className="flex flex-col items-center border-4 border-black px-4 py-2 bg-black text-white">
                <span className="text-[10px] uppercase tracking-widest font-bold">SET CODE</span>
                <span className="text-4xl font-black">{set.code}</span>
              </div>
            </div>

            <div className="space-y-6">
              {set.questions.map((q: any, i: number) => (
                <div key={q._id || i} className="flex gap-3">
                  <span className="font-bold">{i + 1}.</span>
                  <div className="flex-1 space-y-2">
                    <p className="font-medium">{q.questionText}</p>
                    {q.type === 'mcq' && q.options && (
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {q.options.map((opt: string, optIdx: number) => (
                          <div key={optIdx} className="flex gap-2">
                            <span className="font-bold">({String.fromCharCode(65 + optIdx)})</span>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-bold whitespace-nowrap">[{q.marks}]</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Render Master Answer Key Page */}
        <div className="w-[210mm] min-h-[297mm] p-[15mm] relative">
           <h1 className="text-3xl font-black uppercase border-b-4 border-black pb-4 mb-8">Master Answer Keys</h1>
           
           <div className="grid grid-cols-2 gap-12">
             {sets.map((set) => (
               <div key={`key-${set.code}`} className="border-2 border-black p-4">
                 <h2 className="text-xl font-black uppercase text-center border-b-2 border-black pb-2 mb-4 bg-black text-white">
                   SET {set.code} KEY
                 </h2>
                 <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                   {set.questions.map((q: any, i: number) => (
                     <div key={`ans-${set.code}-${i}`} className="flex justify-between border-b border-black/20">
                       <span className="font-bold">{i + 1}.</span>
                       <span className="font-black">{q.correctAnswer || '—'}</span>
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
