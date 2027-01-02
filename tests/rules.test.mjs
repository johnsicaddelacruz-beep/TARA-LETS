import { test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, collection, query, orderBy, limit } from 'firebase/firestore';

let env;
const as = (u) => env.authenticatedContext(u).firestore();
const asVerified = (u, email) => env.authenticatedContext(u, { email, email_verified: true }).firestore();
const asUnverified = (u, email) => env.authenticatedContext(u, { email, email_verified: false }).firestore();
const guest = () => env.unauthenticatedContext().firestore();
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-tara', firestore: { rules: readFileSync('firebase/firestore.rules', 'utf8') } });
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    const now = Date.now();
    await setDoc(doc(db, 'admins/adm'), { at: 1 });
    await setDoc(doc(db, 'blocked/bad'), { at: 1 });
    await setDoc(doc(db, 'users/ok'), { blob: '{}', rev: 2, upd: now });
    await setDoc(doc(db, 'userAccess/vip'), { engMajorUnlocked: true });
    await setDoc(doc(db, 'premium/questionFixes'), { items: {} });
    await setDoc(doc(db, 'accessRequests/paid'), { status: 'approved' });
    await setDoc(doc(db, 'accessRequests/refunded'), { status: 'refunded' });
    await setDoc(doc(db, 'config/app'), { chatDailyLimit: 15 });
    await setDoc(doc(db, 'config/qotdPosted'), { ids: [] });
    await setDoc(doc(db, 'config/badges'), { ok: ['top'] });
    await setDoc(doc(db, 'config/questionFixes'), { items: {} });
    await setDoc(doc(db, 'adminLogs/log1'), { action: 'init', at: 1 });
    await setDoc(doc(db, 'challenges/ROOM12'), {
      groupName: 'G', cat: 'GenEd', n: 10, seed: 1, topicKeys: ['GenEd--a'], maxPlayers: 5, host: 'H', hostUid: 'ok', at: now, expiresAt: new Date(now + 864e5),
      players: { other: { name: 'O', photo: '', c: 5, n: 10, ms: 1000, day: '2027-01-01', days: 1, at: now } },
    });
  });
});
after(() => env.cleanup());

const report = (db, u, extra = {}) => setDoc(doc(db, `reports/${u}_1`), { qid: 'q1', type: 'Typo / grammar error', uid: u, email: '', at: Date.now(), status: 'open', ...extra });
const room = (u, code, extra = {}) => {
  const now = Date.now();
  return setDoc(doc(as(u), `challenges/${code}`), { groupName: 'G', cat: 'GenEd', n: 10, seed: 1, topicKeys: ['GenEd--a'], maxPlayers: 5, host: 'H', hostUid: u, at: now, expiresAt: new Date(now + 864e5), players: {}, ...extra });
};
const chat = (u, extra = {}) => {
  const db = as(u), b = writeBatch(db), now = Date.now();
  b.set(doc(db, `chat/m_${u}_${extra._sfx || '1'}`), { uid: u, name: 'N', photo: '', text: 'hi', channel: 'General', at: serverTimestamp(), atMs: now, expiresAt: new Date(now + 864e5), ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== '_sfx')) });
  b.set(doc(db, `chatMeta/${u}`), { at: serverTimestamp(), day: Number(new Date(now + 288e5).toISOString().slice(0, 10).replaceAll('-', '')), count: 1, last: `m_${u}_${extra._sfx || '1'}` });
  return b.commit();
};
const pay = (db, u, uidField = u, extra = {}) => setDoc(doc(db, `accessRequests/${u}`), { uid: uidField, name: 'N', email: '', method: 'GCash', ref: '123', status: 'pending', at: Date.now(), ...extra });
const errDoc = (db, u, extra = {}) => setDoc(doc(db, `errors/${u}_1`), { uid: u, name: 'N', email: '', msg: 'boom', route: '#/home', at: Date.now(), ...extra });
const lbDoc = (u, extra = {}) => setDoc(doc(as(u), `leaderboard/${u}`), { name: 'N', photo: '', xp: 100, a: 10, c: 8, streak: 1, acc: 80, mocks: 0, power: 21, at: serverTimestamp(), ...extra });
const statsDoc = (db, u, extra = {}) => {
  const now = Date.now();
  return setDoc(doc(db, `stats/${u}`), { mocks: [], miss: {}, name: 'N', email: '', createdAt: now, lastLogin: now, last: now, referredBy: '', a: 10, c: 8, ms: 5000, xp: 80, streak: 1, best: 1, mockN: 0, mockBest: 0, mockPass: 0, top: { 'GenEd--a': [10, 8] }, ...extra });
};

test('normal user can report, create a group, chat, submit payment, log errors, save stats and leaderboard', async () => {
  await assertSucceeds(report(as('ok'), 'ok'));
  await assertSucceeds(room('ok', 'ABC234'));
  await assertSucceeds(chat('ok', { photo: 'https://lh3.googleusercontent.com/a/test' }));
  await assertSucceeds(pay(as('ok'), 'ok'));
  await assertSucceeds(errDoc(as('ok'), 'ok'));
  await assertSucceeds(statsDoc(as('ok'), 'ok'));
  await assertSucceeds(lbDoc('ok'));
});
test('blocked user cannot report, create a group, chat, submit payment, log errors, write stats, or users', async () => {
  await assertFails(report(as('bad'), 'bad'));
  await assertFails(room('bad', 'XYZ234'));
  await assertFails(chat('bad'));
  await assertFails(pay(as('bad'), 'bad'));
  await assertFails(errDoc(as('bad'), 'bad'));
  await assertFails(statsDoc(as('bad'), 'bad'));
  await assertFails(setDoc(doc(as('bad'), 'users/bad'), { blob: '{}', rev: 1, upd: Date.now() }));
});
test('email verification binding enforces verified matching email or empty string', async () => {
  const v = asVerified('ev1', 'real@example.com');
  const uv = asUnverified('ev2', 'spoof@example.com');
  await assertSucceeds(statsDoc(v, 'ev1', { email: 'real@example.com' }));
  await assertSucceeds(pay(v, 'ev1', 'ev1', { email: 'real@example.com' }));
  await assertSucceeds(report(v, 'ev1', { email: 'real@example.com' }));
  await assertSucceeds(errDoc(v, 'ev1', { email: 'real@example.com' }));
  await assertFails(statsDoc(v, 'ev1', { email: 'other@example.com' }));
  await assertFails(statsDoc(uv, 'ev2', { email: 'spoof@example.com' }));
  await assertFails(pay(uv, 'ev2', 'ev2', { email: 'spoof@example.com' }));
  await assertFails(report(uv, 'ev2', { email: 'spoof@example.com' }));
  await assertFails(errDoc(uv, 'ev2', { email: 'spoof@example.com' }));
  await assertSucceeds(statsDoc(uv, 'ev2', { email: '' }));
});
test('config per-doc rules and premium ACLs protect non-public docs', async () => {
  await assertSucceeds(getDoc(doc(guest(), 'config/app')));
  await assertFails(getDoc(doc(guest(), 'config/badges')));
  await assertFails(getDoc(doc(guest(), 'config/questionFixes')));
  await assertFails(getDoc(doc(as('ok'), 'config/qotdPosted')));
  await assertSucceeds(getDoc(doc(as('adm'), 'config/qotdPosted')));
  await assertFails(getDoc(doc(as('ok'), 'premium/questionFixes')));
  await assertFails(getDoc(doc(as('bad'), 'premium/questionFixes')));
  await assertSucceeds(getDoc(doc(as('vip'), 'premium/questionFixes')));
  await assertSucceeds(getDoc(doc(as('adm'), 'premium/questionFixes')));
});
test('stats rejects unknown extra keys', async () => {
  await assertFails(statsDoc(as('ok'), 'ok', { extraKey: 1 }));
});
test('student cannot reset an approved or refunded request, spoof uid, or use invalid method', async () => {
  await assertFails(pay(as('paid'), 'paid'));
  await assertFails(pay(as('refunded'), 'refunded'));
  await assertFails(pay(as('ok2'), 'ok2', 'someoneelse'));
  await assertFails(pay(as('ok2'), 'ok2', 'ok2', { method: 'Cash' }));
});
test('leaderboard validates score math, zero-answer anti-spoof, list limits, and delete order', async () => {
  await assertFails(lbDoc('ok', { acc: 150 }));
  await assertFails(lbDoc('ok', { acc: 95 }));
  await assertFails(lbDoc('ok', { power: 999999 }));
  await assertFails(lbDoc('ok', { xp: 5000 }));
  await assertFails(lbDoc('ok', { mocks: 5 }));
  await assertFails(lbDoc('zero1', { a: 0, c: 0, acc: 0, mocks: 0, streak: 1, xp: 0, power: 15 }));
  await assertFails(lbDoc('zero2', { a: 0, c: 0, acc: 0, mocks: 0, streak: 0, xp: 10, power: 0 }));
  await assertFails(errDoc(as('ok'), 'ok', { name: 12345 }));
  await assertSucceeds(getDocs(query(collection(as('ok'), 'leaderboard'), orderBy('xp', 'desc'), limit(40))));
  await assertFails(getDocs(query(collection(as('ok'), 'leaderboard'), orderBy('xp', 'desc'), limit(100))));
  await assertFails(getDocs(collection(as('ok'), 'leaderboard')));
  await assertFails(getDocs(query(collection(as('bad'), 'leaderboard'), limit(10))));
  await assertFails(deleteDoc(doc(as('ok'), 'leaderboard/ok')));
  await assertSucceeds(deleteDoc(doc(as('ok'), 'users/ok')));
  await assertSucceeds(deleteDoc(doc(as('ok'), 'leaderboard/ok')));
});
test('chat rejects out-of-window atMs, bad expiresAt, and untrusted photo URLs', async () => {
  await assertFails(chat('c1', { atMs: 1, _sfx: 'old' }));
  await assertFails(chat('c2', { expiresAt: new Date(Date.now() + 30 * 36e5), _sfx: 'ttl' }));
  await assertFails(chat('c3', { photo: 'https://evil.example/pixel.png', _sfx: 'pic' }));
});
test('challenge rejects EngMajor topicKeys (including newline bypass) and same-day days inflation', async () => {
  await assertFails(room('ok', 'ENG123', { topicKeys: ['EngMajor-lit'] }));
  await assertFails(room('ok', 'ENG124', { topicKeys: ['EngMajor-a\nb'] }));
  await assertSucceeds(updateDoc(doc(as('p1'), 'challenges/ROOM12'), {
    'players.p1': { name: 'P1', photo: '', c: 7, n: 10, ms: 2500, day: '2027-01-01', days: 1, at: Date.now() },
  }));
  await assertSucceeds(updateDoc(doc(as('p1'), 'challenges/ROOM12'), {
    'players.p1': { name: 'P1', photo: '', c: 8, n: 10, ms: 2400, day: '2027-01-01', days: 1, at: Date.now() },
  }));
  await assertFails(updateDoc(doc(as('p1'), 'challenges/ROOM12'), {
    'players.p1': { name: 'P1', photo: '', c: 8, n: 10, ms: 2400, day: '2027-01-01', days: 2, at: Date.now() },
  }));
  await assertFails(updateDoc(doc(as('p1'), 'challenges/ROOM12'), {
    'players.p1': { name: 'P1', photo: '', c: 7, n: 15, ms: 2500, day: '2027-01-01', days: 1, at: Date.now() },
  }));
  await assertFails(updateDoc(doc(as('p2'), 'challenges/ROOM12'), {
    'players.p2': { name: 'P2', photo: '', c: 7, n: 10, ms: 2500, day: '2027-01-01', days: 3, at: Date.now() },
  }));
  await assertFails(updateDoc(doc(as('p1'), 'challenges/ROOM12'), {
    'players.other': { name: 'Hacked', photo: '', c: 1, n: 10, ms: 100, day: '2027-01-01', days: 1, at: Date.now() },
  }));
});
test('users enforces monotonic rev and announcements omits uid', async () => {
  await assertSucceeds(setDoc(doc(as('u2'), 'users/u2'), { blob: '{}', rev: 2, upd: Date.now() }));
  await assertFails(setDoc(doc(as('u2'), 'users/u2'), { blob: '{}', rev: 1, upd: Date.now() }));
  await assertSucceeds(setDoc(doc(as('u2'), 'users/u2'), { blob: '{}', rev: 3, upd: Date.now() }));
  await assertSucceeds(setDoc(doc(as('adm'), 'announcements/a1'), { name: 'Admin', text: 'Hi', at: serverTimestamp(), atMs: Date.now(), expiresAt: new Date(Date.now() + 864e5) }));
  await assertFails(setDoc(doc(as('adm'), 'announcements/a2'), { uid: 'adm', name: 'Admin', text: 'Hi', at: serverTimestamp(), atMs: Date.now(), expiresAt: new Date(Date.now() + 864e5) }));
});
test('adminLogs are append-only even for admins', async () => {
  await assertSucceeds(setDoc(doc(as('adm'), 'adminLogs/log2'), { action: 'ok', at: Date.now() }));
  await assertFails(updateDoc(doc(as('adm'), 'adminLogs/log1'), { action: 'tampered' }));
  await assertFails(deleteDoc(doc(as('adm'), 'adminLogs/log1')));
});
