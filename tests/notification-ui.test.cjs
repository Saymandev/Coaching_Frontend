const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
const filename = require.resolve('../lib/notification-ui.ts');
const loaded = new Module(filename, module);
loaded._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const { notificationPath, notificationTime, isNotificationImage, notificationFileSize } = loaded.exports;
test('notification links stay inside the portal', () => {
  assert.equal(notificationPath('/courses/exams?tab=results'), '/courses/exams?tab=results');
  for (const path of ['//evil.example','/\\evil.example','/%2f%2fevil.example','javascript:alert(1)','https://evil.example','/\n/evil.example',undefined]) assert.equal(notificationPath(path), undefined);
});
test('notification timestamps handle missing dates and Bangladesh local time', () => {
  assert.equal(notificationTime('bad-date'), 'Date unavailable');
  assert.match(notificationTime('2026-10-14T00:00:00Z'), /06:00/);
});
test('only safe uploaded image formats get inline preview', () => {
  assert.equal(isNotificationImage('image/jpeg'), true);
  assert.equal(isNotificationImage('image/png'), true);
  assert.equal(isNotificationImage('application/pdf'), false);
  assert.equal(isNotificationImage('application/vnd.openxmlformats-officedocument.wordprocessingml.document'), false);
  assert.equal(isNotificationImage('image/svg+xml'), false);
  assert.equal(notificationFileSize(1024), '1 KB');
  assert.equal(notificationFileSize(10 * 1024 * 1024), '10.0 MB');
});
