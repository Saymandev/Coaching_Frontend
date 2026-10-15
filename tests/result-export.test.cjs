const fs = require('node:fs'), ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const test = require('node:test'), assert = require('node:assert/strict');
const { collectResultPages } = require('../lib/result-export.ts');
const rows = Array.from({ length: 205 }, (_, i) => ({ _id: String(i) }));
function response(page, source = rows) { return { data: source.slice((page - 1) * 100, page * 100), page, limit: 100, total: source.length, totalPages: Math.ceil(source.length / 100) }; }
test('export collects every page within cap and preserves batch/exam filters', async () => {
  const calls = [];
  const data = await collectResultPages(async params => { calls.push(params); return response(params.page); }, { examId: 'exam', batchId: 'batch' });
  assert.deepEqual(data, rows);
  assert.deepEqual(calls, [1, 2, 3].map(page => ({ examId: 'exam', batchId: 'batch', page, limit: 100 })));
});
test('empty export and unfiltered global export retain their scope', async () => {
  assert.deepEqual(await collectResultPages(async params => { assert.equal(params.batchId, undefined); return response(1, []); }, { examId: 'exam' }), []);
});
test('partial, failed and changing exports reject instead of printing partial results', async () => {
  await assert.rejects(collectResultPages(async () => ({ ...response(1), data: [] }), {}));
  await assert.rejects(collectResultPages(async ({ page }) => { if (page === 2) throw Error('offline'); return response(page); }, {}), /offline/);
  await assert.rejects(collectResultPages(async ({ page }) => response(page, page === 1 ? rows : rows.slice(0, 204)), {}), /changed/);
  await assert.rejects(collectResultPages(async ({ page }) => { const r = response(page); if (page === 2) r.data[0] = rows[0]; return r; }, {}), /changed/);
});
