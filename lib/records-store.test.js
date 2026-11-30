const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');
const fs = require('fs');
const { createRecordsStore } = require('./records-store.js');

test('records-store supports list, create, replace, delete, and persistence', () => {
  const tmpFile = path.join(os.tmpdir(), `idrok-test-${Date.now()}.json`);
  const store = createRecordsStore(tmpFile);

  const initialUsers = store.execute('records.list', { collection: 'idrok_registration' });
  assert.equal(initialUsers.records.length >= 3, true);

  const created = store.execute('records.create', {
    collection: 'idrok_custom_courses',
    value: { title: 'TypeScript', price: 'Bepul' },
    idempotency_key: 'ts-course-1',
  });
  assert.equal(created.value.title, 'TypeScript');

  // Idempotency returns same record
  const dup = store.execute('records.create', {
    collection: 'idrok_custom_courses',
    value: { title: 'Other' },
    idempotency_key: 'ts-course-1',
  });
  assert.equal(dup.id, created.id);

  // Replace updates record
  const replaced = store.execute('records.replace', {
    collection: 'idrok_custom_courses',
    id: created.id,
    value: { title: 'TypeScript Pro', price: '99 000' },
  });
  assert.equal(replaced.value.title, 'TypeScript Pro');

  // Reload from disk verifies persistence
  const store2 = createRecordsStore(tmpFile);
  const reloaded = store2.execute('records.list', { collection: 'idrok_custom_courses' });
  assert.equal(reloaded.records.length, 1);
  assert.equal(reloaded.records[0].value.title, 'TypeScript Pro');

  // Delete removes record
  store2.execute('records.delete', { collection: 'idrok_custom_courses', id: created.id });
  const afterDelete = store2.execute('records.list', { collection: 'idrok_custom_courses' });
  assert.equal(afterDelete.records.length, 0);

  if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
});
