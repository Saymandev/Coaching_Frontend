const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
let pathname='/dashboard',snapshot={},captured;
const original=Module._load,previous=require.extensions['.tsx'];
Module._load=function(request,parent,isMain){
 if(request==='next/navigation')return {usePathname:()=>pathname};
 if(request==='next/link')return {__esModule:true,default:({href,children})=>React.createElement('a',{href},children)};
 if(request==='@tanstack/react-query')return {useQuery:opts=>{captured=opts;return {refetch:()=>{},...snapshot}}};
 if(request==='@/lib/api-client')return {__esModule:true,default:{get:async()=>({data:snapshot.data})}};
 if(request==='@/components/ui/button')return {Button:({children,asChild,disabled})=>asChild?children:React.createElement('button',{disabled},children)};
 if(request==='./purchase-request-modal')return {PurchaseRequestModal:()=>null};
 return original.call(this,request,parent,isMain);
};
require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const {PaymentAccessGate}=require('../modules/student/components/payment-access-gate.tsx');
const data=(paymentOnly,eligibleCount=0)=>({paymentOnly,eligibleCount,outstanding:500,overdue:[{enrollmentId:'e1',batchId:'b1',course:'Course A',batch:'Batch A',balance:500,deadline:null}]});
function render(state,path='/dashboard',userId='student-a'){
 snapshot=state;pathname=path;
 return renderToStaticMarkup(React.createElement(PaymentAccessGate,{userId,children:React.createElement('div',null,'NORMAL_STUDENT_WORKSPACE'),paymentHistory:React.createElement('div',null,'PAYMENT_HISTORY_WORKSPACE'),signOut:async()=>{}}));
}
test('normal students, new students and multi-course eligible students retain dashboard',()=>{
 for(const value of [{paymentOnly:false,eligibleCount:0,outstanding:0,overdue:[]},data(false,1)]){
  const html=render({data:value});assert.match(html,/NORMAL_STUDENT_WORKSPACE/);assert.doesNotMatch(html,/Course access temporarily restricted/);
 }
});
test('payment-only mode hides dashboard, retains payment recovery and restores after confirmed payment',()=>{
 let html=render({data:data(true)});assert.doesNotMatch(html,/NORMAL_STUDENT_WORKSPACE/);assert.match(html,/Pay outstanding balance/);assert.match(html,/Course A/);assert.match(html,/\/dashboard\/payments/);assert.doesNotMatch(html,/PAYMENT_HISTORY_WORKSPACE/);
 html=render({data:data(true)},'/dashboard/payments');assert.match(html,/PAYMENT_HISTORY_WORKSPACE/);
 html=render({data:{paymentOnly:false,eligibleCount:1,outstanding:0,overdue:[]}});assert.match(html,/NORMAL_STUDENT_WORKSPACE/);
});
test('access failure without data does not reveal dashboard; exam route keeps polling disabled and query keys isolate users',()=>{
 assert.match(render({isPending:true}),/Checking course access/);
 const error=render({isError:true});assert.match(error,/Unable to check course access/);assert.match(error,/Try again/);assert.doesNotMatch(error,/NORMAL_STUDENT_WORKSPACE/);
 render({data:data(false,1)},'/courses/exams/live/id','student-b');
 assert.equal(captured.refetchInterval,false);assert.equal(captured.refetchOnWindowFocus,false);assert.deepEqual(captured.queryKey,['student-payment-access','student-b']);
 render({data:data(false,1)},'/dashboard','student-a');assert.equal(captured.refetchInterval,60000);assert.deepEqual(captured.queryKey,['student-payment-access','student-a']);
});
test.after(()=>{Module._load=original;if(previous)require.extensions['.tsx']=previous;else delete require.extensions['.tsx'];});
