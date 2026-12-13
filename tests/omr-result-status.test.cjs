const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '..');
const originalLoad = Module._load;
const previousTs = require.extensions['.ts'], previousTsx = require.extensions['.tsx'];
let currentResult;
Module._load = function(request, parent, isMain) {
  if (request === 'next/navigation') return { useParams: () => ({ resultId: 'result' }), useRouter: () => ({ push() {} }) };
  if (request === '@tanstack/react-query') return { useQuery: () => ({ data: currentResult, isLoading: false }) };
  if (request === '@/lib/api-client') return {};
  if (request === '@/components/ui/math-renderer') return { MathRenderer: ({ content }) => React.createElement('span', null, content) };
  if (request.startsWith('@/')) request = path.join(root, request.slice(2));
  return originalLoad.call(this, request, parent, isMain);
};
const transpile = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }, fileName: filename }).outputText, filename);
require.extensions['.ts'] = transpile; require.extensions['.tsx'] = transpile;
const { isOmrDuplicateMark, countOmrDuplicateMarks } = require('../lib/omr-marks.ts');
const Page = require('../app/(student)/courses/exams/result/[resultId]/page.tsx').default;
function render(source, answer, status = 'completed') {
  currentResult = { submissionSource: source, exam: { title: 'Fixture exam', status, questions: [{ _id:'q', type:'mcq', questionText:'Pick one', options:['One','Two'], correctAnswer:'A', marks:1 }] }, totalMarks:1, totalMarksObtained:-0.25, totalWrong:1, totalNegativeMarks:0.25, isPassed:false, answers:[{ questionId:'q', studentAnswer:answer, isCorrect:false, marksObtained:-0.25 }], student:{} };
  return renderToStaticMarkup(React.createElement(Page));
}
test('duplicate mark requires the OMR sentinel, never an ordinary online answer or unknown data', () => {
  assert.equal(isOmrDuplicateMark('omr',' MULTIPLE '),true);
  assert.equal(isOmrDuplicateMark('online','MULTIPLE'),false);
  for (const answer of ['', '-', 'A', 'A,B', null]) assert.equal(isOmrDuplicateMark('omr',answer),false);
  assert.equal(countOmrDuplicateMarks('omr',undefined),null);
  assert.equal(countOmrDuplicateMarks('omr',[{studentAnswer:'MULTIPLE'},{studentAnswer:'A'}]),1);
});
test('student result renders duplicate banner, question status and PDF transcript without a guessed pick', () => {
  const html=render('omr','MULTIPLE');
  assert.match(html,/Duplicate marks:/); assert.ok((html.match(/Duplicate mark/g)||[]).length>=3);
  assert.match(html,/একাধিক উত্তর দাগানো/); assert.doesNotMatch(html,/Your Pick/);
  assert.match(html,/-0\.25/);
});
test('ordinary wrong, skipped and online MULTIPLE answers retain their status; open exam solutions remain locked', () => {
  for (const [source,answer] of [['omr','B'],['omr',''],['online','MULTIPLE']]) assert.doesNotMatch(render(source,answer),/Duplicate mark/);
  const html=render('omr','MULTIPLE','ongoing'); assert.match(html,/Answers not yet available/); assert.doesNotMatch(html,/Pick one/); assert.doesNotMatch(html,/>One<|>Two<|Your Pick/);
});
test.after(() => { Module._load=originalLoad; if(previousTs) require.extensions['.ts']=previousTs; else delete require.extensions['.ts']; if(previousTsx) require.extensions['.tsx']=previousTsx; else delete require.extensions['.tsx']; });
