const fs = require('fs');
const files = [
  'app/accountant/dashboard/page.tsx',
  'app/accountant/trends/page.tsx',
  'app/(student)/courses/reports/page.tsx',
  'app/(admin)/admin/page.tsx',
  'app/(admin)/admin/analytics/page.tsx',
  'app/(student)/courses/exams/result/[resultId]/page.tsx',
  'app/(admin)/admin/results/page.tsx'
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');
  
  // Replace Tooltip contentStyle
  content = content.replace(/contentStyle={{ backgroundColor: '(#000|#050505|black)'.*?}}/g, 
    `contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '1rem', color: 'var(--foreground)' }}`);
  
  // Also add labelStyle if not present
  content = content.replace(/(<Tooltip[^>]*?)(>|\/>)/g, (match, p1, p2) => {
     if (p1.includes('labelStyle')) return match;
     return p1 + ` labelStyle={{ color: 'var(--foreground)', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}` + p2;
  });

  // Replace Axes strokes
  content = content.replace(/stroke="rgba\(255,255,255,0\.\d+\)"/g, 'stroke="var(--muted-foreground)"');
  content = content.replace(/stroke="#ffffff"/gi, 'stroke="var(--muted-foreground)"');
  
  // Also replace text-white/XX in the result pages with semantic classes
  content = content.replace(/text-white\/([0-9]+)/g, (match, p1) => {
     let num = parseInt(p1);
     if (num >= 70) return 'text-foreground/90';
     if (num >= 40) return 'text-muted-foreground/80';
     return 'text-muted-foreground/50';
  });
  content = content.replace(/bg-\[\#050505\]/g, 'bg-background');
  content = content.replace(/bg-black\/[0-9]+/g, 'bg-background/80');

  fs.writeFileSync(file, content);
}
console.log('Patched recharts tooltips and text colors.');
