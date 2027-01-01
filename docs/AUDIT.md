# Audit status (v1.0.96)

Not tested against live Firebase: publish the rules and test with real accounts.

| Priority | Open item |
|---|---|
| P0 | Paid EngMajor banks are in a public repo and its history (set aside by owner) |
| P1 | ProfEd and EngMajor lack wrong-answer explanations (in progress) |
| P1 | Correct answer is the single longest option in about half of questions |
| P1 | A few questions leak the answer, repeat with different answers, or repeat options |
| P2 | Leaderboard is computed on the device: rules slow fakes, only server scoring stops them |
| P2 | Deploy workflow does not run the adversarial or browser tests |
| P2 | tools/ppt-maker.html is a 2 MB single file |

Done in v1.0.96: account deletion, admin code no longer precached, source split in `source/`, unused code removed, kill switch rewritten.
