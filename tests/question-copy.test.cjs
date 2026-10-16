const fs = require('node:fs'), ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const test = require('node:test'), assert = require('node:assert/strict');
const { copyPoolQuestion } = require('../lib/question-copy.ts');
const q = { id: 'source-hash', _id: 'source-id', type: 'mcq', questionText: '$x^2$', questionImageUrl: 'figure.png', options: ['One', 'Two'], optionImageUrls: ['', 'two.png'], correctIndex: 1, explanation: 'Because', explanationImageUrl: 'solution.png', difficulty: 'hard', isGraceMark: true };
test('copies content, figures and answer key without sharing IDs, arrays or grace status', () => {
  const copy = copyPoolQuestion(q, 2);
  assert.equal(copy.correctAnswer, 'B'); assert.equal(copy.marks, 2);
  assert.equal(copy.questionText, '$x^2$'); assert.equal(copy.explanationImageUrl, 'solution.png');
  assert.equal(copy._id, undefined); assert.equal(copy.id, undefined); assert.equal(copy.isGraceMark, false);
  copy.options[0] = 'Changed'; copy.optionImageUrls[1] = 'new.png';
  assert.equal(q.options[0], 'One'); assert.equal(q.optionImageUrls[1], 'two.png');
});
test('invalid key and marks cannot be copied', () => {
  for (const marks of [0, -1, NaN, Infinity]) assert.throws(() => copyPoolQuestion(q, marks));
  assert.throws(() => copyPoolQuestion({ ...q, correctIndex: 9 }, 1));
});
