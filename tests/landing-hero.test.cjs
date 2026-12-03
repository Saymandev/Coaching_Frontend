const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const file = path.resolve(__dirname,'../modules/landing/components/hero-section.tsx');
const m = new Module(file, module);
m.filename = file;
m.paths = module.paths;
const originalRequire = m.require.bind(m);
m.require = name => name.endsWith('.module.css') ? { __esModule:true, default:new Proxy({}, {get:(_,key)=>String(key)}) }
  : name === 'next/link' ? { __esModule:true, default:({children,...props})=>React.createElement('a',props,children) }
  : originalRequire(name);
m._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {HeroSection,AchievementContent,HighlightedTitle}=m.exports;
const data={title:'জাহিদ এডমিশন কেয়ার',titleHighlight:'কেয়ার',subtitle:'কোচিং নয়, প্রাইভেট প্রোগ্রাম',description:'CMS description',ctaText:'এখনই ভর্তি হন',ctaPhone:'01700000000',counterAdmission:123,counterUniversity:456,counterExperience:15};
const uni={name:'হাবিপ্রবি',shortName:'হাবিপ্রবি',count:62,icon:'🎓',color:'green',image:'/campus.jpg'};
test('branding and existing three CTA destinations are retained, CMS slide count is dynamic',()=>{
 const html=renderToStaticMarkup(React.createElement(HeroSection,{data,statsData:[uni]}));
 for(const needle of ['CMS description','কোচিং নয়, প্রাইভেট প্রোগ্রাম','href="/register"','href="tel:+8801700000000"','href="/download-app"','01 / 02','123+','456+','15+','আগের স্লাইড','পরের স্লাইড','হাবিপ্রবি']) assert.ok(html.includes(needle),needle);
 assert.equal((html.match(/<h1/g)||[]).length,1);
 assert.ok(!html.includes('/campus.jpg'),'inactive photo not loaded');
});
test('university stage has CMS name, exact counter, no fake data',()=>{
 const html=renderToStaticMarkup(React.createElement(AchievementContent,{data,university:uni,animate:false}));
 assert.match(html,/হাবিপ্রবি/); assert.match(html,/>62</); assert.match(html,/জন ভর্তি সাফল্য/); assert.match(html,/data-digits="2"/);
});
test('title highlight does not drop suffix or title when highlight missing',()=>{
 for(const [title,highlight] of [['Before MID After','MID'],['Full title','missing'],['Full title','']]){
 const html=renderToStaticMarkup(React.createElement(HighlightedTitle,{title,highlight}));
 assert.equal(html.replace(/<[^>]+>/g,''),title);
 }
});
test('empty stats safely renders overview without empty carousel controls',()=>{
 const html=renderToStaticMarkup(React.createElement(HeroSection,{data,statsData:[]}));
 assert.ok(html.includes('01 / 01')); assert.ok(!html.includes('আগের স্লাইড'));
});
test('CSS centers achievement in reserved stage and stacks mobile layout',()=>{
 const css=fs.readFileSync(file.replace('.tsx','.module.css'),'utf8');
 assert.match(css,/\.university\s*\{[^}]*align-items: center;[^}]*justify-content: center;[^}]*text-align: center;/);
 assert.match(css,/grid-template-rows: auto minmax\(0,1fr\) auto auto/);
 assert.match(css,/@media \(max-width:760px\)/);
 assert.match(css,/prefers-reduced-motion/);
});
