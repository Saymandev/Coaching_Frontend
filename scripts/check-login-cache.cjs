const fs = require('fs');
const vm = require('vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const projectRoot = require('path').resolve(__dirname, '..');
function load(path) {
 const source = fs.readFileSync(projectRoot + '/' + path, 'utf8');
 const result = ts.transpileModule(source, { fileName: path, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX }, reportDiagnostics: true });
 assert.equal(result.diagnostics.length, 0, path + ' syntax');
 const module = { exports: {} };
 vm.runInNewContext(result.outputText, { module, exports: module.exports });
 return module.exports;
}
const {watchServiceWorkerUpdates} = load('lib/pwa-updates.ts');
function worker(controller = {}) {
 const listeners = new Set();
 const sw = {
  controller, updated: 0, options: null,
  addEventListener: (_, fn) => listeners.add(fn),
  removeEventListener: (_, fn) => listeners.delete(fn),
  fire: () => [...listeners].forEach(fn => fn()),
  register: async (_, options) => {
   sw.options = options; sw.fire();
   return { update: async () => { sw.updated++; sw.fire(); } };
  },
 };
 return sw;
}
(async () => {
 let reloads = 0; const sw = worker();
 const cleanup = watchServiceWorkerUpdates(sw, () => true, () => reloads++);
 await new Promise(resolve => setImmediate(resolve));
 assert.equal(reloads, 1, 'captures activation during registration and reloads once');
 assert.equal(sw.updated, 1); assert.equal(sw.options.updateViaCache, 'none');
 cleanup(); sw.fire(); assert.equal(reloads, 1);
 const initial = worker(null);
 watchServiceWorkerUpdates(initial, () => true, () => reloads++);
 await new Promise(resolve => setImmediate(resolve));
 assert.equal(reloads, 1, 'first worker installation does not reload');
 const exam = worker();
 watchServiceWorkerUpdates(exam, () => false, () => reloads++);
 await new Promise(resolve => setImmediate(resolve));
 assert.equal(reloads, 1, 'non-login pages do not reload');
 const failed = worker(); failed.register = async () => { throw Error('offline'); };
 watchServiceWorkerUpdates(failed, () => true, () => reloads++);
 await new Promise(resolve => setImmediate(resolve));
 const disposed = worker(); const stop = watchServiceWorkerUpdates(disposed, () => false, () => {});
 stop(); await new Promise(resolve => setImmediate(resolve));
 assert.equal(disposed.updated, 0, 'disposed effect skips update');

 const config = load('next.config.ts').default;
 const headers = await config.headers();
 for(const path of ['/login','/sw.js','/push-sw.js']) {
  assert(headers.find(h => h.source === path).headers.some(h => h.key === 'Cache-Control' && h.value.includes('no-store')));
 }
 assert(!headers.some(h => h.source.includes('_next')));
 assert(fs.readFileSync(projectRoot+'/app/(auth)/login/layout.tsx','utf8').includes("dynamic = 'force-dynamic'"));
 for (const path of ['components/providers/pwa-provider.tsx','app/(auth)/login/layout.tsx']) {
  const result = ts.transpileModule(fs.readFileSync(projectRoot+'/'+path,'utf8'), {fileName:path,compilerOptions:{jsx:ts.JsxEmit.ReactJSX},reportDiagnostics:true});
  assert.equal(result.diagnostics.length,0,path+' syntax');
 }
 const page = fs.readFileSync(projectRoot+'/app/(auth)/login/page.tsx','utf8');
 ts.transpileModule(page, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX }, reportDiagnostics: true }).diagnostics.forEach(d => { throw Error(d.messageText); });
 const body = page.match(/const refreshLoginPage = \(\) => \{([\s\S]*?)\n  \};/)[1];
 let target;
 new Function('window','URL','Date',body)({location:{href:'https://example.test/login?next=%2Fdashboard&error=signed_out',replace:url=>{target=new URL(url);}}},URL,{now:()=>123});
 assert.equal(target.searchParams.get('next'), '/dashboard');
 assert.equal(target.searchParams.get('_refresh'),'123');
 assert.equal(target.pathname,'/login');
 console.log('Cache headers, worker update lifecycle, login refresh, and TS/TSX checks passed');
})().catch(e => { console.error(e); process.exitCode=1; });


