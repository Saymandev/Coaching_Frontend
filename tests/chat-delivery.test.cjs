const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const previous = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, filename);
const { confirmChatSend, mergeChatHistory } = require('../lib/chat-delivery.ts');
if (previous) require.extensions['.ts'] = previous; else delete require.extensions['.ts'];
const payload = { roomId: 'room', content: 'hello', type: 'text' };
test('older pages deduplicate and preserve current message edits and live arrivals', () => {
  const older = [{ _id: '001', roomId: 'room', content: 'oldest' }, { _id: '002', roomId: 'room', content: 'stale' }];
  const current = [{ _id: '002', roomId: 'room', content: '', isDeleted: true }, { _id: '003', roomId: 'room', content: 'live' }];
  const merged = mergeChatHistory(older, current);
  assert.deepEqual(merged.map(message => message._id), ['001','002','003']);
  assert.equal(merged[1].isDeleted, true);
  assert.equal(merged[2].content, 'live');
});
function socket(ack, error) {
  let calls = 0;
  return { connected: true, get calls() { return calls; }, timeout(ms) {
    assert.equal(ms, 15000);
    return { emitWithAck: async (event, sent) => {
      calls++; assert.equal(event, 'sendMessage'); assert.deepEqual(sent, payload);
      if (error) throw error;
      return ack;
    } };
  } };
}
test('send succeeds only with a persisted message acknowledgement for the same room', async () => {
  const message = { _id: '001', roomId: 'room' };
  assert.deepEqual(await confirmChatSend(socket({ ok: true, message }), payload), message);
});
test('rejects server failure, legacy missing acknowledgement and wrong-room acknowledgement', async () => {
  for (const ack of [{ ok: false, message: 'restricted' }, undefined, { ok: true, message: { _id: '001', roomId: 'other' } }]) {
    await assert.rejects(confirmChatSend(socket(ack), payload));
  }
});
test('timeout never retries a potentially persisted message automatically', async () => {
  const client = socket(null, new Error('timeout'));
  await assert.rejects(confirmChatSend(client, payload), /timeout/);
  assert.equal(client.calls, 1);
});
test('disconnected send makes no transport call', async () => {
  const client = socket(null); client.connected = false;
  await assert.rejects(confirmChatSend(client, payload), /Not connected/);
  assert.equal(client.calls, 0);
});
test('history response cannot erase live arrivals, deletions or reactions received during its fetch', () => {
  const history = [{ _id: '001', roomId: 'room', content: 'old' }];
  const live = [{ _id: '002', roomId: 'room', content: 'new' }, { _id: '001', roomId: 'room', content: '', isDeleted: true, reactions: ['ok'] }];
  const merged = mergeChatHistory(history, live);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].isDeleted, true);
  assert.deepEqual(merged[0].reactions, ['ok']);
  assert.equal(merged[1].content, 'new');
});
