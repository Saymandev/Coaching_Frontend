const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const context = { exports: {}, Error };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/exam-submission-receipt.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, context);
const parse = context.exports.parseExamSubmissionReceipt;
const attemptId = '6ad61c6180bf8fba3eb15639';
const receiptId = '6ad61d2480bf8fba3eb15678';
test('accepted receipt navigates with the actual result id', () => {
  const result = parse({ attemptId, status: 'accepted', receiptId }, attemptId);
  assert.equal(result.status, 'accepted');
  assert.equal(result.resultId, receiptId);
  assert.notEqual(result.resultId, attemptId);
});
test('not recorded is not a successful result or authority to replay submission', () => {
  assert.equal(parse({ attemptId, status: 'not_recorded', receiptId: null }, attemptId).status, 'not_recorded');
});
test('foreign attempt, invalid result and inconsistent receipt fail closed', () => {
  for (const value of [null, {}, { attemptId: receiptId, status: 'accepted', receiptId },
    { attemptId, status: 'accepted', receiptId: '../other' },
    { attemptId, status: 'accepted', receiptId: null }, { attemptId, status: 'not_recorded', receiptId }]) {
    assert.throws(() => parse(value, attemptId));
  }
});
