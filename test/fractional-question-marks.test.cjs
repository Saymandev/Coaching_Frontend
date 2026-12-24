const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.join(__dirname, '..');
const schemaSource = fs.readFileSync(path.join(root, 'types/exam.ts'), 'utf8');
const context = { exports: {}, require };
vm.runInNewContext(ts.transpileModule(schemaSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, context);
const { questionSchema, examSchema } = context.exports;
const formSource = fs.readFileSync(path.join(root, 'modules/exam/components/exam-form.tsx'), 'utf8');
const source = ts.createSourceFile('exam-form.tsx', formSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function initializer(name, includes = '') {
  let result;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === name && node.initializer && node.initializer.getText(source).includes(includes)) {
      result = node.initializer.getText(source);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert.ok(result, 'Expected existing form expression ' + name);
  return result;
}
function evaluate(expression, bindings = {}) {
  const ctx = { exports: {}, ...bindings };
  vm.runInNewContext(ts.transpileModule('exports.value = ' + expression, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, ctx);
  return ctx.exports.value;
}
const form = { formState: { errors: {} }, getValues: () => 'traditional' };
const hasIssue = evaluate(initializer('hasIssue'), { form, structured: false, academicSyllabus: [] });
const question = marks => ({ type: 'mcq', questionText: 'Example question', options: ['One', 'Two'], correctAnswer: 'A', marks });
const validExam = questions => ({
  title: 'Decimal mark exam', questions, course: 'course', batches: ['batch'],
  durationMinutes: 60, startTime: '2026-12-23T08:00:00+06:00', endTime: '2026-12-23T09:00:00+06:00',
  status: 'scheduled', negativeMarking: true, negativeMarkPerQuestion: 0.25,
  isPracticeMode: false, shuffleQuestions: false, shuffleOptions: false, questionsToShow: 0, maxAttempts: 1,
});
for (const marks of [0.1, 0.5, 0.75, 1, 1.25, 1.5]) {
  test('JSON import and save retain ' + marks + ' per question without false review warning', () => {
    const raw = JSON.parse(JSON.stringify(question(marks)));
    // Run the import handler's actual numeric conversion and fallback expressions.
    const numericMarks = evaluate(initializer('numericMarks'), { q: raw });
    const importedMarks = evaluate(initializer('marks', 'numericMarks'), { numericMarks, defaultMarks: 1 });
    const q = { ...raw, marks: importedMarks };
    assert.equal(questionSchema.parse(q).marks, marks);
    assert.equal(hasIssue(q, 0), false);
    const validated = examSchema.parse(validExam(Array.from({ length: 100 }, () => q)));
    const totalMarks = evaluate(initializer('totalMarks', 'data.questions.reduce'), { data: validated });
    const payload = JSON.parse(JSON.stringify({ ...validated, totalMarks }));
    assert.ok(Math.abs(payload.totalMarks - marks * 100) < 1e-10);
    assert.equal(payload.questions[0].marks, marks);
  });
}
test('numeric strings from JSON import preserve fractional marks', () => {
  for (const marks of ['0.75', '1.25']) {
    const numericMarks = evaluate(initializer('numericMarks'), { q: { marks } });
    assert.equal(evaluate(initializer('marks', 'numericMarks'), { numericMarks, defaultMarks: 1 }), Number(marks));
  }
});
test('zero, negative, non-finite and missing marks remain invalid', () => {
  for (const marks of [0, -0.75, NaN, Infinity, -Infinity, undefined]) {
    assert.equal(questionSchema.safeParse(question(marks)).success, false);
    assert.equal(hasIssue(question(marks), 0), true);
  }
});
test('answer-key and form errors still require review with decimal marks', () => {
  assert.equal(hasIssue({ ...question(0.75), correctAnswer: '' }, 0), true);
  form.formState.errors.questions = [{ marks: { message: 'invalid marks' } }];
  assert.equal(hasIssue(question(0.75), 0), true);
  delete form.formState.errors.questions;
});
test('question marks input allows decimal values through the browser number control', () => {
  let found = false;
  function visit(node) {
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(source) === 'Input' && node.getText(source).includes('h-8 w-16')) {
      const props = node.attributes.properties;
      const step = props.find(p => ts.isJsxAttribute(p) && p.name.getText(source) === 'step');
      assert.ok(step && ts.isStringLiteral(step.initializer) && step.initializer.text === 'any');
      found = true;
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert.ok(found, 'Question marks input was checked');
});

test('written maximum is optional, fractional and separate from a fixed bonus', () => {
  const setup = { ...validExam([question(60)]), writtenMaxMarks: 39.75 };
  assert.equal(examSchema.parse(setup).writtenMaxMarks, 39.75);
  assert.equal(examSchema.safeParse({...setup, writtenMaxMarks:0, globalBonusMarks:5}).success, true);
  for (const edit of [{globalBonusMarks:1}, {isPracticeMode:true}, {writtenMaxMarks:-1},
      {writtenMaxMarks:1.001}, {questions:[{...question(60),type:'essay'}]}]) {
    const result = examSchema.safeParse({...setup, ...edit});
    assert.equal(result.success, false);
    assert.ok(result.error.issues.some(issue => issue.path[0] === 'writtenMaxMarks'));
  }
  assert.equal(evaluate(initializer('draftTotal'), {draftMarks:60, writtenMax:39.75}),99.75);
});

test('quick and list entry distinguish pending, absent, zero and fractional marks', () => {
  const fileName = 'written-marks.tsx';
  const entry = fs.readFileSync(path.join(root, 'modules/result/components', fileName), 'utf8');
  const ctx = { exports: {}, require: () => ({}) };
  vm.runInNewContext(ts.transpileModule(entry + '\nexport { score, original };', {
    fileName, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, ctx);
  const { score, original } = ctx.exports;
  const row = { netMcqMarks: 42.75, writtenRevision: 7 };
  const preview = (value, absent = false) => score(row, { value, absent }, 40, false);
  assert.equal(preview('').total, null);
  assert.equal(preview('0').absent, false);
  assert.equal(preview('0').total, 42.75);
  assert.equal(preview('32', true).marks, 0);
  assert.equal(preview('32', true).total, 42.75);
  assert.equal(preview('32.25').total, 75);
  for (const value of ['40.01', '-1', '0.125', '1e1']) assert.equal(preview(value).invalid, true);
  assert.equal(original({...row, writtenMarks:0}).value, '0');
  const previous = {...row, writtenMarks:0, writtenAbsent:true};
  assert.equal(original(previous).absent, true);
  assert.equal(score(previous, {value:'', absent:false}, 40, true).invalid, true);
});
