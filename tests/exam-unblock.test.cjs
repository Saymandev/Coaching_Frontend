const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');

function fixture() {
  const invalidated = [], messages = [];
  const original = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === '@tanstack/react-query') return {
      useQuery: () => ({}), useMutation: options => options,
      useQueryClient: () => ({ invalidateQueries: value => invalidated.push(value.queryKey) }),
    };
    if (request === '@/services/exam-service') return { ExamService: {} };
    if (request === '@/hooks/use-toast') return { useToast: () => ({ toast: value => messages.push(value) }) };
    return original.call(this, request, parent, isMain);
  };
  try {
    const filename = path.resolve(__dirname, '../hooks/api/use-exams.ts');
    const compiled = new Module(filename, module);
    compiled.filename = filename; compiled.paths = module.paths;
    compiled._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { fileName: filename,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
    return { mutation: compiled.exports.useExams().unblockStudentAttempt, invalidated, messages };
  } finally { Module._load = original; }
}
test('unblock refreshes attempts and active results and displays the server outcome', () => {
  const f = fixture();
  f.mutation.onSuccess({ message: 'Replacement attempt already approved.' });
  assert.deepEqual(f.invalidated, [['exams'], ['exam-attempt'], ['results']]);
  assert.equal(f.messages[0].description, 'Replacement attempt already approved.');
});
test('legacy success and failure remain understandable without claiming a replacement', () => {
  const f = fixture();
  f.mutation.onSuccess({ success: true });
  assert.match(f.messages[0].description, /open the exam list/);
  f.mutation.onError({ response: { data: { message: 'Exam has ended.' } } });
  assert.equal(f.messages[1].description, 'Exam has ended.');
  assert.equal(f.messages[1].variant, 'destructive');
});
