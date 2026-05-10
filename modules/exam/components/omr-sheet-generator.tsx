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

  // Dynamic negative marking text
  const hasNegativeMarking = exam.negativeMarking === true;
  const negativeMarkValue = exam.negativeMarkPerQuestion || 0.25;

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
        sheetWidth: containerRect.width,
        sheetHeight: containerRect.height,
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

  /*
   * ====================================================================
   *  LAYOUT: Landscape A4 matching the physical জাহিদ এ্যাডমিশন কেয়ার sheet
   * 
   *  ┌──────────────────────────────────────────────────────────────┐
   *  │  [LOGO]  জাহিদ    │  NAME:  ___________  │  ROLL NUMBER    │▊
   *  │  এ্যাডমিশন কেয়ার  │  BATCH: ___________  │  [bubble grid]  │▊
   *  │                    │  EXAM:  ___________  │  [QR] [SET]     │▊
   *  │                    │  DATE:  ___________  │                 │▊
   *  ├────────────────────┴──────────────────────┴─────────────────┤▊
   *  │ ১. Instructions...  ২. Instructions...  ৩. Negative...    │▊
   *  ├─────────── Signature of Invigilator ───────────────────────┤▊
   *  │  Q01-20  │  Q21-40  │  Q41-60  │  Q61-80  │  Q81-100      │▊
   *  │  (A)(B)(C)(D) ...                                          │▊
   *  └──────────────────────────────────────────────────────────────┘
   *   ▊ = timing marks on right edge
   * ====================================================================
   */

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
        style={{
          width: '297mm',
          height: '210mm',
          position: 'relative',
          backgroundColor: '#fff',
          color: '#000',
          fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', sans-serif",
          overflow: 'hidden',
          boxSizing: 'border-box',
          pageBreakAfter: 'always',
        }}
      >
        {/* ====== FIDUCIAL CORNER MARKERS ====== */}
        <div style={{ position: 'absolute', top: '3mm', left: '3mm', width: '4mm', height: '4mm', backgroundColor: '#000' }} />
        <div style={{ position: 'absolute', top: '3mm', right: '3mm', width: '4mm', height: '4mm', backgroundColor: '#000' }} />
        <div style={{ position: 'absolute', bottom: '3mm', left: '3mm', width: '4mm', height: '4mm', backgroundColor: '#000' }} />
        <div style={{ position: 'absolute', bottom: '3mm', right: '3mm', width: '4mm', height: '4mm', backgroundColor: '#000' }} />

        {/* ====== TIMING MARKS — RIGHT EDGE ====== */}
        <div style={{
          position: 'absolute',
          right: '3mm',
          top: '10mm',
          display: 'flex',
          flexDirection: 'column',
          gap: '6.5mm',
        }}>
          {Array.from({ length: TIMING_MARK_COUNT }).map((_, i) => (
            <div 
              key={`tr-${i}`}
              data-omr-timing-right={i}
              style={{ width: '4mm', height: '2.5mm', backgroundColor: '#000' }}
            />
          ))}
        </div>

        {/* ====== MAIN CONTENT CONTAINER ====== */}
        <div style={{
          position: 'absolute',
          top: '9mm',
          left: '9mm',
          right: '10mm',
          bottom: '6mm',
          display: 'flex',
          flexDirection: 'column',
        }}>

          {/* ============================================================
              TOP ROW: [Logo + Student Info] (left)  |  [Roll Number + QR + SET] (right)
              ============================================================ */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            marginBottom: '1mm',
            gap: '3mm',
          }}>

            {/* --- LEFT BLOCK: Logo on top, Student Info below --- */}
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5mm',
            }}>
              {/* Logo Row */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2mm',
              }}>
                {/* Logo circle */}
                <div style={{
                  width: '13mm',
                  height: '13mm',
                  borderRadius: '50%',
                  border: '2px solid #c0392b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <svg viewBox="0 0 40 40" width="22" height="22" fill="none">
                    <path d="M20 5L5 15L20 25L35 15Z" fill="#c0392b" opacity="0.85"/>
                    <path d="M9 17V29L20 35L31 29V17" stroke="#c0392b" strokeWidth="2" fill="none"/>
                    <rect x="19" y="14" width="2" height="12" fill="#c0392b"/>
                    <circle cx="20" cy="12" r="2.5" fill="#c0392b"/>
                  </svg>
                </div>
                {/* Brand text */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{
                    fontSize: '16pt',
                    fontWeight: 900,
                    color: '#c0392b',
                    lineHeight: 1,
                  }}>
                    জাহিদ
                  </span>
                  <span style={{
                    fontSize: '6.5pt',
                    fontWeight: 700,
                    color: '#c0392b',
                    lineHeight: 1.2,
                    letterSpacing: '0.03em',
                  }}>
                    এ্যাডমিশন কেয়ার
                  </span>
                </div>
              </div>

              {/* Student Info Fields (compact, below logo) */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6mm',
              }}>
                {[
                  { label: 'NAME:', key: 'name' },
                  { label: 'BATCH NAME:', key: 'batch' },
                  { label: 'EXAM NAME:', key: 'exam' },
                  { label: 'EXAM DATE:', key: 'date' },
                ].map((field, idx) => (
                  <div 
                    key={field.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: idx === 3 ? '#f8bbd0' : '#fce4ec',
                      padding: '0.3mm 2mm',
                      borderRadius: '0.5mm',
                      height: '3.5mm',
                    }}
                  >
                    <span style={{ 
                      fontSize: '5.5pt', 
                      fontWeight: 900,
                      color: '#c0392b',
                      width: '16mm',
                      flexShrink: 0,
                      textTransform: 'uppercase',
                    }}>
                      {field.label}
                    </span>
                    <div style={{
                      flex: 1,
                      borderBottom: '1px solid rgba(192,57,43,0.25)',
                      height: '100%',
                    }} />
                  </div>
                ))}
              </div>
            </div>

            {/* --- RIGHT BLOCK: Roll Number + QR + SET --- */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              flexShrink: 0,
              gap: '0.5mm',
            }}>
              {/* Roll Number Label */}
              <span style={{
                fontSize: '5.5pt',
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: '0.15em',
                width: '100%',
                textAlign: 'center',
              }}>
                Roll Number
              </span>

              {/* Roll Number Bubble Grid */}
              <div style={{
                border: '1px solid #000',
                padding: '0.5mm',
                display: 'inline-flex',
              }}>
                <div style={{ display: 'flex', gap: '0.3mm' }}>
                  {Array.from({ length: REG_DIGITS }).map((_, colIndex) => (
                    <div key={`reg-${colIndex}`} style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.15mm',
                    }}>
                      {/* Write-in box at top */}
                      <div style={{
                        width: '3.4mm',
                        height: '3.6mm',
                        border: '1px solid #000',
                        backgroundColor: '#fff',
                      }} />
                      {/* 0-9 bubbles */}
                      {Array.from({ length: 10 }).map((_, rowIndex) => (
                        <div 
                          key={`rg-${colIndex}-${rowIndex}`} 
                          data-omr-reg={`${colIndex}-${rowIndex}`}
                          style={{
                            width: '3mm',
                            height: '3mm',
                            borderRadius: '50%',
                            border: '0.8px solid #000',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '4.5pt',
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

              {/* QR Code + Set Code (beside roll number grid) */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '2mm', marginTop: '0.3mm' }}>
                <div data-omr-qr="true" style={{ border: '1px solid #000', padding: '0.5px', lineHeight: 0 }}>
                  <QRCodeCanvas 
                    value={JSON.stringify({ type: 'OMR', eId: exam._id })} 
                    size={32} 
                    level="H"
                    includeMargin={false}
                  />
                </div>
                {/* Set Code */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5mm' }}>
                  <span style={{ fontSize: '5pt', fontWeight: 900, textAlign: 'center', letterSpacing: '0.1em' }}>SET</span>
                  {SET_CODES.slice(0, Math.max(2, Math.min(numberOfSets, 4))).map((set) => (
                    <div key={`set-${set}`} style={{ display: 'flex', alignItems: 'center', gap: '1mm' }}>
                      <span style={{ fontSize: '5.5pt', fontWeight: 900, width: '4mm', textAlign: 'right' }}>{set}</span>
                      <div 
                        data-omr-set={set}
                        style={{
                          width: '3.5mm',
                          height: '3.5mm',
                          borderRadius: '50%',
                          border: '1px solid #000',
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              INSTRUCTIONS (Bengali) — Dynamic negative marking
              ============================================================ */}
          <div style={{
            borderTop: '1px solid rgba(0,0,0,0.3)',
            borderBottom: '1px solid rgba(0,0,0,0.3)',
            padding: '1mm 2mm',
            marginBottom: '1mm',
            fontSize: '5.5pt',
            lineHeight: 1.5,
          }}>
            <span style={{ fontWeight: 700 }}>
              ১. উত্তরপত্রে ইংরেজি বল, কালো ও মোটা প্রভৃতি কলম দিয়ে পূরণ করতে হবে।
            </span><br/>
            <span style={{ fontWeight: 700 }}>
              ২. প্রত্যেক প্রশ্নের সঠিক উত্তরের বৃত্ত সম্পূর্ণভাবে কালো (⬤) করতে হবে।
            </span><br/>
            <span style={{ fontWeight: 700 }}>
              {hasNegativeMarking 
                ? `৩. প্রতিটি ভুল উত্তরের জন্য (${negativeMarkValue}) নম্বর কাটা যাবে।`
                : '৩. কোনো নেগেটিভ মার্কিং নেই।'
              }
            </span>
          </div>

          {/* Signature of Invigilator */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '1mm',
            paddingRight: '12mm',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '42mm', borderBottom: '1px solid #000', marginBottom: '0.3mm' }} />
              <span style={{ fontSize: '5pt', fontWeight: 700, fontStyle: 'italic' }}>
                Signature of Invigilator
              </span>
            </div>
          </div>

          {/* ============================================================
              ANSWER GRID — 5 columns × 20 rows (matching physical sheet)
              ============================================================ */}
          <div style={{
            flex: 1,
            display: 'flex',
            gap: '1mm',
          }}>
            {columns.map((colQuestions, colIdx) => (
              <div 
                key={`acol-${colIdx}`}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid #000',
                }}
              >
                {/* Column Header */}
                <div style={{
                  backgroundColor: 'rgba(0,0,0,0.05)',
                  textAlign: 'center',
                  fontWeight: 900,
                  fontSize: '5pt',
                  padding: '0.3mm 0',
                  borderBottom: '1px solid #000',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}>
                  Q
                </div>

                {/* Question Rows */}
                {colQuestions.map((qNum, rowIdx) => (
                  <div 
                    key={`q-${qNum}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      borderTop: rowIdx > 0 ? '0.5px solid rgba(0,0,0,0.15)' : 'none',
                      padding: '0.15mm 0.8mm',
                      backgroundColor: rowIdx % 2 === 0 ? '#ffffff' : '#fafafa',
                      flex: 1,
                    }}
                  >
                    {/* Question number */}
                    <span style={{
                      fontSize: '5.5pt',
                      fontWeight: 900,
                      width: '5mm',
                      textAlign: 'right',
                      marginRight: '1mm',
                      flexShrink: 0,
                    }}>
                      {String(qNum).padStart(2, '0')}
                    </span>

                    {/* A B C D bubbles */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3mm' }}>
                      {OPTIONS.map((opt) => (
                        <div
                          key={`opt-${qNum}-${opt}`}
                          data-omr-bubble={`${qNum}-${opt}`}
                          style={{
                            width: '3.8mm',
                            height: '3.8mm',
                            borderRadius: '50%',
                            border: '1px solid #c0392b',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '5pt',
                            fontWeight: 700,
                            lineHeight: 1,
                            color: '#c0392b',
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
