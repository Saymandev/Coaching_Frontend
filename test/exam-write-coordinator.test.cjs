const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const context = { exports: {}, Promise };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/exam-write-coordinator.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, context);
const { ExamWriteCoordinator, isSubmittedAttemptError } = context.exports;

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

test('already submitted is terminal, not a transport or ordinary validation error',()=>{
 const make=(status,message,code)=>({response:{status,data:{message,code}}});
 assert.equal(isSubmittedAttemptError(make(400,'This attempt has already been submitted')),true);
 assert.equal(isSubmittedAttemptError(make(400,'other','EXAM_ATTEMPT_SUBMITTED')),true);
 for(const e of [null,Error('This attempt has already been submitted'),make(500,'This attempt has already been submitted'),make(400,'Exam time has expired'),make(409,'Save was not accepted')])assert.equal(isSubmittedAttemptError(e),false);
});
test('terminal server response stops all future writes even while submitting; handled once',async()=>{
 const gate=new ExamWriteCoordinator();
 const ready=gate.beginSubmit();
 assert.equal(gate.stopForSubmitted(),true);
 assert.equal(gate.stopForSubmitted(),false);
 gate.resume();await ready;
 assert.equal(gate.active,false);assert.equal(gate.submitting,false);
 assert.equal(gate.beginSubmit(),null);assert.equal(gate.save(async()=>assert.fail()),null);
});
test('web exam connects both error paths to terminal handling and verifies result receipt',()=>{
 const source=fs.readFileSync('app/(student)/courses/exams/[attemptId]/page.tsx','utf8');
 assert.match(source,/onError: \(error\) => \{\s*if \(isSubmittedAttemptError\(error\)\) stopSubmittedAttempt\(coordinator\)/);
 assert.match(source,/if \(isSubmittedAttemptError\(error\)\) \{ stopSubmittedAttempt\(coordinator\); return; \}/);
 assert.match(source,/if \(attempt.isCompleted\) \{\s*stopSubmittedAttempt\(writes.current\)/);
 assert.match(source,/if \(receipt.status === 'accepted'\) \{[\s\S]*?removeItem/);
});
