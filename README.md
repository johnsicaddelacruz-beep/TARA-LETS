# TARA-LETS!

A lightweight LET reviewer that runs entirely in the browser and is hosted free on GitHub Pages. **The whole app is one file: `index.html`.** Questions come from TSV files in `data/`.

Modes: **Fast Drills**, **Custom Sessions** (practice test), **Mock Exam** (150 items, timed), **Flashcards** (LOTS-only, with answer and keyword), question search, and **My Journey** (progress, analytics, mistakes bank, daily goal, and saved questions). Study sessions can be resumed on the same device; focus mode and keyboard shortcuts are available while studying. The app has English and Filipino, light (default) and dark mode, offline use and phone install.

## Run it on your computer

Open a terminal in this folder and run `python3 -m http.server 8000`, then open `http://localhost:8000`. (Opening `index.html` by double-click will not load the questions.)

## Deploy on GitHub Pages

1. Create a public repository and upload **everything in this folder**.
2. **Settings → Pages → Source → GitHub Actions**.
3. Push to `main`. The workflow rebuilds `data/manifest.json` and publishes at `https://<username>.github.io/<repository>/`.

Prefer **Deploy from a branch**? Choose that instead, and after changing questions run `node tools/build-manifest.mjs` and commit `data/manifest.json`.

## Add questions

Put one TSV per topic in `data/`, named `Category-Topic.tsv` (for example `GenEd-Rizal.tsv`, `ProfEd-Assessment.tsv`, `EngMajor-Final-Coaching.tsv`). Push, and the site updates. Start from `data/template.tsv`.

| Column | Required | Notes |
|---|---|---|
| `Item No.` | No | Any number. File order is what counts. |
| `Cognitive Level` | No | `LOTS` or `HOTS`. |
| `Question` | **Yes** | English or Filipino. |
| `Keyword` | No | Also accepted: `Clue`, `Formula`. |
| `Option A` to `Option D` | **Yes** | Exactly four choices. |
| `Correct Answer` | **Yes*** | `A`, `B`, `C` or `D`. |
| `Rationale: Option A` to `Rationale: Option D` | Recommended | Fill in only the column of the correct option. The app never shows explanations for wrong options. |
| `Subject` (or `Topic`) | No | Small tag shown on the question. |
| `Flashcard Front` | No | Optional front-of-card text. Defaults to `Question`. |
| `Flashcard Back` | No | Optional back-of-card text. Defaults to the correct option plus `Keyword`; flashcards do not show rationales. |

\*If empty, the single rationale starting with **Correct**, **Tama** or **Tumpak** is used. Save as UTF-8. Choices such as "All of the above" keep their order. Editing a question's wording resets its mistake and flashcard history.

## Where to change things (all in `index.html`)

Search the file for the section marker:

| I want to change… | Look for |
|---|---|
| Pass mark, mock time/items, drill size, mistakes-bank rule, categories, Firebase keys | `SECTION 1` |
| **Hero title and subtitle, the three home cards, nav names, any wording or Filipino translation** | `SECTION 2` (`hero_title`, `hero_sub`, `fast_drills`, `custom_sessions`, `mock_exam`, `card_desc`, `share`, `journey`) |
| Colors, fonts, button styles | the `<style>` block; start at `COLORS` |
| Header logo text ("TARA-LETS!") | `class="logo"` in the `<header>` |
| How answers are recorded, TSV columns accepted | `SECTION 3` |
| Home screen, Back/Skip/Flag bar, shuffle buttons, flashcards, My Journey, bottom nav | `SECTION 5` |
| Admin dashboard | `SECTION 6` |

Other files: `manifest.webmanifest` (installed-app name and colors), `sw.js` (offline), `icons/` (app icons, 192 and 512 px), `firestore.rules` (paste into Firebase), `tools/` and `.github/` (auto-build on GitHub).

## Publishing an update to phones

After editing `index.html`, raise `VERSION` in `sw.js` (for example `tara-1.0.1`) and push.

## Google sign-in and admin

Optional. Follow **FIREBASE_SETUP.md**. Without it, progress is saved on each student's device.
