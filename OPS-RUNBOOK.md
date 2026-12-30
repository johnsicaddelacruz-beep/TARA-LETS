# TARA-LETS! Operations, Backup, Restore & Mobile QA Runbook

## 1. Environments (Dev / Staging vs. Live)
- **Live Production:** GitHub Pages from `main` branch (`https://tara-lets.online/`), connected to the production Firebase project (`CFG.firebase` in `app.js`).
- **Local Dev / Staging:** Serve locally (`npx serve .` or `python3 -m http.server`) and point `CFG.firebase` to a separate staging Firebase project when testing destructive Firestore rules or schema changes.
- **Secrets Policy:** Never commit private keys, service account JSON files, or GitHub PATs. The Firebase Web `apiKey` in `app.js` is a public client identifier protected by `firestore.rules`.

## 2. Database & Bank Backups
- **Question Banks & Code:** Versioned in Git (`data/`, `mnemonics/`) and mirrored to Google Drive (`TARA-LETS-final.zip`).
- **Student Progress Backups:** Students can export/import JSON backups (max 2 MB) in **My Journey > Backup & App Data**.
- **Firestore Export (Founder):** Run periodic exports from Firebase Console > Firestore > Import/Export to a Cloud Storage bucket, or back up `accessRequests`, `userAccess`, `payments`, and `config` via Firebase CLI.

## 3. Tested Restore Procedure
1. Clone or unzip `TARA-LETS-final.zip` into a clean directory.
2. Run `node tools/build-manifest.mjs` to rebuild `data/manifest.json`.
3. Run `node tools/verify-build.mjs` and `node tools/qa-adversarial.mjs` and confirm all checks pass.
4. Confirm `firestore.rules` is published in Firebase Console and your Admin UID exists in the `admins` collection.
5. Bump `VERSION` in `sw.js` and push to `main` to force mobile PWAs to refresh.

## 4. Uptime & Error Monitoring
- **Uptime Alerts:** Point an external uptime monitor (e.g., UptimeRobot or Better Stack) at `https://tara-lets.online/` and `https://tara-lets.online/data/manifest.json` with a 5-minute interval and email alert on non-200 status.
- **Client Error Tracking:** Uncaught `error` and `unhandledrejection` events log to Firestore `errors` (capped at 3 per session, filtered for `ResizeObserver` and browser-extension noise). Search and clear logs in **Admin > Errors**.

## 5. Cache-First Hydration Trade-Off
- On sign-in, `Cloud.onUser` hydrates cached stats and Majorship entitlement (`let_eng_unlocked_<uid>`) immediately from local storage, then reconciles `pull`, `checkAdmin`, `refreshAccess`, and `pullConfig` in parallel in the background.
- **Trade-off:** If an admin revokes Majorship access while a student is offline or starting a session, the student may briefly see stale unlocked state until background `refreshAccess()` completes (at which point a non-destructive notice appears without interrupting an active item).

## 6. Real-Phone Mobile & Offline QA Checklist
- [ ] Test at 390x844 mobile viewport: zero horizontal scroll on Home, Modes, My Journey, Communities, and Footer.
- [ ] Verify bottom navigation stays accessible and never overlaps `footer.site-foot` links.
- [ ] Verify `A-` / `A+` font size persists across reloads in `localStorage`.
- [ ] Verify Read Aloud works on Practice, Fast Drills, Mock Exam, True or False, Flashcards, and Mnemonics.
- [ ] Enable **Airplane Mode** after loading a topic: confirm offline drill completion, local XP/streak update, and clean sync once reconnected.
- [ ] Visit `#/does-not-exist`: confirm explicit 404 page renders with **Back to Home** and **Start Fast Drills** CTAs.
