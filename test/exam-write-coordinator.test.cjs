const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const context = { exports: {}, Promise };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/exam-write-coordinator.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, context);
const { ExamWriteCoordinator } = context.exports;

test('submit drains a pending autosave and immediately blocks timers, reconnect and double submit', async () => {
  const gate = new ExamWriteCoordinator();
  let finish;
  const events = [];
  gate.save(() => { events.push('save'); return new Promise(resolve => { finish = resolve; }); });
  await Promise.resolve();
  const ready = gate.beginSubmit();
  assert.equal(gate.save(async () => events.push('late-save')), null);
  assert.equal(gate.beginSubmit(), null);
  let submitted = false;
  ready.then(() => { submitted = true; });
  await Promise.resolve();
  assert.equal(submitted, false);
  finish();
  await ready;
  gate.close();
  assert.equal(gate.save(async () => events.push('after-success')), null);
  assert.deepEqual(events, ['save']);
});

test('failed autosave does not prevent final answer submission', async () => {
  const gate = new ExamWriteCoordinator();
  const save = gate.save(async () => { throw Error('offline'); });
  const ready = gate.beginSubmit();
  await assert.rejects(save);
  await ready;
  assert.equal(gate.submitting, true);
});

test('uncertain submit stays locked; known rejection can resume', async () => {
  const gate = new ExamWriteCoordinator();
  await gate.beginSubmit();
  gate.uncertain();
  gate.resume();
  assert.equal(gate.beginSubmit(), null);
  assert.equal(gate.save(async () => {}), null);
  const rejected = new ExamWriteCoordinator();
  await rejected.beginSubmit();
  rejected.resume();
  assert.equal(rejected.active, true);
});

test('unmount cancels queued saves and prevents submission after a draining save', async () => {
  const gate = new ExamWriteCoordinator();
  let calls = 0;
  const save = gate.save(async () => { calls++; });
  const ready = gate.beginSubmit();
  gate.close();
  await save;
  await ready;
  assert.equal(calls, 0);
  assert.equal(gate.submitting, false);
});
