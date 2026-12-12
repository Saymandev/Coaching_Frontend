const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');

test('shared controls use semantic backgrounds and visible keyboard focus', () => {
  for (const path of ['components/ui/input.tsx', 'components/ui/textarea.tsx', 'components/ui/select.tsx']) {
    const code = read(path);
    assert.match(code, /bg-background/);
    assert.match(code, /focus-visible:ring-2/);
    assert.match(code, /dark:focus-visible:border-brand-400/);
  }
  assert.match(read('components/ui/label.tsx'), /text-sm font-medium text-foreground/);
  assert.match(read('components/ui/dialog.tsx'), /bg-card text-card-foreground/);
  assert.match(read('components/ui/toast.tsx'), /text-sm leading-relaxed/);
  assert.match(read('components/ui/toast.tsx'), /text-red-700 dark:text-red-300/);
});
test('student-facing labels clearly distinguish exams, official results and learning', () => {
  assert.match(read('app/(student)/courses/exams/page.tsx'), /View available exams and your exam history/);
  assert.match(read('app/(student)/courses/page.tsx'), /My courses/);
  assert.match(read('app/(student)/courses/exams/result/[resultId]/page.tsx'), /result\.isPassed \? "passed" : "not passed"/);
  assert.match(read('app/(student)/dashboard/page.tsx'), /Latest official result/);
  assert.match(read('app/(student)/dashboard/page.tsx'), /XP rewards are separate from academic rank/);
});
test('management messages describe actual operations in plain English', () => {
  assert.match(read('hooks/api/use-teachers.ts'), /Teacher added/);
  assert.match(read('hooks/api/use-courses.ts'), /Course created/);
  assert.match(read('hooks/api/use-enrollments.ts'), /Enrollment updated/);
  assert.match(read('modules/result/components/result-table.tsx'), /Loading results\.\.\./);
  assert.match(read('modules/exam/components/exam-table.tsx'), /'Deleting\.\.\.' : 'Delete'/);
});
