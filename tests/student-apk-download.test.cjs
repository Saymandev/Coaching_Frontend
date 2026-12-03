const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const Module=require('node:module');
const path=require('node:path');
const file=path.resolve(__dirname,'../lib/student-apk.ts');
const m=new Module(file,module);m.filename=file;m.paths=module.paths;
m._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {parseApkStatus,studentAppApiUrl,STUDENT_APK_PATH}=m.exports;
const release={sha256:'a'.repeat(64),size:100,publishedAt:'2026-12-03T00:00:00.000Z'};
test('public status accepts only valid persistent release metadata',()=>{
 assert.deepEqual(parseApkStatus({configured:true,release}),{configured:true,release});
 for(const bad of [null,{...release,sha256:'../test'},{...release,size:0},{...release,size:501*1024*1024},{...release,publishedAt:'invalid'}]) assert.equal(parseApkStatus({configured:true,release:bad}).release,null);
 assert.equal(parseApkStatus({configured:false,release}).release,null);
});
test('stable route and page do not use expired Expo or APK override',()=>{
 const page=fs.readFileSync('app/download-app/page.tsx','utf8');
 const route=fs.readFileSync('app/downloads/student.apk/route.ts','utf8');
 assert.equal(STUDENT_APK_PATH,'/downloads/student.apk');
 assert.match(page,/getStudentApkStatus/);assert.match(page,/release \?/);assert.match(page,/href=\{STUDENT_APK_PATH\}/);
 assert.doesNotMatch(page,/expo\.dev|NEXT_PUBLIC_STUDENT_APP_APK_URL/);
 assert.match(route,/studentAppApiUrl\('download'\), 307/);assert.match(route,/no-store/);
 assert.match(studentAppApiUrl('download'),/\/student-app\/download$/);
});
test('admin tab publishes through dedicated endpoint with explicit confirmation',()=>{
 const ui=fs.readFileSync('modules/landing/components/student-apk-manager.tsx','utf8');
 const admin=fs.readFileSync('app/(admin)/admin/landing/page.tsx','utf8');
 assert.match(admin,/value="STUDENT_APP"/);assert.match(ui,/api\.post\('\/student-app\/publish'/);
 assert.match(ui,/!confirmed/);assert.match(ui,/MAX_STUDENT_APK_BYTES/);
});
