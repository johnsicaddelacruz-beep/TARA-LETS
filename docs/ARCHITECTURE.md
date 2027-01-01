# Architecture

```mermaid
flowchart LR
  U[Browser] --> P[GitHub Pages: index.html, src/, data/, tools/]
  U <--> SW[sw.js offline cache]
  U --> A[Firebase Auth]
  U --> F[(Firestore, guarded by firebase/firestore.rules)]
  F --> X[premium: paid EngMajor banks]
```

| Folder | Holds | Published |
|---|---|---|
| root | pages, service worker, web manifest, SEO files | yes |
| `src/` | app and admin JavaScript, styles | yes |
| `data/` | question banks and manifest | yes |
| `assets/`, `icons/`, `tools/` | images and in-app studios | yes |
| `scripts/` | build, checks, uploads | no |
| `firebase/` | security rules (publish by hand) | no |
| `docs/` | guides and audit | no |
