const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
const context={exports:{},URLSearchParams};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/academic-intelligence-recommendation.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,context);
const {recommendationUrl,parseGeneratorSeed}=context.exports;
test('recommendation round trips Bangla chapter and exact optional paper',()=>{
 const seed={batchId:'100000000000000000000001',strategy:'hard',count:25,topic:{subject:'biology',paper:'',chapter:'কোষ ও এর গঠন'}};
 const url=new URL(recommendationUrl(seed),'https://example.test');
 assert.equal(url.pathname,'/admin/exams');
 assert.deepEqual(JSON.parse(JSON.stringify(parseGeneratorSeed(url.searchParams))),seed);
});
test('invalid strategy, count, batch or incomplete topic rejected',()=>{
 const base='smartBatch=100000000000000000000001&smartStrategy=hard&smartCount=25';
 for(const p of [base.replace('hard','random'),base.replace('25','201'),base.replace('100000000000000000000001','bad'),base+'&smartChapter=x',base+'&smartSubject='])assert.equal(parseGeneratorSeed(new URLSearchParams(p)),null);
});
test('recommendation uses existing exam form, preview and same scope for replacements',()=>{
 const generator=fs.readFileSync('modules/exam/components/batch-smart-generator.tsx','utf8');
 const exam=fs.readFileSync('modules/exam/components/exam-form.tsx','utf8');
 assert.match(generator,/count:total,strategy,\.\.\.\(topic\?\{topic\}:\{\}\)/);
 assert.match(generator,/count:targets.length,strategy,\.\.\.\(topic\?\{topic\}:\{\}\)/);
 assert.match(exam,/<BatchSmartGenerator seed=\{generatorSeed\}/);
});
