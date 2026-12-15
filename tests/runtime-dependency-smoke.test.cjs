const {test}=require('node:test');
const assert=require('node:assert/strict');
const katex=require('katex');
const XLSX=require('xlsx');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const {InlineMath,BlockMath}=require('react-katex');
test('KaTeX and existing React wrapper render academic equations',()=>{
 for(const expression of ['\\frac{a}{\\sqrt{b}}','\\int_0^1 x^2\\,dx','SO_4^{2-}','\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}']){
  const html=katex.renderToString(expression,{throwOnError:true,trust:false});
  assert.match(html,/class="katex"/);
  assert.doesNotMatch(html,/katex-error/);
 }
 for(const Component of [InlineMath,BlockMath]){
  const html=renderToStaticMarkup(React.createElement(Component,{math:'\\frac{1}{2}'}));
  assert.match(html,/class="katex"/);
  assert.doesNotMatch(html,/katex-error/);
 }
});
test('XLSX preserves Bangla names, roll numbers, marks, and headers on round trip',()=>{
 const rows=[{Roll:'0012',Name:'পরীক্ষার্থী',Marks:12.5},{Roll:'0013',Name:'শিক্ষার্থী',Marks:0}];
 const book=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(rows),'Results');
 const bytes=XLSX.write(book,{bookType:'xlsx',type:'buffer'});
 const decoded=XLSX.read(bytes,{type:'buffer'});
 assert.deepEqual(decoded.SheetNames,['Results']);
 assert.deepEqual(XLSX.utils.sheet_to_json(decoded.Sheets.Results),rows);
});
