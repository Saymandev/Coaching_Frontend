const fs = require('node:fs'), ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, filename);
const test = require('node:test'), assert = require('node:assert/strict');
const { recoveryTokenFromHash, draftMatchesRecovery } = require('../lib/exam-device-recovery.ts');
const { sameTokenSession } = require('../lib/jwt-sid.ts');
test('recovery token lives in fragment and malformed/empty links never downgrade to normal login', () => {
  assert.equal(recoveryTokenFromHash(''), undefined);
  assert.equal(recoveryTokenFromHash('#examRecovery='), '');
  assert.equal(recoveryTokenFromHash('#examRecovery=abc'), 'abc');
  assert.equal(recoveryTokenFromHash('#examRecovery=%2Fbad'), '/bad');
  assert.equal(recoveryTokenFromHash('#next=/admin'), undefined);
});
test('old device drafts are excluded regardless of clock skew; same recovery drafts survive refresh', () => {
  const recoveredAt = '2026-10-12T12:00:00.000Z';
  assert.equal(draftMatchesRecovery(null, recoveredAt), false);
  assert.equal(draftMatchesRecovery({ savedAt: Number.MAX_SAFE_INTEGER }, recoveredAt), false);
  assert.equal(draftMatchesRecovery({ deviceRecoveredAt: 'earlier' }, recoveredAt), false);
  assert.equal(draftMatchesRecovery({ deviceRecoveredAt: recoveredAt }, recoveredAt), true);
  assert.equal(draftMatchesRecovery({}), true);
});
test('recovery login is excluded from stale authorization and refresh interceptors', () => {
  const source = fs.readFileSync(require('node:path').join(__dirname, '../lib/api-client.ts'), 'utf8');
  assert.equal((source.match(/requestUrl.includes\('\/auth\/exam-recovery-login'\)/g) || []).length, 2);
});

test('old requests cannot silently retry under a new recovery session; ordinary same-session refresh remains valid', () => {
  const token = (sid, exp) => `header.${Buffer.from(JSON.stringify({ sid, exp })).toString('base64url')}.signature`;
  assert.equal(sameTokenSession(token('old', 1), token('new', 2)), false);
  assert.equal(sameTokenSession(token('same', 1), token('same', 2)), true);
  assert.equal(sameTokenSession('legacy', 'different'), false);
  assert.equal(sameTokenSession(null, token('new', 2)), false);
});

test('student management exposes exam device action to admins and uses guarded release/recovery routes', () => {
  const read = path => fs.readFileSync(require('node:path').join(__dirname, '..', path), 'utf8');
  const page = read('app/(admin)/admin/students/page.tsx');
  const table = read('modules/student/components/student-table.tsx');
  const dialog = read('modules/student/components/exam-device-management-modal.tsx');
  assert.ok(page.includes('onExamDevice={isAdmin ? setExamDeviceStudent : undefined}'));
  assert.ok(page.includes('isAdmin && examDeviceStudent'));
  assert.ok(table.includes('Exam Device Management'));
  assert.ok(dialog.includes("path + '/device-status'"));
  assert.ok(dialog.includes("path + '/release-expired-lock'"));
  assert.ok(dialog.includes('data.canRelease &&'));
  assert.ok(dialog.includes('reason.trim().length < 5'));
  assert.ok(dialog.includes('attempt.canRecover && attempt.examId'));
  assert.ok(dialog.includes('<DeviceRecoveryPanel'));
});
