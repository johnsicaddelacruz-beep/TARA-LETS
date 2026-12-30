---
name: tara-lets-modes
description: Architecture reference and step-by-step scaffolding blueprint for all TARA-LETS! study modes across index.html, styles.css, app.js, admin.js, and sw.js. Use whenever modifying an existing study mode (Practice Test, Fast Drills, Mock Exam, LOTS Flashcards, Diagnostic, Study Groups, QOTD, Live Presentation) or creating a brand-new study mode in the TARA-LETS! repository.
---

# TARA-LETS! Modes Architecture & New-Mode Blueprint

Use this skill whenever you inspect, extend, restyle, or create a study mode in `johnsicaddelacruz-beep/TARA-LETS` (`https://tara-lets.online/`).

---

## 1. Core Architectural Invariants (Never Violate)

1. **Zero-dependency vanilla SPA/PWA**: Pure HTML (`index.html`), CSS (`styles.css`), JS (`app.js` + lazy-loaded `admin.js`), Service Worker (`sw.js`), 17- or 27-column question TSV banks (`data/`), and 7-column mnemonic TSV decks (`mnemonics/`). Never introduce React, Vite, Tailwind, npm runtime deps, or SSR backends.
2. **Light-mode student default, zero shadows in light theme**:
   - Light theme (`:root`): crisp `#F4F6FA` background, `#FFFFFF` cards, navy `#0F1B3D` primary accent, `--flat-shadow: none`, `--flat-shadow-raised: none`. Never add `box-shadow` in light mode.
   - Dark theme (`:root[data-theme="dark"]`): low-strain `#171D2B` background, `#1F2739` surface, muted gold `#E6C45C` primary accent.
3. **Access & data safety**:
   - Always gate English Majorship (`EngMajor`) with `canEngMajor()` and `isEngKey(key)` (and `sanitizeSetupCats()`).
   - Always preserve option shuffling via `makeItem(q, shufOpts)` (`ord` index array) and never hardcode `A/B/C/D` in rationales.
   - `Bank.applyFixes()` automatically runs `maskAnswerLeak()` on `q.q` and `q.cardFront`.
4. **Mobile-first & accessibility**:
   - Zero horizontal overflow at `320px`, `375px`, `428px`, and desktop.
   - Touch targets `>= 44×44px`, body text `>= 16px`, horizontal scroll strips use `.snap-x`, vertical chip pickers use `.snap-y`.
5. **Pre-deploy guardrail**: Every change MUST pass `node tools/verify-build.mjs` (validates JS syntax, CSS brace balance, `ICON`/`PR_SVG` keys, all `data-act`/`data-chg`/`data-submit` bindings, and TSV integrity).

---

## 2. Inventory of All Existing Modes

| Mode | Route Key | URL Slug | Setup View | Active View | Result View | State Keys |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Practice Test** | `practice` | `#/practice-test` | `VIEWS.practice` | `VIEWS.run` | `VIEWS.run` (`done:true`) | `S.setup.practice`, `S.run` |
| **Fast Drills** | `drills` | `#/fast-drills` | `VIEWS.drills` | `VIEWS.run` | `VIEWS.run` (`done:true`) | `S.setup.drills`, `S.run`, `Store.d.pb` |
| **Mock Exam (150)** | `mock` | `#/mock-exam` | `VIEWS.mock` | `VIEWS.exam` | `VIEWS.mresult` | `S.setup.mock`, `S.mock`, `S.mockRes` |
| **True or False** | `tf` | `#/true-or-false` | `VIEWS.tf` | `VIEWS.tfrun` | `VIEWS.tfrun` (`done:true`) | `S.setup.tf`, `S.tfRun`, `q.tf` (Col 25–27) |
| **Mnemonics** | `mnemonics` | `#/mnemonics` | `VIEWS.mnemonics` | `VIEWS.mnemrun` | *(canvas/print/FS)* | `S.setup.mnemonics`, `S.mnemRun`, `MnemBank` |
| **LOTS Flashcards** | `cards` | `#/flashcards` | `VIEWS.cards` | `VIEWS.cardrun` | `VIEWS.cardrun` (`i>=len`) | `S.setup.cards`, `S.cards`, `Store.d.fcMeta` |
| **Search Questions** | `search` | `#/search-questions` | `VIEWS.search` | inline | inline | `S.search` |
| **Saved & Notes** | `saved` | `#/saved-notes` | `VIEWS.saved` | `VIEWS.run` (`saved`) | `VIEWS.run` | `Store.d.saved`, `Store.d.notes` |
| **Diagnostic (15)** | *(home CTA)* | *(launches `run`)* | `VIEWS.home` banner | `VIEWS.run` (`diagnostic`) | `VIEWS.run` | `let_diag_done` |
| **Study Groups** | `challenge` | `#/study-groups` | `VIEWS.chat` (middle tab) | `VIEWS.run` (`challenge`) | `VIEWS.run` | `CHAL`, Firestore `groups` |
| **QOTD (Home)** | `home` | `#/home` | inline card | inline A–D + rationale | inline | `XT.qotd`, `XT.qotdPick` |
| **Live Presentation** | `admin` | `#/admin-studio` | `admin.js` Studio | `.pr-overlay` (`practice`/`drills`/`mock`/`tf`/`mnemonics`/`cards`) | `.pr-overlay` summary | `PR` (in `admin.js`) |

> **Rule of thumb:** If your new mode is a multiple-choice quiz with immediate rationales, timer, lives, or custom question selection, **reuse `beginRun(mode, qs, ...)` + `VIEWS.run`**. Only create a separate runner view (`VIEWS.<mode>run`) if the interaction mechanic is fundamentally different (like Mock Exam's deferred grading grid or Flashcards' 3D flip/swipe).

---

## 3. HTML Structure Reference (All Mode Layers)

### 3.1 App Shell (`index.html`)
All modes render into `#app` inside this fixed shell:
```html
<header class="top">...</header>         <!-- Sticky topbar + slide-out drawer -->
<div id="scrollProg"></div>              <!-- Scroll progress bar -->
<main id="app" class="wrap"></main>      <!-- All VIEWS[route]() render here -->
<footer class="site-foot">...</footer>
<nav id="nav" class="bottom"></nav>      <!-- Hidden when body.focus or body.study-focus -->
<dialog id="modalDialog" class="sheet"></dialog>
```

### 3.2 Home Mode Card (`VIEWS.home` in `app.js`)
```html
<div class="hcards">
  <a class="hcard" href="#/<route-slug>">
    <span class="hic">${ico("iconName", "lg")}</span>
    <div class="hbody">
      <b>Mode Title</b>
      <span>Concise 1-line benefit description.</span>
    </div>
  </a>
</div>
```

### 3.3 Mode Setup Screen (3-Page Step Wizard Pattern)
Every top-level study mode follows this exact DOM order:
```html
<!-- 1. Mode Switcher Strip + Global Search -->
${modeTabs("mymode")}

<!-- 2. Mode Header + 3-Step Process Strip (3 columns on mobile, descriptions hidden on mobile) -->
<section class="card mode-head">
  <h1>${t("mymode_t")}</h1>
  <p class="muted">${t("mymode_d")}</p>
  ${modeSteps([
    ["Step 1 Title", "Short description."],
    ["Step 2 Title", "Short description."],
    ["Step 3 Title", "Short description."],
  ])}
</section>

<!-- 3. Quick Start vs Customize Row (shown before S.modeStep.mymode is true) -->
<!-- Left: Customize (btn tonal), Right: Quick Start (btn primary) -->
${proceedBtn("mymode")}

<!-- 4. Progressive 3-Page Wizard (shown once Customize is tapped) -->
${opened ? `${flowSteps("mymode", pg, isRandom)}${wizBody}` : ""}
```

Inside `wizBody`:
- **Page 1 (`pg === 1`):** Category pills (`pills("mymode", true)`) + `.wiz-divider` + Random/Selected segmented control (`modeSeg("mymode")`) + `.wiz-nav` Next button.
- **Page 2 (`pg === 2`, Selected Topics only):** `topicStepCard("mymode")` (A–Z searchable `.sub-scroll.snap-y` chip picker + range slider) + `.wiz-nav` Back/Next.
- **Page 3 (`pg === 3`):** Optional `subtopicStepCard("mymode")` + settings card (`lvPills("mymode")`, `selectNum(...)`, `shuffleOptCheck("mymode")`) + `.wiz-nav` Back & Primary Start button (`data-act="start" data-mode="mymode"`).

### 3.4 Active Quiz Runner (`VIEWS.run`)
```html
<div class="topbar">
  <button class="link" data-act="quit">✕ Quit</button>
  <!-- Center slot: .life-hud (Survival) OR .ghost-pb (Drills PB) OR empty <span> -->
  <span class="tcount">1 / 20</span>
</div>
<div class="study-actions">
  <button class="btn sm" data-act="focus">Focus Mode</button>
  <button class="btn sm" data-act="saveq" data-id="...">Bookmark</button>
</div>
<div class="progressbar"><i style="width: 5%"></i></div>
<!-- Optional per-item timer: <div class="tline"><div class="tbar"><i id="tbar"></i></div><b id="tnum">30</b></div> -->

<section class="q-surface">
  ${qMeta(q)} <!-- .chips: Topic Group, Subtopic, LOTS/HOTS -->
  <h2 class="qtext">${esc(q.q)}</h2>
  <div class="opts">
    <button class="opt" data-act="pick" data-d="0">
      <b>A</b>
      <span>Option text</span>
      <!-- When graded: <span class="opt-mark">✓ or ✕</span> -->
    </button>
  </div>
</section>

<!-- Action row: Hint (pre-answer) + Sticky Next/Finish (post-answer) -->
<div class="run-action-row">...</div>
<!-- Confidence tagger (post-answer): .conf-row (Sure ✓ / Guessed ?) -->
<!-- Rationale feedback card (post-answer): #fb.fb.good|.bad -> .rat.bad + .rat.ok + .kw + note input -->
<!-- Bottom navigation: navbar({ back, skip, flag, noBack, flagged }) -->
<!-- Auto-injected by view() for run/exam/cardrun: <details class="study-tools"> (A-/A+, TTS, Cross-out) -->
```

### 3.5 Deferred Exam (`VIEWS.exam`) & Flashcards (`VIEWS.cardrun`)
- **Exam:** Sticky `.exam-bar` (`.clock` + answered count + Pause/Submit) → `.progressbar` → `.q-surface` with `.opt.sel` (toggleable, no immediate feedback) → `navbar()` → Next button → collapsible `.ngrid` (`.gn.a` answered, `.gn.f` flagged, `.gn.c` current) + `.grid-legend`.
- **Flashcards:** `.topbar` → `.progressbar` → `.flipcard` (`.face.front` + `.face.back` + `.swipe-badge.left/.right`) → Flip button or 3-button Leitner rating row (`.row.three`: `Again` / `Hard` / `Got it`) → `navbar()`.

### 3.6 Summary Screen Pattern
```html
<h1>Session Summary</h1>
<div class="scorebox pass"> <!-- or .fail -->
  <b>85%</b>
  <span>17 / 20</span>
</div>
<div class="stats3">
  <div><b>2m 10s</b><span>Time</span></div>
  <div><b>6.5s</b><span>Avg / item</span></div>
  <div><b>3</b><span>Missed</span></div>
</div>
<div class="row three">
  <button class="btn" data-act="retry">Retry Missed</button>
  <button class="btn primary" data-act="again">New Session</button>
  <a class="btn" href="#/home">Home</a>
</div>
```

---

## 4. CSS Design System & Mode Classes (`styles.css`)

### 4.1 Semantic Tokens (Always Use Variables, Never Hardcode Colors)
| Token | Light Mode (`:root`) | Dark Mode (`[data-theme="dark"]`) | Purpose |
| :--- | :--- | :--- | :--- |
| `--flat-bg` | `#F4F6FA` | `#171D2B` | Page canvas |
| `--flat-surface` | `#FFFFFF` | `#1F2739` | Cards, `.q-surface`, `.opt` |
| `--flat-surface-2` | `#F7F9FC` | `#252F44` | Elevated / nested panels |
| `--flat-soft` | `#EDF2FA` | `#2C3852` | Option letter badges, subtle pills |
| `--flat-border` | `#D7E0EE` | `rgba(176,194,224,0.16)` | Default 1px/1.5px borders |
| `--flat-text` | `#0F172A` | `#E6ECF5` | Primary copy |
| `--flat-muted` | `#52607A` | `#A1B0C9` | Secondary labels |
| `--flat-accent` | `#0F1B3D` (Navy) | `#E6C45C` (Gold) | Primary buttons, active pills, focus |
| `--flat-accent-ink` | `#FFFFFF` | `#171D2B` | Text on `--flat-accent` |
| `--ok` / `--okbg` | `#16A34A` / `#F0FDF4` | `#5AC983` / `rgba(90,201,131,0.13)` | Correct answer / Pass |
| `--bad` / `--badbg` | `#DC2626` / `#FEF2F2` | `#E87D84` / `rgba(232,125,132,0.14)` | Wrong answer / Fail / Lives |
| `--flat-shadow` | `none` | `0 3px 12px rgba(8,12,24,0.28)` | Never override to non-none in light mode |

### 4.2 Reusable Mode Classes
- **Layout & Cards:** `.card`, `.mode-head`, `.hcards`, `.hcard`, `.grid2`, `.row`, `.row-h`, `.row.three`, `.stats3`, `.stats4`, `.empty-state`, `.notice`
- **Controls & Buttons:** `.btn`, `.btn.primary`, `.btn.tonal`, `.btn.accent`, `.btn.sm`, `.btn.big`, `.btn.good`, `.btn.bad`, `.btn.on`, `.icbtn`, `.link`
- **Setup Wizard:** `.pills.modetabs.snap-x`, `.steps-strip.snap-x`, `.step-card`, `.quick-row`, `.quick-btn`, `.qb-main`, `.qb-sub`, `.flow-steps`, `.flow-step.cur/.done`, `.flow-line`, `.wiz-divider`, `.wiz-nav`, `.seg`, `.chips.pick.sub-scroll.snap-y`, `.slider-bar`
- **Runner:** `.topbar`, `.life-hud`, `.ghost-pb`, `.tcount`, `.study-actions`, `.progressbar`, `.tline`, `.tbar`, `.q-surface`, `.qtext` (`.sm`, `.big`), `.opts`, `.opt` (`.sel`, `.ok`, `.bad`, `.cut`), `.fb` (`.good`, `.bad`), `.rat` (`.ok`, `.bad`), `.kw`, `.conf-row`, `.navbar`, `.sticky-next`, `.study-tools`
- **Focus States:** `body.focus` (hides `.bottom` nav during Mock Exam), `body.study-focus` (hides `.bottom` nav and narrows `#app` to `680px` during study).

### 4.3 CSS Rules When Adding a New Mode
- Scope new classes with a short prefix (e.g., `.sprint-*` or `.audio-*`) at the bottom of `styles.css`.
- If you add a 5th tab to `.pills.modetabs`, update desktop `.pills.modetabs` from `repeat(4, minmax(0, 1fr))` to `repeat(auto-fit, minmax(120px, 1fr))` (mobile already uses horizontal flex `.snap-x`).
- Verify dark mode contrast (`:root[data-theme="dark"] .your-class`) and mobile responsiveness (`@media (max-width: 640px)`).

---

## 5. JavaScript Architecture Reference (`app.js`)

### 5.1 Question Object Schema (Normalized by `parseTSV`)
```js
{
  id: "GenEd-Math--Algebra.1a2b3c", // Stable deterministic ID
  f: "GenEd-Math--Algebra",         // Topic key (matches Bank.topics[].key)
  n: 12,                            // Row number in TSV
  q: "Question stem...",            // Answer leaks auto-masked
  o: ["Opt A", "Opt B", "Opt C", "Opt D"],
  r: ["Rat A", "Rat B", "Rat C", "Rat D"],
  a: 0,                             // Correct option index (0..3)
  lv: "LOTS",                       // "LOTS" | "HOTS" | ""
  kw: "Key concept",
  hint: "Optional clue",
  cardFront: "Statement front",
  cardBack: "Answer — rationale",
  sub: "Subtopic label",
  fixed: false                      // True if options contain "All of the above" etc.
}
```
Wrap each question with `makeItem(q, shufOpts)` → `{ q, ord: [2, 0, 3, 1] }` so display index `di` maps to original index `oi = it.ord[di]`.

### 5.2 Event Delegation System (No Inline `onclick` for Standard Actions)
Global listeners in `app.js` dispatch automatically:
- `data-act="fnName"` → calls `A.fnName(el, e)` on `click`
- `data-chg="fnName"` → calls `A.fnName(el, e)` on `change`
- `data-submit="fnName"` → calls `A.fnName(form, e)` on `submit`
- `data-inp="labelId" data-path="mode.field"` → updates numeric range label & `S.setup[mode][field]` on `input`
- `data-tpsearch="mode"` / `data-subsearch="mode"` → debounced (120ms) A–Z chip filter

### 5.3 Essential Shared Helpers
- **Loading banks:** `const pools = await gather(keys);` (handles EngMajor gate, IndexedDB cache, skeleton loader, error toast).
- **Recording progress:** `Store.record(q, ok, ms)`, `Store.recordModeStreak(mode, ok)`, `Store.logSession({ m, k, n, c, ms })`, `Store.save()`.
- **Audio & a11y:** `FX.beep(ok)`, `TTS.stop()`, `announce(msg)`, `toast(msg)`.
- **Navigation:** `go("routeKey")`, `rerender()` (preserves scroll Y), `view()` (re-renders `#app`), `route()` (full route transition + meta + scroll top).

---

## 6. Step-by-Step Playbook: Creating a New Mode

Follow these exact steps in order whenever adding a new mode (example: `sprint` — "Timed Sprint"):

### Step 1: Add I18N Strings (`app.js` → `I18N.en` & `I18N.fil`)
```js
sprint_t: "Timed Sprint",
sprint_d: "Answer as many LET items as possible before the clock runs out.",
```

### Step 2: Register Mode State (`app.js` → `S`)
```js
// Inside S.setup:
sprint: { cat: "*", mode: "random", topics: [], groups: [], subQuery: "", n: 30, lv: "ALL", shuffleOpts: true },
// Inside S.modeStep:
modeStep: { practice: false, drills: false, mock: false, cards: false, sprint: false },
// Inside S.wizPage:
S.wizPage = { practice: 1, drills: 1, mock: 1, cards: 1, sprint: 1 };
```

### Step 3: Register Route Slug, Meta & Chrome (`app.js`)
1. Add to `ROUTE_SLUG`: `sprint: "timed-sprint",`
2. Add to `ROUTE_META`: `sprint: ["Timed Sprint | TARA-LETS! by Sir JC", "Beat the clock with rapid LET review items."],`
3. Add `"sprint"` to `refreshChrome()` route list.
4. Add to `modeTabs()` array if it belongs in the top switcher: `["sprint", "sprint_t"]`.
5. Add a card in `VIEWS.home` inside `.hcards`: `${card("sprint", "bolt", "sprint_t", t("sprint_d"))}` (verify `"bolt"` exists in `ICONS`!).

### Step 4: Create the Setup View (`VIEWS.sprint`)
Reuse the standard 3-page wizard scaffold:
```js
VIEWS.sprint = () => {
  if (!Bank.topics.length) return "";
  const s = S.setup.sprint, rnd_ = (s.mode || "random") === "random", st = selectedStats("sprint");
  const opened = !!S.modeStep.sprint;
  const hasTopic = s.topics.length > 0 || (s.groups || []).length > 0;
  let pg = S.wizPage.sprint || 1;
  if (rnd_ && pg === 2) pg = 3;
  const nextFrom1 = rnd_ ? 3 : 2, backFrom3 = rnd_ ? 1 : 2;
  let wizBody = "";
  if (opened) {
    if (pg === 1) {
      wizBody = `<section class="card prog-fade"><h3 class="step-h">1: ${t("category")} &amp; Scope</h3>${pills("sprint", true)}<div class="wiz-divider"></div>${modeSeg("sprint")}</section>
        <div class="wiz-nav prog-fade"><button type="button" class="btn primary big" data-act="wizgo" data-mode="sprint" data-page="${nextFrom1}">${rnd_ ? "Next: Options" : "Next: Select Topics"} ${ico("arrowRight", "sm")}</button></div>`;
    } else if (pg === 2) {
      wizBody = `${topicStepCard("sprint")}
        <div class="wiz-nav prog-fade"><button type="button" class="btn" data-act="wizgo" data-mode="sprint" data-page="1">← Back</button><button type="button" class="btn primary" data-act="wizgo" data-mode="sprint" data-page="3"${hasTopic ? "" : " disabled"}>Next: Subtopics &amp; Start ${ico("arrowRight", "sm")}</button></div>`;
    } else {
      wizBody = `${rnd_ ? "" : subtopicStepCard("sprint")}
        <section class="card prog-fade"><h3 class="step-h">${rnd_ ? "2:" : "3:"} Settings</h3>${lvPills("sprint")}${shuffleOptCheck("sprint")}</section>
        <div class="wiz-nav prog-fade"><button type="button" class="btn" data-act="wizgo" data-mode="sprint" data-page="${backFrom3}">← Back</button><button type="button" class="btn primary big" data-act="start" data-mode="sprint"${st.ok ? "" : " disabled"}>${st.label}</button></div>`;
    }
  }
  return `${modeTabs("sprint")}
    <section class="card mode-head"><h1>${t("sprint_t")}</h1><p class="muted">${t("sprint_d")}</p>
      ${modeSteps([
        ["Pick Scope", "Choose category and random or selected topics."],
        ["Beat the Clock", "Answer rapidly to build exam-day speed."],
        ["Review", "Check rationales for every missed item."],
      ])}
    </section>
    ${proceedBtn("sprint")}
    ${opened ? `${flowSteps("sprint", pg, rnd_)}${wizBody}` : ""}`;
};
```
*(Also add `sprint` subtitle to `customSub` in `proceedBtn()`.)*

### Step 5: Wire Launch Logic in `A.start`
- **Option A (Reuse `VIEWS.run` — recommended):**
  Add `else if (mode === "sprint") startSprint();` in `A.start`, gather questions with `gather(keys)`, filter by `s.lv`, and call `beginRun("sprint", qs, timerSec, survivalBool, s.shuffleOpts !== false)`.
  Optionally customize the summary header/CTA in `VIEWS.run` (`r.mode === "sprint"`), and update `A.again` so "New Session" routes back to `"sprint"`.
- **Option B (Custom Runner View `VIEWS.sprintrun`):**
  1. Add `S.sprint = null;` and `VIEWS.sprintrun = () => { ... };`.
  2. Add `"sprintrun"` to the `study-tools` injection and `study-focus` toggle in `view()`.
  3. Add keyboard shortcuts in the `keydown` listener (`else if (r === "sprintrun" && S.sprint) ...`).
  4. Clear any custom timers inside `route()` when leaving `"sprintrun"`.

### Step 6: Add Scoped CSS (`styles.css`)
- Use `--flat-*` tokens only.
- Zero `box-shadow` in light mode.
- Add `:root[data-theme="dark"]` accent overrides if needed.
- Test mobile layout at `320px`, `375px`, and `428px` (zero horizontal overflow).

### Step 7: Bump Service Worker & Verify
1. Bump `const VERSION = 'tara-1.0.XX';` in `sw.js` so PWA users receive the new mode immediately.
2. Run the mandatory verification suite:
   ```bash
   node tools/verify-build.mjs
   ```
3. Confirm **ALL CHECKS PASSED** (JS syntax, balanced CSS braces, valid `ICON` keys, all `data-act`/`data-chg`/`data-submit` handlers bound, TSV audit clean).
