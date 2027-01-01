#!/usr/bin/env bash
# Puts the website files back to an earlier good commit. Rules, workflows and scripts are left alone.
# Usage: scripts/kill-switch.sh <commit> [--push]
set -euo pipefail
TARGET="${1:?Give the commit to go back to. See: git log --oneline}"
git rev-parse --verify "${TARGET}^{commit}" >/dev/null
git cat-file -e "${TARGET}:src/js/app.js" || { echo "That commit uses the old folder layout. Pick a newer one."; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "Commit or stash your changes first."; exit 1; }
paths=()
for p in index.html 404.html promo.html sw.js manifest.webmanifest src source data assets icons tools; do
  if git cat-file -e "${TARGET}:$p" 2>/dev/null; then paths+=("$p"); fi
done
git restore --source="$TARGET" --staged --worktree -- "${paths[@]}"
git commit -m "Roll back site files to ${TARGET}"
if [[ "${2:-}" == "--push" ]]; then git push origin HEAD; else echo "Check the site, then: git push"; fi
