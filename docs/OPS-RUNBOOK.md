# TARA-LETS! Operations Runbook

Zero-cost, static-first PWA operations guide for `tara-lets.online`.

## 1. Environments (Staging vs. Live)
- Live site: `https://tara-lets.online/` deployed automatically from `main` via GitHub Pages (`.github/workflows/main.yml`).
- Local verification: run a static HTTP server from the repo root (for example `python3 -m http.server 8080`) and open `http://localhost:8080/index.html#/home`.
- Secrets: keep private keys, tokens, and service-account JSON files outside the repo (covered by `.gitignore`). Only public Firebase client config lives in client code.

## 2. Backup and Restore Procedure
### Backup
1. Confirm `node scripts/verify-build.mjs` passes with zero errors.
2. Archive the working tree without `.git`, `node_modules`, or temp zips into `TARA-LETS-final.zip`.
3. Upload the archive to Google Drive (`TARA-LETS-final.zip`, file ID `1YX0cdZqPjkF0c084Vo_HRRJ5a0l4XZaf`).
4. Export Firestore collections (`accessRequests`, `userAccess`, `payments`, `errors`) from the Firebase Console on a monthly schedule or before schema changes.

### Restore Verification
1. Unzip the backup archive into a clean temporary directory.
2. Run `node scripts/verify-build.mjs` and `node scripts/qa-adversarial.mjs` inside the extracted folder.
3. Serve the folder locally and confirm `#/home`, `#/practice`, `#/true-or-false`, `#/mnemonics`, and `#/does-not-exist` load with zero console errors.

## 3. Uptime Monitoring and Error Triage
- Point an external uptime monitor (for example UptimeRobot) at `https://tara-lets.online/` with a 5-minute interval and alert on non-200 responses or TLS expiry within 14 days.
- Inspect Admin > Errors for structured client errors (`route + message + stack line 1`) and clear resolved noise entries.
- Expect harmless `ERR_INTERNET_DISCONNECTED` messages from Firebase SDK when testing with DevTools Offline enabled.

## 4. Real-Phone Mobile and Offline QA Checklist
- Viewport check: test on 390x844 mobile portrait and desktop width with zero horizontal overflow.
- Touch targets: verify bottom navigation, mode carousel cards, step buttons, and footer links are easy to tap without accidental double submits.
- Safe areas: confirm fixed headers and bottom navigation respect phone notch and home-indicator spacing.
- Offline / airplane mode: load `#/home` online once so `sw.js` caches core assets (including `admin.js`), switch to airplane mode, reload, and verify Practice/Flashcards/True or False/Mnemonics still open and Admin shows a clean Retry UI if Firestore is unreachable.
- Release hygiene: bump `VERSION` in `sw.js` and footer stamp in `index.html` together for every deploy.

## 5. Kill Switch (Instant Rollback to `21d290a`)
To restore the exact file tree of `21d290ac83b4928d7f8e3d84fa961ff7aaffd2e9` without rewriting history:
```bash
bash scripts/kill-switch.sh
git push origin main
```
Or pass `--push` to create and push the rollback commit in one step:
```bash
bash scripts/kill-switch.sh --push
```

