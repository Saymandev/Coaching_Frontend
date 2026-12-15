const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
// Static guardrails complement behavior tests and browser UAT.
test('folder browsing does not eagerly mount historical analytics',()=>{
 const page=read('app/(admin)/admin/question-bank/page.tsx');
 assert.match(page,/\{showAnalytics&&<div[^>]*><HistoricalBank folder=\{folder\}/);
 assert.match(page,/<FolderWorkspace key=\{folder.folderId\}/);
});
test('previous exam progressive rendering preserves full matching selection',()=>{
 const source=read('modules/exam/components/previous-question-picker.tsx');
 assert.match(source,/displayed=visible\.slice\(0,visibleLimit\)/);
 assert.match(source,/displayed\.map\(/);
 assert.match(source,/if\(e\.target\.checked\)add\(visible\)/);
 assert.match(source,/signal:controller\.signal/);
 assert.match(source,/sourceRequest\.current\?\.abort\(\)/);
});
test('Messenger remains event driven and does not reintroduce periodic polling',()=>{
 const source=read('app/(admin)/admin/messenger/page.tsx');
 assert.doesNotMatch(source,/refetchInterval\s*:|setInterval\s*\(/);
 assert.match(source,/messenger:subscribe/);
 assert.match(source,/messenger:unsubscribe/);
 assert.match(source,/client\.setQueryData<MessagePage>/);
 assert.match(source,/socket\.off\('messenger:activity'/);
});
