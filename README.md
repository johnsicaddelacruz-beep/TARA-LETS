# TARA-LETS! by Sir JC
### Accessible, Offline-First Board Exam Review Platform for Future Licensed Professional Teachers (LET / LEPT)

**Live Web App:** https://tara-lets.online/ · **Facebook Page:** https://www.facebook.com/taraletsbysirjc · **Daily Drills Community:** https://www.facebook.com/groups/taraletsbysirjc

---

## Executive Summary (For Sponsors, Funders & Partners)

Every year, hundreds of thousands of aspiring Filipino educators prepare for the **Licensure Examination for Teachers (LET / LEPT)**. Traditional review centers often cost thousands of pesos and require reliable internet or physical attendance—creating a barrier for working students, provincial reviewees, and self-reviewees.

**TARA-LETS! by Sir JC** solves this with a **zero-bloat, offline-first Progressive Web App (PWA)** engineered for extreme speed, low data usage, and near-zero hosting overhead:

| Metric / Pillar | Platform Capability |
|---|---|
| **Question Bank Scale** | **20,000+ curated LET items** across General Education (GenEd), Professional Education (ProfEd), and English Majorship (22 topics · 10,000+ items) |
| **Access Model** | **100% Free & Unlimited** GenEd + ProfEd · **₱50 one-time** unlock for full English Majorship (no recurring subscriptions, no ads) |
| **Offline-First Reach** | Installable on any phone (PWA) with IndexedDB caching—reviewees can download banks and study without mobile data or Wi-Fi |
| **Infrastructure Efficiency** | Single-file static frontend (`index.html`) hosted on GitHub Pages + serverless Firebase Auth/Firestore—scales to tens of thousands of learners at minimal operating cost |
| **Educator & Content Studio** | Built-in Admin Analytics, ITSM Question Quality Ticketing, Live Class Presentation mode, PPT/Video Drill Generator, and Daily QOTD Social Poster Maker |
| **Compliance & Trust** | Philippine Data Privacy Act (**RA 10173**) notice, **RA 7394** refund clarity, zero third-party ad trackers, analytics opt-out, and explicit PRC non-affiliation |

---

## Why TARA-LETS! Matters (Value Proposition)

### 1. For LET Reviewees
- **4 Core Study Modes (Unlimited Tries):**
  - **Fast Drills:** Bite-sized 10–30 item recall sessions with optional timers and survival challenges.
  - **Practice Tests:** Custom scope by Category, Topic, Subtopic, and Cognitive Level (**LOTS / HOTS**) with full rationales after every item.
  - **150-Item Timed Mock Exam:** Realistic exam simulation with countdown timer, pause/flagging, item navigation grid, and full score breakdown.
  - **Interactive Flashcards:** Tap-to-flip cards with spaced-review grading (*Again, Hard, Got it*).
- **Adaptive Learning & My Journey Dashboard:**
  - **Smart Review:** Automatically builds targeted review sets from missed, due, and weak topics.
  - **Mistakes Bank:** Tracks wrong answers and only clears them after repeated mastery.
  - **Visual Analytics:** Score Trend chart, 5-week Study Calendar, Accuracy by Category, LOTS vs. HOTS comparison, Topic Breakdown, and Mock Exam History.
  - **Habit & Motivation:** Daily Goal & Exam Countdown, XP & Ranks, **Milestones & Badges**, Daily 5, and Bilingual support (**English & Filipino**).
- **Accessible & Distraction-Free:** Flat, zero-shadow Light Theme and navy Dark Theme, High Contrast & Easy-Read typography modes, keyboard shortcuts, and full offline functionality.

### 2. For Educators, Review Coaches & Admins
- **Admin Intelligence Dashboard:** Class-wide **Hardest Topics** and **Most Missed Questions** (with search & sliders), live-searchable **Students** directory, EngMajor access & revenue tracking, and **Inactive Student Nudges** (in-app login popups + 1-click Gmail check-ins).
- **ITSM Question Quality Management:** Students can report typos or answer-key issues directly from any question; admins triage tickets (`Open` / `In Progress` / `Resolved`, `P1/P2` priority) and **edit questions live in the database** without redeploying files.
- **Built-in Teaching & Marketing Studio:**
  - **PPT & Video Drills Maker (`tools/ppt-maker.html`):** Pulls directly from the live question bank to export branded `.pptx`, `.pdf`, PNG ZIPs, or timed drill videos.
  - **Live Class Presentation Mode:** Projector-ready full-screen presenter view with 5/5 hearts + 3-streak recovery (Fast Drills), highlighted Mock Exam timer card, interactive option cross-out, 3D click-to-flip flashcards, live formula scratchpad notepad, and Mark-as-Done tracking so drilled sets never repeat.
  - **QOTD Poster & FB Brand Kit:** One-click social media posters (Dark/Light), ready-to-post captions, no-repeat QOTD tracking, and official Facebook Logo/Cover generators.

### 3. For Sponsors, Funders & Institutional Partners
- **Proven Acquisition & Retention Loop:** Organic Facebook Page QOTD posts + Daily Drills FB Group + automated Messenger onboarding funnel feed learners directly into the web app.
- **Transparent, High-Margin Sustainability:** Static hosting eliminates server scaling bottlenecks; the micro-priced **₱50 one-time** Majorship unlock validates willingness to pay while keeping core education free for underserved students.
- **Partnership Opportunities:**
  - **Scholarship & Access Sponsorships:** Sponsor free Majorship unlocks for student organizations, state universities, or provincial cohorts.
  - **Subject-Matter Expansion:** Co-fund additional LET Majorships (Mathematics, Science, Filipino, Social Studies, Values, MAPEH, TLE, Early Childhood) using the existing `.tsv` content pipeline.
  - **Institutional / Review Center Licensing:** White-label Studio & Live Class Presentation tools for partner colleges of education.

---

## Privacy, Governance & Legal Compliance

- **Philippine Data Privacy Act (RA 10173):** Guest mode collects zero personal data; optional Google Sign-In stores only name, email, UID, and study progress. Users can export JSON backups, wipe local data, or opt out of cloud stats/leaderboard sync anytime.
- **Consumer Protection (RA 7394):** Clear refund policy for duplicate or unfulfilled ₱50 digital access requests.
- **Zero Ad Trackers:** No third-party ad networks, tracking pixels, or intrusive banners.
- **PRC Non-Affiliation:** TARA-LETS! by Sir JC is an independent educational review tool and is **not affiliated with, endorsed by, or officially connected to the Professional Regulation Commission (PRC)**.

---

## Repository Structure

```text
TARA-LETS/
├── index.html                  # Main single-file offline-first PWA application
├── sw.js                       # Service Worker (offline shell & question bank caching)
├── DESIGN.md                   # Design system tokens, typography & UI craft rules
├── manifest.webmanifest        # PWA install manifest
├── firebase/firestore.rules             # Firebase Firestore security rules
├── README.md                   # Platform overview, sponsorship brief & technical guide
├── FIREBASE_SETUP.md           # Optional Firebase Auth & Firestore setup guide
├── STUDENT-GUIDE.md            # Quick guide for LET reviewees
├── TSV-GUIDE.md                # Question bank formatting specification
├── tools/
│   ├── ppt-maker.html          # Admin Studio: PPTX, PDF, PNG & Video Drills generator
│   └── build-manifest.mjs      # Generates data/manifest.json from .tsv question banks
├── data/                       # Categorized .tsv question banks (GenEd, ProfEd, EngMajor)
├── icons/                      # App & social preview icons (192px, 512px, maskable)
├── assets/                     # Payment QR images for optional EngMajor unlock
└── .github/                    # GitHub Actions workflows for automated builds/deploy
```

---

## Technical Quick Start

### Run Locally
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000` in your browser. *(Opening `index.html` directly via `file://` will not fetch `.tsv` banks due to browser CORS rules.)*

### Deploy on GitHub Pages
1. Push the repository to GitHub (`main` branch).
2. Go to **Settings → Pages → Source → GitHub Actions** (or **Deploy from a branch** after running `node scripts/build-manifest.mjs`).
3. Whenever you update `index.html`, bump `VERSION` in `sw.js` (e.g., `tara-1.0.48`) so installed mobile PWAs automatically pull the latest release.

### Adding Question Banks (`.tsv`)
Place UTF-8 `.tsv` files inside `data/<Category>/<Topic>/` using `data/template.tsv` as a reference. Required columns: `Question`, `Option A`–`Option D`, `Correct Answer` (`A`–`D`), plus recommended `Cognitive Level` (`LOTS`/`HOTS`), `Keyword`, and `Rationale: Option A`–`D`. See [TSV-GUIDE.md](docs/TSV-GUIDE.md) for full specs and [FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md) for optional cloud sync & Admin setup.

---

## Contact & Sponsorship Inquiries

- **Founder & Educator:** Sir JC (John Clarence Dela Cruz)
- **Email:** `john.sicad.dela.cruz@gmail.com`
- **Web App:** https://tara-lets.online/
- **Facebook Page:** https://www.facebook.com/taraletsbysirjc
- **Community Group:** https://www.facebook.com/groups/taraletsbysirjc
