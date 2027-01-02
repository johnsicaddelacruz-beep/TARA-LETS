import { test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, writeBatch, serverTimestamp } from 'firebase/firestore';

let env;
const as = (u) => env.authenticatedContext(u).firestore();
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-tara', firestore: { rules: readFileSync('firebase/firestore.rules', 'utf8') } });
  await env.withSecurityRulesDisabled(async (c) => {
    await setDoc(doc(c.firestore(), 'blocked/bad'), { at: 1 });
    await setDoc(doc(c.firestore(), 'accessRequests/paid'), { status: 'approved' });
  });
});
after(() => env.cleanup());

const report = (u) => setDoc(doc(as(u), `reports/${u}_1`), { qid: 'q', type: 'Typo', uid: u, email: '', at: 1, status: 'open' });
const room = (u, code) => setDoc(doc(as(u), `challenges/${code}`), { groupName: 'G', cat: 'GenEd', n: 10, seed: 1, topicKeys: ['a'], maxPlayers: 5, host: 'H', hostUid: u, at: 1, players: {} });
const chat = (u) => {
  const db = as(u), b = writeBatch(db);
  b.set(doc(db, `chat/m_${u}`), { uid: u, name: 'N', photo: '', text: 'hi', channel: 'General', at: serverTimestamp(), atMs: 1, expiresAt: new Date(Date.now() + 864e5) });
  b.set(doc(db, `chatMeta/${u}`), { at: serverTimestamp(), day: Number(new Date(Date.now() + 288e5).toISOString().slice(0, 10).replaceAll('-', '')), count: 1, last: `m_${u}` });
  return b.commit();
};
const pay = (u) => setDoc(doc(as(u), `accessRequests/${u}`), { uid: u, name: 'N', email: '', method: 'GCash', ref: '123', status: 'pending', at: 1 });

test('normal user can report, create a group, chat and submit payment', async () => {
  await assertSucceeds(report('ok'));
  await assertSucceeds(room('ok', 'ABC234'));
  await assertSucceeds(chat('ok'));
  await assertSucceeds(pay('ok'));
});
test('blocked user cannot report, create a group or chat', async () => {
  await assertFails(report('bad'));
  await assertFails(room('bad', 'XYZ234'));
  await assertFails(chat('bad'));
});
test('student cannot reset an approved request', () => assertFails(pay('paid')));
