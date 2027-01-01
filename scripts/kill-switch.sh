#!/usr/bin/env bash
set -euo pipefail

# Non-destructive kill switch: restores working tree to baseline 21d290a
# without rewriting git history. Pass --push to push the rollback commit.
TARGET="21d290ac83b4928d7f8e3d84fa961ff7aaffd2e9"

git rev-parse --verify "${TARGET}^{commit}" >/dev/null
git checkout "$TARGET" -- .
git add -A
git commit -m "Rollback to baseline ${TARGET:0:7} (kill switch)"

echo "Created rollback commit pointing to the exact tree of ${TARGET}."
if [[ "${1:-}" == "--push" ]]; then
  git push origin main
  echo "Pushed rollback commit to origin/main."
else
  echo "Run 'git push origin main' to publish this rollback live."
fi
