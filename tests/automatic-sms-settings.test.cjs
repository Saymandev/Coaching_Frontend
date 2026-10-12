const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
test('admin settings exposes three independent opt-in switches with an explicit save', () => {
  const source = fs.readFileSync(path.join(__dirname, '../app/(admin)/admin/settings/page.tsx'), 'utf8');
  for (const key of ['PAYMENT_SMS_ENABLED', 'REFUND_SMS_ENABLED', 'BATCH_TRANSFER_SMS_ENABLED']) assert.ok(source.includes(key));
  for (const label of ['Payment Received SMS', 'Refund SMS', 'Batch Transfer SMS']) assert.ok(source.includes(label));
  assert.match(source, /type="checkbox" role="switch"/);
  assert.match(source, /formData\[key\] === true \|\| formData\[key\] === 'true'/);
  assert.match(source, /handleChange\(key, event.target.checked\)/);
  assert.match(source, /Click Commit Changes to save these switches/);
});
