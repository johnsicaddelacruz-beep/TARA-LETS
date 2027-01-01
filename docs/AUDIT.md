# Quality audit (v1.0.89)

Method: code reading, the repo's own checks, and a browser overflow/error test. No live-site or Firebase penetration testing.

## Open
| Priority | Finding | Fix |
|---|---|---|
| P0 | Paid EngMajor banks are in a public repo and its history | Move to a private store and purge history |
| P1 | Leaderboard XP and scores are accepted from the client | Validate on a server (Cloud Functions) or label as unofficial |
| P1 | `users` and `stats` writes have no field or size limits | Add key and size checks in rules |
| P1 | Chat has no rate limit and the display name is not checked in rules | Add timestamp throttle and name validation; consider App Check |
| P2 | `scripts/kill-switch.sh` restores an old tree, including old rules and layout | Delete it or retarget it to a current tag |
| P2 | app.js is one file of about 101 KB gzipped | Split by screen |
| P2 | `tools/ppt-maker.html` is 2 MB of bundled code | Keep its source and build it |

## Checked, no problem found
- No private keys found in app code or scripts (the Firebase web key is public by design).
- An HTML escaping helper exists; a spot search found no unescaped user fields rendered. This was not exhaustive.

## Backend pass (v1.0.91)
Fixed in rules (publish and test): chat field checks, study room listing limited to admins. Fixed in app: guest reports now ask for sign-in.
Still open: chat limits are client-only; leaderboard, users, stats and reports accept oversized or arbitrary fields; error log can be flooded.
