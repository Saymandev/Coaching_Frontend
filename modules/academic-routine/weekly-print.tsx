import { dayLabel, timeLabel, type Batch, type Week } from './routine-api';

type Props = Week & {
  batches: Pick<Batch, 'id' | 'name'>[];
  teachers: ReadonlyMap<string, string>;
};

const printCss = `
  #weekly-sheet { display: none; }
  @media print {
    @page { size: A4 landscape; margin: 9mm; }
    html, body { background: white !important; color-scheme: light; margin: 0 !important; height: auto !important; overflow: visible !important; }
    body :has(#weekly-sheet) { display: contents !important; }
    body *:not(:has(#weekly-sheet), #weekly-sheet, #weekly-sheet *) { display: none !important; }
    #weekly-sheet { display: table !important; width: 100%; border-collapse: collapse; table-layout: fixed;
      font: 10pt/1.25 Arial, "Noto Sans Bengali", sans-serif; color: black; background: white; }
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

export function WeeklyPrint({ days, exams, batches, teachers }: Props) {
  if (!days.length) return null;
  return <>
    <style>{printCss}</style>
    <table id="weekly-sheet">
    <colgroup><col style={{width:'31mm'}}/><col span={12}/></colgroup>
    <thead><tr><th colSpan={13}>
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
  </table></>;
}
