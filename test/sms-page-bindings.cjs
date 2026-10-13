const ts = require('typescript');
const path = require('node:path');
const file = path.resolve('app/(admin)/admin/sms/page.tsx');
const program = ts.createProgram([file], { noResolve: true, jsx: ts.JsxEmit.Preserve, noEmit: true });
const checker = program.getTypeChecker();
const source = program.getSourceFile(file);
const missing = new Set();
function visit(node) {
  if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName)
    && /^[A-Z]/.test(node.tagName.text) && !checker.getSymbolAtLocation(node.tagName)) missing.add(node.tagName.text);
  ts.forEachChild(node, visit);
}
visit(source);
if (missing.size) throw Error(`Unbound JSX components: ${[...missing].join(', ')}`);
console.log('PASS: all SMS page JSX components are bound, including Label');

