const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const root=path.join(__dirname,'..');
const filename=path.join(root,'modules/academic-routine/routine-api.ts');
const compiled=ts.transpileModule(fs.readFileSync(filename,'utf8'),{fileName:filename,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
const exportsObj={};
new Function('require','exports',compiled)(name=>name==='@/lib/api-client'?{}:require(name),exportsObj);
const {dateKey,addDays,startOfWeek,timeLabel,completionLabel,emptyEntry,entryInput}=exportsObj;
test('routine date and time use Bangladesh timezone, rather than host locale',()=>{
  assert.equal(dateKey(new Date('2026-12-31T18:00:00Z')),'2027-01-01');
  assert.equal(addDays('2026-12-31',1),'2027-01-01');
  assert.equal(startOfWeek('2026-12-22'),'2026-12-20');
  assert.equal(timeLabel('00:00'),'12:00 AM');
  assert.equal(timeLabel('13:30'),'1:30 PM');
});
test('multi-batch completion only becomes complete after every selected batch is recorded',()=>{
  const e={...emptyEntry(['a','b']),id:'x',topics:[{id:'topic'}],status:'published',completion:[]};
  assert.equal(completionLabel(e),'Published');
  e.completion=[{batchId:'a',states:[{id:'topic',status:'complete'}]}];
  assert.equal(completionLabel(e),'Partially completed');
  e.completion.push({batchId:'b',states:[{id:'topic',status:'complete'}]});
  assert.equal(completionLabel(e),'Completed');
  e.status='cancelled';assert.equal(completionLabel(e),'Cancelled');
});
test('copy creates input only; never clones completion, revision, or publication state',()=>{
  const e={...emptyEntry(['a']),id:'x',topics:[{id:'topic'}],status:'published',completion:[{}],revision:7};
  const input=entryInput(e);
  assert.deepEqual(input.topicIds,['topic']);
  assert.equal('completion' in input,false);assert.equal('status' in input,false);assert.equal('id' in input,false);
});
test('separate admin and student routes; student uses identity-scoped published endpoint',()=>{
  const adminNav=fs.readFileSync(path.join(root,'lib/navigation.ts'),'utf8');
  const studentNav=fs.readFileSync(path.join(root,'modules/student/components/student-sidebar.tsx'),'utf8');
  const studentPage=fs.readFileSync(path.join(root,'app/(student)/courses/routine/page.tsx'),'utf8');
  assert.match(adminNav,/\/admin\/academic-routine/);
  assert.match(studentNav,/\/courses\/routine/);
  assert.match(studentPage,/\['routine','my-week',userId,week\]/);
  assert.doesNotMatch(studentPage,/mutateDay|saveSyllabus|send-targeted/);
});

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const componentCache = new Map();
// Render real components. Query data is controlled locally and no API is contacted.
let queryResult = { data: undefined, isFetching: false, isError: false };
function componentModule(relative) {
  if (componentCache.has(relative)) return componentCache.get(relative);
  const filename = path.join(root, 'modules/academic-routine', relative + '.tsx');
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    fileName: filename,
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const result = {};
  new Function('require', 'exports', output)(name => {
    if (name === '@tanstack/react-query') return { useQuery: () => queryResult };
    if (name === './routine-api') return exportsObj;
    if (name === './routine-ui') return componentModule('routine-ui');
    return require(name);
  }, result);
  componentCache.set(relative, result);
  return result;
}
const render = (Component, props) => renderToStaticMarkup(React.createElement(Component, props));
const setup = { batches: [{ id: 'a', name: 'Batch A', status: 'ongoing' }], teachers: [], chapters: [] };
test('session editor renders empty syllabus and batch state without hiding required controls', () => {
  const { EntryEditor } = componentModule('admin-editor');
  const html = render(EntryEditor, { initial: emptyEntry(), date: '2026-12-22', setup, exams: [], busy: false, editing: false, onClose() {}, onSave() {} });
  assert.match(html, /Select batches first/);
  assert.match(html, /Save draft/);
  assert.match(html, /All active batches/);
  assert.match(html, /step|type="time"/);
});
test('progress displays unconfigured state instead of claiming completed syllabus', () => {
  const { ProgressPanel } = componentModule('admin-syllabus');
  const progress = { batchId: 'a', configured: false, deadline: null, topics: [], summary: { total: 0, completed: 0, remaining: 0, examPending: 0, percent: null } };
  const html = render(ProgressPanel, { progress, setup });
  assert.match(html, /no active syllabus/);
  assert.match(html, /Not configured/);
  assert.doesNotMatch(html, /100% taught/);
});
test('coverage editor requires explicit recording and labels partial coverage', () => {
  const { CompletionEditor } = componentModule('admin-editor');
  const entry = { ...emptyEntry(['a']), id: 'session', title: 'Class A', topics: [{ id: 'topic', name: 'Vector', path: 'Physics / 1 / Vector' }], completion: [], status: 'published' };
  const html = render(CompletionEditor, { entry, date: '2026-12-20', setup, busy: false, onClose() {}, onSave() {} });
  assert.match(html, /Not covered/);
  assert.match(html, /Partial/);
  assert.match(html, /Record coverage/);
});
test('routine session titles and room names are escaped in rendered markup', () => {
  const { EntryCard } = componentModule('routine-ui');
  const entry = { ...emptyEntry(['a']), id: 'session', title: '<img src=x onerror=alert(1)>', room: '<script>alert(1)</script>', topics: [], completion: [], status: 'published' };
  const html = render(EntryCard, { entry });
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /<img src=x|<script>/);
});
