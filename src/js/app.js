      "use strict";

      /* SECTION 1: EASY SETTINGS */
      const CONFIG = {
        passingScore: 75,
        mock: { items: 150, minutes: 180 },
        drill: { min: 10, max: 30, default: 10 },
        randomTopics: 4,
        mistakeStreakToClear: 3,
        chatDailyLimit: 15,
        chatTtlMs: 24 * 60 * 60 * 1000,
        announceTtlMs: 180 * 24 * 60 * 60 * 1000,
        announcement: "",
        chatEnabled: true,
        groupsEnabled: true,
        ranksEnabled: true,
        daily5Enabled: true,
        reportsEnabled: true,
        engUnlockEnabled: true,
        categories: [
          { id: "GenEd", alias: ["General", "GenEd"], weight: 0.4, name: { en: "General Education", fil: "Pangkalahatang Edukasyon" } },
          { id: "ProfEd", alias: ["Prof", "ProfessionalEducation"], weight: 0.6, name: { en: "Professional Education", fil: "Propesyonal na Edukasyon" } },
          { id: "EngMajor", alias: ["English", "EnglishMajor", "EngMajorship"], weight: 1.0, name: { en: "English Majorship", fil: "Majorship sa Ingles" } },
        ],
        firebase: {
          apiKey: "AIzaSyD-Gh-r7jb1RC-goIiB16SpFNv_xnQxR1w",
          authDomain: "tara-lets-e6887.firebaseapp.com",
          projectId: "tara-lets-e6887",
          appId: "1:334021407997:web:3df7a0b3f7e85e1243fa94",
          sdkVersion: "10.12.2",
        },
        posthog: {
          key: "", // Paste your PostHog Project API Key (phc_...) from https://app.posthog.com to enable
          host: "https://us.i.posthog.com",
        },
      };
      const PH = {
        ready: false,
        init() {
          const cfg = CONFIG.posthog;
          if (this.ready || !cfg?.key || localStorage.getItem("let_optout_analytics") === "true") return;
          this.ready = true;
          const s = document.createElement("script");
          s.async = true;
          s.src = (cfg.host || "https://us.i.posthog.com").replace(/\/$/, "") + "/static/array.js";
          s.onload = () => {
            try { window.posthog?.init(cfg.key, { api_host: cfg.host || "https://us.i.posthog.com", capture_pageview: false, persistence: "localStorage" }); } catch (_) { console.warn(_); }
          };
          document.head.appendChild(s);
        },
        track(ev, props = {}) {
          if (!CONFIG.posthog?.key || localStorage.getItem("let_optout_analytics") === "true") return;
          try { window.posthog?.capture(ev, props); } catch (_) { console.warn(_); }
        },
      };

      /* SECTION 2: TEXT & TRANSLATIONS */
      const I18N = {
        en: {
          home: "Home", study: "Study", chat: "Communities", practice: "Practice", drills: "Drills", mock: "Mock", cards: "Cards", progress: "Progress",
          practice_t: "Practice Test", practice_d: "Answer questions and read the rationale right after each item.",
          drills_t: "Fast Drills", drills_d: "Quick {min}–{max} item sets. Random or selected subtopics.",
          mock_t: "Mock Exam", mock_d: "{n} items, timed, {p}% to pass.",
          cards_t: "Flashcards", cards_d: "Recall cards. Flip to see the answer and keyword.",
          tf_t: "True or False", tf_d: "Judge tricky LET statements fast with instant rationales and memory tips.",
          mnem_t: "Mnemonics", mnem_d: "Visual acronym cards, print grids, and full-screen review decks.",
          prog_t: "My Journey", category: "Category", topics: "Topics", select_all: "Select all", clear: "Clear",
          items: "Items", timer: "Timer per item", off: "Off", sec: "{n} sec", start: "Start",
          loading: "Loading…", loading_n: "Loading topics {a}/{b}…", pick_topic: "Pick at least one topic.",
          random_topics: "Random topics", selected_topics: "Selected topics",
          all_cats: "All categories", all_topics: "All topics", search_action: "Search", get_started: "Get Started",
          ready_t: "Exam readiness", ready_gap: "{n} points below the {p}% passing score",
          ready_ok: "At or above the {p}% passing score", ready_none: "Answer some questions to see where you stand.",
          ready_note: "Practice accuracy only, not a prediction of your result.",
          choose_mode: "Choose a Study Mode", choose_mode_sub: "Pick the format that fits your review schedule today.",
          q_of: "Question {i} of {n}", next: "Next", finish: "Finish", quit: "Quit",
          correct: "Correct!", incorrect: "Incorrect", times_up: "Time's up",
          your_answer: "Your answer", correct_answer: "Correct answer", keyword: "Keyword",
          hint: "Hint", show_hint: "Show hint", hide_hint: "Hide hint",
          hint_cut: "One wrong choice is crossed out.", no_rat: "No rationale provided.",
          passed: "Passed", failed: "Not yet", time: "Time", avg_item: "Avg / item",
          review_missed: "Review Missed Items", retry_missed: "Retry Missed", new_session: "New Session",
          back_home: "Back to Home", missed: "Missed",
          mock_rules: "No feedback until you submit. TOS-balanced sampling with pause, flagging, and review grid.",
          start_exam: "Start exam", pause: "Pause", resume: "Resume",
          submit: "Submit", flag: "Flag", flagged: "Flagged", unanswered: "Unanswered", answered: "Answered",
          confirm_submit: "You have {n} unanswered item(s). Submit now?", paused: "Exam paused",
          minutes: "{n} min", pass_mark: "Pass mark", all: "All", wrong: "Wrong", blank: "Blank", grid: "Item grid", by_topic_r: "Result by topic",
          pool_mis: "Mistakes bank", only_unknown: "Only cards I didn't know", shuffle: "Shuffle", cards_n: "Cards",
          flip_hint: "Tap the card to flip · Swipe left or right to grade", deck_done: "Deck finished", flip: "Flip",
          answers: "Answers", accuracy: "Accuracy", streak: "Streak", best: "Best", trend: "Score trend",
          by_cat: "Accuracy by category", by_topic: "Topic breakdown", weak: "Weak topics", drill_this: "Drill",
          mock_hist: "Mock exam history", mistakes_bank: "Mistakes bank",
          mis_desc: "A mistake leaves the bank after {n} correct answers in a row.",
          practice_mis: "Practice mistakes", none_yet: "Nothing here yet.", export_data: "Export backup",
          reset: "Reset progress", confirm_reset: "Erase all progress on this device?", avg_time: "Avg time",
          signin: "Sign in with Google", signout: "Sign out", sync_now: "Sync now", synced: "Synced",
          syncing: "Syncing…", sync_err: "Sync failed", offline: "Offline",
          guest_note: "Progress is saved on this device. Sign in to sync across devices.",
          cloud_off: "Cloud sync is not set up yet.", admin: "Admin", install: "Install app",
          bank: "{q} questions · {t} topics",
          only_have: "Only {n} questions are available for this selection.",
          now_offline: "You're offline. Saved topics still work.", load_offline: "You're offline. Open this topic once while online to save it for later.", load_fail: "Could not load the questions. Check your connection and try again.",
          account: "Account", close: "Close", share: "Share", journey: "My Journey",
          hero_title: 'From “<span class="y">LPT Cutie!</span>” to<br>Licensed Professional Teacher.',
          hero_sub: "Turn your worries into readiness with realistic, TOS-based LET questions modeled after the actual PRC exam.",
          fast_drills: "Fast Drills", custom_sessions: "Practice Test", mock_exam: "Mock Exam",
          card_desc: "LOTS recall flashcards with spaced repetition.",
          back: "Back", skip: "Skip", rev_flag: "Review Flagged Items",
          save_review: "Save", saved_review: "Saved", saved_questions: "Saved & Notes",
          remove_saved: "Remove", practice_saved: "Practice saved", daily_goal: "Daily goal",
          search_questions: "Search Questions", search_desc: "Search question text, answers, and keywords across topics.",
          search_query: "Search question text, answers, or keywords", search_hint: "Search questions or keywords…",
          search_no_results: "No matching questions found.", search_first: "Enter a keyword to search across topics.",
          focus_mode: "Focus mode", focus_exit: "Exit focus mode", hard: "Hard", again: "Again",
          got_it: "Got it", hard_count: "Hard cards", session_summary: "Session summary",
          share_text: "Review for the LET for free on TARA-LETS!", copied: "Copied!",
          live_questions: "{n} Active Questions · {t} Topics",
          report_q: "Report issue", survival_mode: "Survival mode (3 lives — ends on 0)",
        },
        fil: {
          home: "Home", study: "Aral", chat: "Chat", practice: "Praktis", drills: "Drills", mock: "Mock", cards: "Kard", progress: "Progreso",
          practice_t: "Practice Test", practice_d: "Sagutan ang mga tanong at basahin agad ang rationale pagkatapos ng bawat aytem.",
          drills_t: "Mabilisang Drills", drills_d: "Mabilis na set ng {min}–{max} aytem. Random o piling paksa.",
          mock_t: "Mock Exam", mock_d: "{n} aytem, may oras, {p}% para pumasa.",
          cards_t: "Flashcards", cards_d: "Mga LOTS card lang. I-flip para makita ang sagot at keyword.",
          tf_t: "Tama o Mali", tf_d: "Suriin nang mabilis ang mga pahayag na may rationale at memory tip.",
          mnem_t: "Mnemonics", mnem_d: "Mga visual acronym card, print grid, at full-screen review deck.",
          prog_t: "Aking Paglalakbay", category: "Kategorya", topics: "Mga paksa", select_all: "Piliin lahat", clear: "Alisin",
          items: "Bilang ng aytem", timer: "Timer bawat aytem", off: "Wala", sec: "{n} seg", start: "Simulan",
          loading: "Naglo-load…", loading_n: "Naglo-load ng paksa {a}/{b}…", pick_topic: "Pumili ng kahit isang paksa.",
          random_topics: "Random na subtopic", selected_topics: "Piling paksa",
          all_cats: "Lahat ng kategorya", all_topics: "Lahat ng paksa", search_action: "Maghanap", get_started: "Magsimula",
          ready_t: "Kahandaan sa exam", ready_gap: "{n} puntos pa bago ang {p}% na pasadong marka",
          ready_ok: "Abot o lampas na sa {p}% na pasadong marka", ready_none: "Sumagot muna ng mga tanong para makita ang lagay mo.",
          ready_note: "Batay lang sa practice, hindi hula ng resulta mo.",
          choose_mode: "Pumili ng Study Mode", choose_mode_sub: "Piliin ang format na akma sa review mo ngayong araw.",
          q_of: "Tanong {i} sa {n}", next: "Susunod", finish: "Tapusin", quit: "Umalis",
          correct: "Tama!", incorrect: "Mali", times_up: "Tapos na ang oras",
          your_answer: "Sagot mo", correct_answer: "Tamang sagot", keyword: "Keyword",
          hint: "Pahiwatig", show_hint: "Ipakita ang pahiwatig", hide_hint: "Itago ang pahiwatig",
          hint_cut: "May isang maling sagot na tinanggal.", no_rat: "Walang rationale.",
          passed: "Pasado", failed: "Hindi pa pasado", time: "Oras", avg_item: "Karaniwan / aytem",
          review_missed: "Suriin ang mga mali", retry_missed: "Ulitin ang mga mali", new_session: "Bagong session",
          back_home: "Bumalik sa home", missed: "Mali",
          mock_rules: "Walang feedback hanggang mag-submit. May pause, flag, at review grid.",
          start_exam: "Simulan ang exam", pause: "I-pause", resume: "Ituloy",
          submit: "Isumite", flag: "I-flag", flagged: "Naka-flag", unanswered: "Hindi pa nasasagot", answered: "Nasagot",
          confirm_submit: "May {n} aytem na hindi pa nasasagot. Isumite na ba?", paused: "Naka-pause ang exam",
          minutes: "{n} min", pass_mark: "Pasadong iskor", all: "Lahat", wrong: "Mali", blank: "Blangko", grid: "Talaan ng aytem", by_topic_r: "Resulta ayon sa paksa",
          pool_mis: "Mistakes bank", only_unknown: "Mga kard na hindi ko alam", shuffle: "I-shuffle", cards_n: "Bilang ng kard",
          flip_hint: "I-tap para i-flip · I-swipe pakaliwa o pakanan", deck_done: "Tapos na ang deck", flip: "I-flip",
          answers: "Sagot", accuracy: "Katumpakan", streak: "Streak", best: "Pinakamataas", trend: "Takbo ng iskor",
          by_cat: "Katumpakan ayon sa kategorya", by_topic: "Mga paksa", weak: "Mahihinang paksa", drill_this: "I-drill",
          mock_hist: "Kasaysayan ng mock exam", mistakes_bank: "Mistakes bank",
          mis_desc: "Aalis ang mali sa bank pagkatapos ng {n} magkakasunod na tamang sagot.",
          practice_mis: "Praktisin ang mga mali", none_yet: "Wala pa rito.", export_data: "I-export ang backup",
          reset: "I-reset ang progreso", confirm_reset: "Burahin ang lahat ng progreso sa device na ito?", avg_time: "Karaniwang oras",
          signin: "Mag-sign in gamit ang Google", signout: "Mag-sign out", sync_now: "I-sync ngayon", synced: "Na-sync",
          syncing: "Nagsi-sync…", sync_err: "Hindi na-sync", offline: "Offline",
          guest_note: "Naka-save ang progreso sa device na ito. Mag-sign in para magamit sa ibang device.",
          cloud_off: "Hindi pa naka-set up ang cloud sync.", admin: "Admin", install: "I-install ang app",
          bank: "{q} tanong · {t} paksa",
          only_have: "{n} tanong lang ang available sa napiling set.",
          now_offline: "Offline ka. Gumagana pa rin ang mga na-save na paksa.", load_offline: "Offline ka. Buksan ang paksang ito habang online para ma-save.", load_fail: "Hindi ma-load ang mga tanong. Suriin ang koneksyon at subukan ulit.",
          account: "Account", close: "Isara", share: "Ibahagi", journey: "Aking Paglalakbay",
          hero_title: 'Mula sa “<span class="y">LPT Cutie!</span>” hanggang<br>Licensed Professional Teacher.',
          hero_sub: "Gawing kahandaan ang iyong pag-aalala gamit ang makatotohanang, TOS-based na mga tanong sa LET na hango sa aktuwal na PRC exam.",
          fast_drills: "Mabilisang Drills", custom_sessions: "Practice Test", mock_exam: "Mock Exam",
          card_desc: "Mga LOTS flashcard na may spaced repetition.",
          back: "Bumalik", skip: "Laktawan", rev_flag: "Suriin ang mga Naka-flag",
          save_review: "I-save", saved_review: "Naka-save", saved_questions: "Naka-save at Tala",
          remove_saved: "Alisin", practice_saved: "Praktisin ang naka-save", daily_goal: "Layunin ngayong araw",
          search_questions: "Maghanap ng Tanong", search_desc: "Maghanap sa mga tanong, sagot, at keyword sa lahat ng paksa.",
          search_query: "Hanapin sa tanong, sagot, o keyword", search_hint: "Maghanap ng tanong o keyword…",
          search_no_results: "Walang katugmang tanong.", search_first: "Maglagay ng salita para maghanap sa mga paksa.",
          focus_mode: "Focus mode", focus_exit: "Umalis sa focus mode", hard: "Mahirap", again: "Ulitin",
          got_it: "Alam ko na", hard_count: "Mahirap na kard", session_summary: "Buod ng session",
          share_text: "Mag-review tayo para sa LET sa TARA-LETS!", copied: "Nakopya!",
          live_questions: "{n} Aktibong Tanong · {t} Paksa",
          report_q: "I-report", survival_mode: "Survival mode (3 buhay — tapos kapag 0)",
        },
      };

      /* SECTION 3: CORE (Clean SVG Icons, Helpers, IndexedDB Cache, Store, TSV Parser, Bank) */
      const ICON = {
        home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
        study: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
        chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
        drills: '<path d="M13 2L3 14h8l-1 8 10-12h-8z"/>',
        cards: '<path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5"/>',
        progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
        shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
        hourglass: '<path d="M6 2h12M6 22h12M7 2v5l5 5-5 5v5M17 2v5l-5 5 5 5v5"/>',
        gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
        lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
        check: '<polyline points="20 6 9 17 4 12"/>',
        x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
        flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
        bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
        bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
        heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
        trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
        flame: '<path d="M12 22c4 0 7-3 7-7 0-3.5-2.5-6-4-8-.5 2-2 3-3 3 1-3-1-6-3-8-1.5 3-4 6-4 11 0 5 3 9 7 9z"/>',
        clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
        volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>',
        mute: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
        cloud: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
        printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
        keyboard: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h8"/>',
        download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
        refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
        scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
        megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>',
        copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
        arrowDown: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
        arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
        arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
        alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
        sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>',
        target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
        contrast: '<circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20z"/>',
        type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
        upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
        share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
        sliders: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="11" cy="18" r="2"/>',
        stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
        shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
      };
      const ico = (n, cls = "") => `<svg class="ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ""}</svg>`;

      const $ = (s, r = document) => r.querySelector(s);
      const $$ = (s, r = document) => [...r.querySelectorAll(s)];
      const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
      const rnd = (n) => Math.floor(Math.random() * n);
      const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const pad = (n) => String(n).padStart(2, "0");
      const dayKey = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
      const dayNum = (k) => { const [y, m, d] = k.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
      const pct = (c, a) => (a ? Math.round((c / a) * 100) : 0);
      const fmtDur = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? h + ":" + pad(m) : m) + ":" + pad(s % 60); };
      const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
      const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { console.warn(_); } };
      const lsDel = (k) => { try { localStorage.removeItem(k); } catch (_) { console.warn(_); } };
      const dloadText = (name, text, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
      const announce = (msg) => { const el = $("#srLive"); if (el) { el.textContent = ""; setTimeout(() => { el.textContent = msg; }, 20); } };
      const highlight = (text, needle) => {
        const safe = esc(text);
        if (!needle) return safe;
        const re = new RegExp("(" + needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
        return safe.replace(re, "<mark>$1</mark>");
      };
      const safeHttpsUrl = (u, max = 300) => { const s = String(u || "").trim(); return s.length <= max && /^https:\/\/([a-z0-9-]+\.)*googleusercontent\.com\/[^\s]*$/i.test(s) ? s : ""; };
      const utf8Bytes = (s) => (typeof TextEncoder !== "undefined" ? new TextEncoder().encode(s).length : s.length * 2);

      let CFG = CONFIG;
      let lang = lsGet("let_lang", "en") === "fil" ? "fil" : "en";
      const t = (k, v) => { let s = (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; if (v) for (const x in v) s = s.split("{" + x + "}").join(v[x]); return s; };
      const setLang = (l) => { lang = l; lsSet("let_lang", l); document.documentElement.lang = l === "fil" ? "fil" : "en"; };
      const Cloud = { uid: null, queue() {}, flush() {} };

      /* Persistent IndexedDB cache for fast offline search & study */
      const IDB = {
        db: null,
        open() {
          if (this.db) return Promise.resolve(this.db);
          if (!("indexedDB" in window)) return Promise.resolve(null);
          return new Promise((res) => {
            try {
              const req = indexedDB.open("tara_lets_bank_v1", 1);
              req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("topics")) req.result.createObjectStore("topics"); };
              req.onsuccess = () => { this.db = req.result; this.db.onclose = () => { this.db = null; }; res(this.db); };
              req.onerror = () => res(null);
            } catch (err) { console.warn(err); res(null); }
          });
        },
        resetIfClosed(err) { if (err?.name === "InvalidStateError") this.db = null; },
        async get(key) {
          const db = await this.open(); if (!db) return null;
          return new Promise((res) => {
            try { const req = db.transaction("topics", "readonly").objectStore("topics").get(key); req.onsuccess = () => res(req.result || null); req.onerror = () => res(null); }
            catch (err) { this.resetIfClosed(err); console.warn(err); res(null); }
          });
        },
        async getMany(keys) {
          const db = await this.open(); if (!db || !keys.length) return {};
          return new Promise((res) => {
            const out = {};
            try {
              const tx = db.transaction("topics", "readonly"), st = tx.objectStore("topics");
              keys.forEach((k) => { const r = st.get(k); r.onsuccess = () => { if (r.result) out[k] = r.result; }; });
              tx.oncomplete = () => res(out);
              tx.onerror = () => res(out);
            } catch (err) { this.resetIfClosed(err); console.warn(err); res(out); }
          });
        },
        async set(key, val) {
          const db = await this.open(); if (!db) return;
          return new Promise((res) => {
            try { const tx = db.transaction("topics", "readwrite"); tx.objectStore("topics").put(val, key); tx.oncomplete = () => res(); tx.onerror = () => res(); }
            catch (err) { this.resetIfClosed(err); console.warn(err); res(); }
          });
        },
        async keys() {
          const db = await this.open(); if (!db) return [];
          return new Promise((res) => {
            try { const req = db.transaction("topics", "readonly").objectStore("topics").getAllKeys(); req.onsuccess = () => res(req.result || []); req.onerror = () => res([]); }
            catch (err) { this.resetIfClosed(err); console.warn(err); res([]); }
          });
        },
        async clear() {
          const db = await this.open(); if (!db) return;
          return new Promise((res) => {
            try { const tx = db.transaction("topics", "readwrite"); tx.objectStore("topics").clear(); tx.oncomplete = () => res(); tx.onerror = () => res(); }
            catch (err) { this.resetIfClosed(err); console.warn(err); res(); }
          });
        },
      };

      /* Topic files that were merged into the upgraded 27-column banks. */
      const MOVED_TOPICS = {
        "GenEd-Science and Technology--Cell-Biology-Biomolecules": "GenEd-Science and Technology--Biology-Health-and-Ecology",
        "GenEd-Science and Technology--Genetics-Evolution-Biotech": "GenEd-Science and Technology--Biology-Health-and-Ecology",
        "GenEd-Science and Technology--Human-Anatomy-Health-Disease": "GenEd-Science and Technology--Biology-Health-and-Ecology",
        "GenEd-Science and Technology--Ecology-Biodiversity-Conservation": "GenEd-Science and Technology--Biology-Health-and-Ecology",
        "GenEd-Science and Technology--Earth-Science-Geology-Hazards": "GenEd-Science and Technology--Earth-Space-and-Sustainability",
        "GenEd-Science and Technology--Meteorology-Climate-Change": "GenEd-Science and Technology--Earth-Space-and-Sustainability",
        "GenEd-Science and Technology--Astronomy-Space-Exploration": "GenEd-Science and Technology--Earth-Space-and-Sustainability",
        "GenEd-Science and Technology--STS-Sustainable-Development": "GenEd-Science and Technology--Earth-Space-and-Sustainability",
        "GenEd-Science and Technology--Nature-of-Science-Measurement": "GenEd-Science and Technology--Nature-of-Science-and-Chemistry",
        "GenEd-Science and Technology--Matter-Properties-Changes": "GenEd-Science and Technology--Nature-of-Science-and-Chemistry",
        "GenEd-Science and Technology--Atomic-Structure-Periodic-Table": "GenEd-Science and Technology--Nature-of-Science-and-Chemistry",
        "GenEd-Science and Technology--Chemical-Reactions-Solutions": "GenEd-Science and Technology--Nature-of-Science-and-Chemistry",
        "GenEd-Science and Technology--Force-Motion-Newtons-Laws": "GenEd-Science and Technology--Physics-Motion-Energy-and-Waves",
        "GenEd-Science and Technology--Energy-Work-Heat-Thermo": "GenEd-Science and Technology--Physics-Motion-Energy-and-Waves",
        "GenEd-Science and Technology--Waves-Light-Electricity": "GenEd-Science and Technology--Physics-Motion-Energy-and-Waves",
        "GenEd-Art Appreciation--Architecture-Principles-Heritage": "GenEd-Art Appreciation--Architecture-and-Performing-Arts",
        "GenEd-Art Appreciation--Music-Elements-Filipino-Traditions": "GenEd-Art Appreciation--Architecture-and-Performing-Arts",
        "GenEd-Art Appreciation--Dance-Theater-Film-Performing": "GenEd-Art Appreciation--Architecture-and-Performing-Arts",
      };
      /* Eight of those questions had a dash retyped, which changes their id. */
      const MOVED_IDS = {
        "GenEd-Art Appreciation--Dance-Theater-Film-Performing.1bsbe3n": "6x0xh0",
        "GenEd-Art Appreciation--Dance-Theater-Film-Performing.7hw0gk": "27o3xv",
        "GenEd-Art Appreciation--Dance-Theater-Film-Performing.1dlwzue": "1d6zcak",
        "GenEd-Art Appreciation--Music-Elements-Filipino-Traditions.xh7skt": "yo26kv",
        "GenEd-Art Appreciation--Music-Elements-Filipino-Traditions.fkuabg": "1xq1oy2",
        "GenEd-Art Appreciation--Music-Elements-Filipino-Traditions.hiay6": "bkzxh8",
        "GenEd-Art Appreciation--Music-Elements-Filipino-Traditions.11xpr4y": "3ij5f4",
        "GenEd-Art Appreciation--Music-Elements-Filipino-Traditions.4ze1ay": "a4yhyw",
      };
      /* A duplicate data folder ended in two spaces. Move progress saved under its keys to the clean keys. */
      function migrateKeys(d) {
        const join = { top: (x, y) => x.map((v, i) => v + (y[i] || 0)), wrong: (x, y) => x + y, mis: Math.min, saved: (x, y) => ((y?.t || 0) > (x?.t || 0) ? y : x) };
        for (const f of ["top", "wrong", "mis", "fc", "fcMeta", "notes", "saved"]) {
          const o = d?.[f];
          if (!o) continue;
          for (const k of Object.keys(o)) {
            const clean = k.replace(/\s+--/g, "--"), dot = clean.lastIndexOf("."), base = dot < 0 ? clean : clean.slice(0, dot);
            const tail = dot < 0 ? "" : "." + (MOVED_IDS[clean] || clean.slice(dot + 1));
            const nk = (MOVED_TOPICS[base] || base) + tail;
            if (nk === k) continue;
            o[nk] = nk in o ? (join[f] ? join[f](o[nk], o[k]) : o[nk]) : o[k];
            delete o[k];
          }
        }
        return d;
      }
      function mergeData(a, b, mode) {
        migrateKeys(a); migrateKeys(b);
        const comb = mode === "sum" ? (x, y) => x + y : Math.max;
        const r = Store.blank();
        for (let i = 0; i < 3; i++) r.tot[i] = comb(a.tot?.[i] || 0, b.tot?.[i] || 0);
        for (const k of new Set([...Object.keys(a.top || {}), ...Object.keys(b.top || {})])) {
          const x = (a.top || {})[k] || [0, 0, 0], y = (b.top || {})[k] || [0, 0, 0];
          r.top[k] = [0, 1, 2].map((i) => comb(x[i], y[i]));
        }
        for (const k of new Set([...Object.keys(a.days || {}), ...Object.keys(b.days || {})])) {
          const x = (a.days || {})[k] || [0, 0], y = (b.days || {})[k] || [0, 0];
          r.days[k] = [comb(x[0], y[0]), comb(x[1], y[1])];
        }
        for (const k of ["LOTS", "HOTS"]) {
          const x = (a.lv || {})[k] || [0, 0], y = (b.lv || {})[k] || [0, 0];
          if (x[0] || y[0]) r.lv[k] = [comb(x[0], y[0]), comb(x[1], y[1])];
        }
        for (const k of new Set([...Object.keys(a.wrong || {}), ...Object.keys(b.wrong || {})])) {
          r.wrong[k] = comb((a.wrong || {})[k] || 0, (b.wrong || {})[k] || 0);
        }
        const uni = (x, y) => { const m = new Map(); [...(x || []), ...(y || [])].forEach((s) => m.set(s.id, s)); return [...m.values()].sort((p, q) => p.t - q.t); };
        r.sess = uni(a.sess, b.sess).slice(-200);
        r.mock = uni(a.mock, b.mock).slice(-50);
        r.mis = { ...(a.mis || {}) };
        for (const k in b.mis || {}) r.mis[k] = k in r.mis ? Math.min(r.mis[k], b.mis[k]) : b.mis[k];
        r.fc = { ...(a.fc || {}), ...(b.fc || {}) };
        r.fcMeta = { ...(a.fcMeta || {}), ...(b.fcMeta || {}) };
        r.notes = { ...(a.notes || {}), ...(b.notes || {}) };
        for (const k of new Set([...Object.keys(a.saved || {}), ...Object.keys(b.saved || {})])) {
          const x = a.saved?.[k], y = b.saved?.[k];
          const xv = typeof x === "object" && x !== null ? x : { value: !!x, t: 0 };
          const yv = typeof y === "object" && y !== null ? y : { value: !!y, t: 0 };
          r.saved[k] = xv.t > yv.t ? xv : yv;
        }
        const msA = a.modeStreak || {}, msB = b.modeStreak || {};
        for (const k of new Set([...Object.keys(msA), ...Object.keys(msB)])) {
          const x = msA[k] || { cur: 0, best: 0 }, y = msB[k] || { cur: 0, best: 0 };
          r.modeStreak[k] = { cur: Math.max(x.cur || 0, y.cur || 0), best: Math.max(x.best || 0, y.best || 0) };
        }
        r.dailyGoal = b.dailyGoal || a.dailyGoal || 10;
        r.examDate = b.examDate || a.examDate || "";
        r.rev = Math.max(a.rev || 0, b.rev || 0);
        return r;
      }

      const Store = {
        d: null,
        key: (uid) => "let_progress_v1_" + (uid === undefined ? Cloud.uid || "guest" : uid || "guest"),
        blank: () => ({ v: 2, rev: 0, upd: 0, tot: [0, 0, 0], top: {}, lv: {}, wrong: {}, sess: [], days: {}, mis: {}, fc: {}, fcMeta: {}, saved: {}, notes: {}, modeStreak: {}, mock: [], dailyGoal: 10, examDate: "" }),
        peek(uid) { const d = lsGet(this.key(uid), null); return d && d.tot ? d : null; },
        clearKey(uid) { lsDel(this.key(uid)); },
        load() {
          const d = Object.assign(this.blank(), this.peek() || {});
          const legLv = lsGet("let_lv", null); if (legLv && !Object.keys(d.lv || {}).length) { d.lv = legLv; lsDel("let_lv"); }
          const legW = lsGet("let_wrong", null); if (legW && !Object.keys(d.wrong || {}).length) { d.wrong = legW; lsDel("let_wrong"); }
          const legG = lsGet("let_daily_goal", null); if (legG && d.dailyGoal === 10) { d.dailyGoal = Number(legG) || 10; lsDel("let_daily_goal"); }
          const legE = lsGet("let_examdate", ""); if (legE && !d.examDate) { d.examDate = legE; lsDel("let_examdate"); }
          this.d = migrateKeys(d);
          return d;
        },
        persist() { lsSet(this.key(), this.d); },
        save(immediate) {
          const d = this.d, cut = dayNum(dayKey()) - 200;
          for (const k of Object.keys(d.days)) if (dayNum(k) < cut) delete d.days[k];
          d.upd = Date.now();
          this.persist();
          Cloud.queue(immediate);
        },
        touch() { const k = dayKey(); if (!this.d.days[k]) this.d.days[k] = [0, 0]; },
        record(q, ok, ms) {
          const d = this.d;
          ms = Math.min(Math.max(ms || 0, 0), 300000);
          d.tot[0]++; d.tot[1] += ok ? 1 : 0; d.tot[2] += ms;
          const tp = d.top[q.f] || (d.top[q.f] = [0, 0, 0]);
          tp[0]++; tp[1] += ok ? 1 : 0; tp[2] += ms;
          const g = String(q.lv || "").toUpperCase();
          if (g) { d.lv = d.lv || {}; d.lv[g] = d.lv[g] || [0, 0]; d.lv[g][0]++; if (ok) d.lv[g][1]++; }
          this.touch();
          const dy = d.days[dayKey()]; dy[0]++; dy[1] += ok ? 1 : 0;
          if (ok) {
            if (q.id in d.mis) { d.mis[q.id]++; if (d.mis[q.id] >= CFG.mistakeStreakToClear) delete d.mis[q.id]; }
          } else {
            d.mis[q.id] = 0;
            d.wrong = d.wrong || {};
            d.wrong[q.id] = (d.wrong[q.id] || 0) + 1;
          }
          this.save(false);
        },
        recordModeStreak(mode, ok) {
          const d = this.d; d.modeStreak = d.modeStreak || {};
          const m = d.modeStreak[mode] || { cur: 0, best: 0 };
          m.cur = ok ? (m.cur || 0) + 1 : 0;
          m.best = Math.max(m.best || 0, m.cur);
          d.modeStreak[mode] = m;
          this.save(false);
        },
        logSession(s) {
          this.d.sess.push(Object.assign({ id: Date.now().toString(36) + rnd(1e6).toString(36), t: Date.now() }, s));
          this.d.sess = this.d.sess.slice(-200);
          this.save(true);
        },
        streak() {
          const nums = new Set(Object.keys(this.d.days).map(dayNum)), arr = [...nums].sort((a, b) => a - b);
          let best = 0, run = 0, prev = null;
          for (const n of arr) { run = prev !== null && n - prev === 1 ? run + 1 : 1; best = Math.max(best, run); prev = n; }
          const todayN = dayNum(dayKey());
          const weekKey = `${new Date().getFullYear()}-W${Math.floor(todayN / 7)}`;
          let cur = 0, n = todayN, frozen = false;
          if (!nums.has(n)) {
            if (nums.has(n - 1)) {
              n--;
            } else if (nums.has(n - 2) && (!this.d.freezeWeek || this.d.freezeWeek === weekKey)) {
              this.d.freezeWeek = weekKey;
              frozen = true;
              n -= 2;
            }
          }
          while (nums.has(n)) { cur++; n--; }
          const freezeLeft = this.d.freezeWeek === weekKey ? 0 : 1;
          return { cur, best: Math.max(best, cur), frozen, freezeLeft };
        },
      };

      function parseTsv(text) {
        text = text.replace(/^\uFEFF/, "");
        const rows = []; let row = [], cell = "", q = false;
        for (let i = 0; i < text.length; i++) {
          const c = text[i];
          if (q) {
            if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
            else cell += c;
          } else if (c === '"' && cell === "") q = true;
          else if (c === "\t") { row.push(cell); cell = ""; }
          else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
          else if (c !== "\r") cell += c;
        }
        if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
        return rows.filter((r) => r.some((x) => x.trim()));
      }
      const h32 = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
      const lvl = (r) => { const x = String(r || "").toLowerCase(); if (/\bhots\b|analy|evaluat|creat/.test(x)) return "HOTS"; if (/\blots\b|remember|understand|apply/.test(x)) return "LOTS"; return ""; };
      const FIXED = /\b(all of the above|none of the above|both [a-d]\b|[a-d] and [a-d]\b|lahat ng nabanggit|wala sa|pareho|parehong)/i;
      const LEAK_SKIP = /^(all of the above|none of the above|both [a-d](?: and [a-d])?|true|false|yes|no|all|none|both|neither|always|never|sometimes|a and b|b and c|a and c|lahat ng nabanggit|wala sa nabanggit|tama|mali)$/i;
      function maskAnswerLeak(stem, ansText) {
        const s = String(stem || "");
        const raw = String(ansText || "").trim();
        if (!s || !raw || raw.length < 4 || LEAK_SKIP.test(raw)) return s;
        const candidates = [raw];
        const core = raw.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
        if (core && core !== raw && core.length >= 5 && !LEAK_SKIP.test(core)) candidates.push(core);
        let out = s;
        for (const cand of candidates) {
          const escRe = cand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const re = new RegExp(`(?<![A-Za-z0-9])${escRe}(?![A-Za-z0-9])`, "gi");
          if (!re.test(out)) continue;
          const replaced = out.replace(re, "______")
            .replace(/\(\s*______\s*\)/g, "______")
            .replace(/______(\s+______)+/g, "______");
          const cleanLen = replaced.replace(/______/g, "").replace(/\s+/g, "").length;
          if (cleanLen >= Math.max(12, Math.floor(s.replace(/\s+/g, "").length * 0.35))) {
            out = replaced;
            break;
          }
        }
        return out;
      }

      function toQuestions(rows, f) {
        const out = { qs: [], errors: [], warnings: [] };
        if (!rows.length) { out.errors.push("Empty file"); return out; }
        const hs = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, " ").trim());
        const find = (...res) => { for (const re of res) { const i = hs.findIndex((h) => re.test(h)); if (i >= 0) return i; } return -1; };
        const L = ["a", "b", "c", "d"];
        const ix = {
          q: find(/^question/), kw: find(/^(keyword|formula)/), lv: find(/^(cognitive|level)/), sub: find(/^(subject|topic)$/),
          ans: find(/^correct answer$/, /^answer$/, /^correct$/), cardFront: find(/^flashcard\s*front\b/), hint: find(/^(hint|clue)/), cardBack: find(/^flashcard\s*back\b/),
          mnSub: find(/^sub$/), mnChapter: find(/^chapter$/), mnTitle: find(/^title$/), mn: find(/^mnemonic$/), mnExp: find(/^expansion$/), mnDesc: find(/^description$/), mnCue: find(/^cue$/),
          tfS: find(/^tf statement$/), tfA: find(/^tf answer$/), tfR: find(/^tf rationale$/),
          o: L.map((l) => find(new RegExp("^option\\s*" + l + "\\b"))),
          r: L.map((l) => find(new RegExp("^rationale.*\\b" + l + "\\b"))),
        };
        if (ix.q < 0) out.errors.push('Missing "Question" column');
        ix.o.forEach((v, i) => { if (v < 0) out.errors.push('Missing "Option ' + L[i].toUpperCase() + '" column'); });
        if (out.errors.length) return out;
        const seen = new Set();
        for (let n = 1; n < rows.length; n++) {
          const r = rows[n], g = (i) => (i >= 0 && r[i] != null ? String(r[i]).replace(/\\"/g, '"').trim() : "");
          const rawQ = g(ix.q), idQ = String(r[ix.q] ?? "").trim(), o = ix.o.map(g), ra = ix.r.map(g);
          if (!rawQ) { out.errors.push("Row " + n + ": missing question"); continue; }
          if (o.some((x) => !x)) { out.errors.push("Row " + n + ": missing option"); continue; }
          let a = /^[A-D]/i.test(g(ix.ans)) ? "ABCD".indexOf(g(ix.ans)[0].toUpperCase()) : -1;
          if (a < 0) { const hit = ra.map((x, i) => (/^\s*(correct|tama|tumpak)\b/i.test(x) ? i : -1)).filter((i) => i >= 0); if (hit.length === 1) a = hit[0]; }
          if (a < 0) { out.errors.push("Row " + n + ": missing or invalid correct answer"); continue; }
          if (!ra[a]) out.warnings.push("Row " + n + ": missing rationale for correct answer");
          const q = maskAnswerLeak(rawQ, o[a]);
          const kw = g(ix.kw), cardFront = maskAnswerLeak(g(ix.cardFront) || q, o[a]);
          const cardBack = g(ix.cardBack) || [o[a], (ra[a] || kw).replace(/^\s*correct\s*[.:!-]\s*/i, "")].filter(Boolean).join(" — ");
          let id = f + "." + h32(idQ.toLowerCase().replace(/\s+/g, " "));
          if (seen.has(id)) { out.warnings.push("Row " + n + ": duplicate question"); id += "_" + n; }
          seen.add(id);
          const mnemonic = g(ix.mn) ? { text: g(ix.mn), title: g(ix.mnTitle), expansion: g(ix.mnExp), description: g(ix.mnDesc), cue: g(ix.mnCue), sub: g(ix.mnSub), chapter: g(ix.mnChapter) } : null;
          const tfA = g(ix.tfA).toUpperCase();
          const tf = g(ix.tfS) && (tfA === "TRUE" || tfA === "FALSE") ? { s: g(ix.tfS), a: tfA === "TRUE", why: g(ix.tfR) } : null;
          out.qs.push({ id, f, n, q, kw, hint: g(ix.hint), cardFront, cardBack, lv: lvl(g(ix.lv)), sub: g(ix.sub), o, r: ra, a, fixed: o.some((x) => FIXED.test(x)), mnemonic, tf });
        }
        return out;
      }
      /* True or False item for a question: the authored one, else one built from the question and an option. */
      function getTfObj(q) {
        if (q.tf) return q.tf;
        const seed = parseInt(h32(q.id), 36), truth = q.fixed || seed % 2 === 0;
        const wrong = [0, 1, 2, 3].filter((i) => i !== q.a);
        const pick = truth ? q.a : wrong[(seed >>> 1) % wrong.length];
        return { s: `${q.q} Answer: ${q.o[pick]}`, a: truth, why: (q.r[q.a] || "").replace(/^\s*correct\s*[.:!-]\s*/i, "").trim() };
      }
      const makeItem = (q, shufOpts = true) => ({ q, ord: (!shufOpts || q.fixed) ? [0, 1, 2, 3] : shuffle([0, 1, 2, 3]) });

      const Bank = {
        topics: [], cache: {}, cachedKeys: new Set(), fixes: {}, version: "v1",
        applyFixes(qs) {
          if (!Array.isArray(qs)) return qs;
          const hasFixes = Object.keys(this.fixes).length > 0;
          qs.forEach((q) => {
            if (hasFixes && this.fixes[q.id]) Object.assign(q, this.fixes[q.id]);
            if (q && q.o && q.o[q.a] != null) {
              q.q = maskAnswerLeak(q.q, q.o[q.a]);
              if (q.cardFront) q.cardFront = maskAnswerLeak(q.cardFront, q.o[q.a]);
            }
          });
          return qs;
        },
        async fetchSafe(url, opts = {}, retries = 2, timeoutMs = 12000) {
          let lastErr;
          for (let attempt = 0; attempt <= retries; attempt++) {
            const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
            const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : 0;
            try {
              const res = await fetch(url, ctrl ? { ...opts, signal: ctrl.signal } : opts);
              if (res.ok || (res.status >= 400 && res.status < 500)) return res;
              lastErr = Error("HTTP " + res.status);
            } catch (e) { lastErr = e; }
            finally { if (timer) clearTimeout(timer); }
            if (attempt < retries) await new Promise((r) => setTimeout(r, Math.round(300 * Math.pow(2, attempt) + Math.random() * 180)));
          }
          throw lastErr || Error("Network request failed");
        },
        async init() {
          let files = [];
          const syl = this.fetchSafe("data/syllabus.json", {}, 1, 8000).then((r) => (r.ok ? r.json() : null)).catch((err) => (console.warn(err), null)), stored = IDB.keys();
          try {
            const r = await this.fetchSafe("data/manifest.json", { cache: "no-cache" }, 2, 10000);
            if (r.ok) { const j = await r.json(); files = j.files || []; this.version = j.version || String(files.length); }
          } catch (_) { console.warn(_); }
          const map = new Map();
          CFG.categories.forEach((c) => { map.set(c.id.toLowerCase(), c); (c.alias || []).forEach((a) => map.set(a.toLowerCase(), c)); });
          const clean = (x) => x.replace(/\s*-?\s*sheet\s*\d+$/i, "").replace(/[-_]+/g, " ").trim();
          const topicName = (x) => { const [a, ...b] = x.split("--"); return b.length ? { group: clean(a), label: clean(b.join(" ")) } : { group: "", label: clean(a) }; };
          this.topics = files.map((f) => {
            const [c0, ...names] = f.file.replace(/^.*\/data\//, "").replace(/\.tsv$/i, "").split("/");
            const keep = names.length > 1 && names.at(-1) === "General" ? names.slice(0, -1) : names;
            const key = names.length ? `${c0}-${keep.join("--")}` : c0;
            const i = key.indexOf("-"), pre = i > 0 ? key.slice(0, i) : key;
            let cat = map.get(pre.toLowerCase());
            if (!cat) { cat = { id: pre, weight: 0.5, name: { en: pre, fil: pre }, alias: [] }; CFG.categories.push(cat); map.set(pre.toLowerCase(), cat); }
            return { key, file: f.file, cat: cat.id, ...topicName(names.length > 1 ? names.join("--") : i > 0 ? key.slice(i + 1) : key), n: f.items || 0, mn: f.mn || 0, tf: f.tf || 0, h: f.h || "" };
          });
          const ci = (id) => CFG.categories.findIndex((c) => c.id === id);
          this.topics.sort((a, b) => ci(a.cat) - ci(b.cat) || a.group.localeCompare(b.group) || a.label.localeCompare(b.label, undefined, { numeric: true }));
          try { const o = await syl; const at = (k) => { const i = o.indexOf(k); return i < 0 ? 1e6 : i; }; this.topics.sort((a, b) => ci(a.cat) - ci(b.cat) || a.group.localeCompare(b.group) || at(a.key) - at(b.key)); } catch (_) { console.warn(_); }
          const idbKeys = await stored;
          this.cachedKeys = new Set(idbKeys);
        },
        cats() { return CFG.categories.filter((c) => c.id === "EngMajor" || this.topics.some((tp) => tp.cat === c.id)); },
        catName(id) { if (id === "*") return t("all_cats"); const c = CFG.categories.find((x) => x.id === id); return c ? c.name[lang] || c.name.en || c.id : id; },
        byCat(id) { return id === "*" ? this.topics : this.topics.filter((tp) => tp.cat === id); },
        topic(key) { return this.topics.find((tp) => tp.key === key); },
        label(key) { const tp = this.topic(key); return tp ? tp.label : key; },
        count(list) { return list.reduce((s, tp) => s + (tp.n || 0), 0); },
        isCached(key) { return !!(this.cache[key] || this.cachedKeys.has(key)); },
        activeTotal() { const unlocked = canEngMajor(); return this.topics.reduce((sum, tp) => (!unlocked && isEngKey(tp.key) ? sum : sum + (Array.isArray(this.cache[tp.key]) ? this.cache[tp.key].length : tp.n || 0)), 0); },
        syncHeroCounter() {
          const el = $("[data-live-q-count] span:last-child");
          if (!el) return;
          const unlocked = canEngMajor();
          el.textContent = t("live_questions", { n: this.activeTotal().toLocaleString(), t: this.topics.filter((tp) => unlocked || !isEngKey(tp.key)).length });
        },
        pending: {},
        ver(key) { return `${this.version}:${this.topic(key)?.h || ""}`; },
        load(key, forceNet) {
          if (this.cache[key] && !forceNet) return Promise.resolve(this.cache[key]);
          return this.pending[key] || (this.pending[key] = this.fetchTopic(key, forceNet).finally(() => { delete this.pending[key]; }));
        },
        async fetchTopic(key, forceNet) {
          const ver = this.ver(key);
          if (this.cache[key] && !forceNet) return this.cache[key];
          const tp = this.topic(key);
          if (!tp) throw Error("Unknown topic " + key);
          if (!forceNet) {
            const hit = await IDB.get(key);
            if (hit && hit.v === this.ver(key) && Array.isArray(hit.qs)) {
              this.applyFixes(hit.qs);
              this.cache[key] = hit.qs; tp.n = hit.qs.length; this.cachedKeys.add(key); this.syncHeroCounter();
              return hit.qs;
            }
          }
          let text = null;
          if (isEngKey(key) && Cloud.fb && canEngMajor()) { const s = await Cloud.fb.F.getDoc(Cloud.fb.F.doc(Cloud.fb.db, "premium", key)).catch((err) => (console.warn(err), null)); if (s?.exists()) text = s.data().text; }
          if (text === null) {
            const r = await this.fetchSafe("data/" + tp.file.split("/").map(encodeURIComponent).join("/") + (tp.h ? `?v=${tp.h}` : ""), {}, 2, 20000);
            if (!r.ok) throw Error("HTTP " + r.status + " " + tp.file);
            text = await r.text();
          }
          const res = toQuestions(parseTsv(text), key);
          this.applyFixes(res.qs);
          this.cache[key] = res.qs; tp.n = res.qs.length; this.cachedKeys.add(key);
          IDB.set(key, { v: ver, qs: res.qs });
          this.syncHeroCounter();
          return res.qs;
        },
        /* Batch-reads IndexedDB in a single transaction first for instant offline loading */
        async loadMany(keys, cb) {
          let done = 0; const out = {};
          const needIdb = keys.filter((k) => !this.cache[k]);
          keys.forEach((k) => { if (this.cache[k]) { out[k] = this.cache[k]; done++; } });
          if (needIdb.length) {
            const hits = await IDB.getMany(needIdb);
            for (const k of needIdb) {
              const hit = hits[k];
              if (hit && hit.v === this.ver(k) && Array.isArray(hit.qs)) {
                this.applyFixes(hit.qs);
                this.cache[k] = hit.qs; const tp = this.topic(k); if (tp) tp.n = hit.qs.length;
                out[k] = hit.qs; done++;
              }
            }
            cb && cb(done, keys.length);
          }
          const needNet = keys.filter((k) => !out[k]);
          if (needNet.length) {
            const q = needNet.slice();
            const worker = async () => { while (q.length) { const k = q.shift(); out[k] = await this.load(k, true); cb && cb(++done, keys.length); } };
            await Promise.all(Array.from({ length: Math.min(8, needNet.length) }, worker));
          }
          return out;
        },
        async byIds(ids) {
          const keys = [...new Set(ids.map((i) => i.slice(0, i.lastIndexOf("."))))].filter((k) => this.topic(k));
          await this.loadMany(keys);
          const m = new Map();
          keys.forEach((k) => (this.cache[k] || []).forEach((q) => m.set(q.id, q)));
          return ids.map((i) => m.get(i)).filter(Boolean);
        },
      };

      /* SECTION 4: CLOUD (Optional Firebase Auth + Firestore Sync) */
      Object.assign(Cloud, {
        user: null, admin: false, engMajorUnlocked: false, accessReq: null, status: "idle", fb: null, seenRev: 0, last: 0, _t: null, _busy: false, _dirtyGen: 0,
        enabled() { const f = CFG.firebase; return !!(f && f.apiKey && f.projectId && f.appId); },
        setStatus(s) { this.status = s; const b = $("#btnAcct"); if (b) b.dataset.s = s; },
        _initP: null,
        init() {
          if (this.fb) return Promise.resolve(this.fb);
          if (!this.enabled() || !navigator.onLine) { if (!navigator.onLine) this.setStatus("off"); return Promise.resolve(null); }
          return this._initP || (this._initP = this.boot().finally(() => { this._initP = null; }));
        },
        async boot() {
          const ver = CFG.firebase.sdkVersion || "10.12.2", base = "https://www.gstatic.com/firebasejs/" + ver + "/";
          try {
            const [A_, Au, F] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
            const { sdkVersion, ...opts } = CFG.firebase; void sdkVersion;
            const app = A_.initializeApp(opts);
            this.fb = { Au, F, auth: Au.getAuth(app), db: F.getFirestore(app) };
            Au.onAuthStateChanged(this.fb.auth, (u) => this.onUser(u));
            return this.fb;
          } catch (err) { console.warn(err); this.setStatus(navigator.onLine ? "err" : "off"); return null; }
        },
        autoInit() { if (navigator.onLine && this.enabled() && lsGet("let_signed", false)) this.init(); },
        async signIn() {
          const fb = await this.init();
          if (!fb) return toast(t("cloud_off"));
          const prov = new fb.Au.GoogleAuthProvider();
          try { await fb.Au.signInWithPopup(fb.auth, prov); }
          catch (e) {
            if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") await fb.Au.signInWithRedirect(fb.auth, prov);
            else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") toast(e.code || e.message);
          }
        },
        authErr(e) {
          const c = e?.code || "";
          if (c === "auth/invalid-credential" || c === "auth/wrong-password" || c === "auth/user-not-found") return "Incorrect email or password.";
          if (c === "auth/email-already-in-use") return "That email is already registered. Try signing in instead.";
          if (c === "auth/weak-password") return "Password must be at least 6 characters.";
          if (c === "auth/invalid-email") return "Please enter a valid email address.";
          if (c === "auth/too-many-requests") return "Too many attempts. Please wait a minute and try again.";
          return e?.message || "Authentication failed. Please try again.";
        },
        async signInEmail(email, pass) {
          const fb = await this.init();
          if (!fb) throw new Error(t("cloud_off"));
          await fb.Au.signInWithEmailAndPassword(fb.auth, email.trim(), pass);
        },
        async signUpEmail(name, email, pass) {
          const fb = await this.init();
          if (!fb) throw new Error(t("cloud_off"));
          const cred = await fb.Au.createUserWithEmailAndPassword(fb.auth, email.trim(), pass);
          const cleanName = (name || "").trim().slice(0, 50);
          if (cleanName && cred?.user && typeof fb.Au.updateProfile === "function") {
            await fb.Au.updateProfile(cred.user, { displayName: cleanName }).catch(console.warn);
            if (this.user) this.user.name = cleanName;
          }
          if (cred?.user && typeof fb.Au.sendEmailVerification === "function") {
            await fb.Au.sendEmailVerification(cred.user).catch(console.warn);
          }
        },
        verifiedEmail() { return this.user?.emailVerified ? String(this.user.email || "").slice(0, 120) : ""; },
        async resetPassword(email) {
          const fb = await this.init();
          if (!fb) throw new Error(t("cloud_off"));
          await fb.Au.sendPasswordResetEmail(fb.auth, email.trim());
        },
        async signOut(skipPush = false) { if (!skipPush) await this.push(true).catch(console.warn); if (this.fb) await this.fb.Au.signOut(this.fb.auth); lsSet("let_signed", false); },
        async refreshAccess() {
          if (!this.uid || !this.fb) { this.engMajorUnlocked = false; this.accessReq = null; return false; }
          try {
            const { F, db } = this.fb;
            const [accSnap, reqSnap, blkSnap] = await Promise.all([
              F.getDoc(F.doc(db, "userAccess", this.uid)).catch((err) => (console.warn(err), null)),
              F.getDoc(F.doc(db, "accessRequests", this.uid)).catch((err) => (console.warn(err), null)),
              F.getDoc(F.doc(db, "blocked", this.uid)).catch((err) => (console.warn(err), null)),
            ]);
            if (!this.admin && blkSnap && blkSnap.exists()) {
              const reason = blkSnap.data()?.reason || "Your account has been suspended by the administrator.";
              await this.signOut(true).catch(console.warn);
              this.uid = null;
              modal("Account Blocked", `<p class="muted">${esc(reason)}</p><button type="button" class="btn primary" data-act="mclose">Close</button>`);
              return false;
            }
            this.accessCheckFailed = !accSnap || !reqSnap;
            if (this.accessCheckFailed) return this.engMajorUnlocked; // keep the last known state
            const accData = accSnap && accSnap.exists() ? accSnap.data() : null;
            const reqData = reqSnap && reqSnap.exists() ? reqSnap.data() : null;
            // An explicit userAccess value wins, so an admin revoke is respected.
            this.engMajorUnlocked = typeof accData?.engMajorUnlocked === "boolean" ? accData.engMajorUnlocked : reqData?.status === "approved";
            this.accessReq = reqData;
            if (accData?.nudge?.id && accData.nudge.id !== lsGet("let_nudge_seen", "")) {
              const nd = accData.nudge;
              lsSet("let_nudge_seen", nd.id);
              setTimeout(() => {
                if (!dlgEl()?.open) modal("Message from Sir JC 💛", `<p style="font-size:14.5px;line-height:1.55;white-space:pre-wrap">${esc(nd.msg || "We miss you! Jump back in with a quick 10-item drill today.")}</p><div class="row mt12"><a class="btn primary" href="#/fast-drills" data-act="mclose">Start Fast Drills</a><button type="button" class="btn" data-act="mclose">Close</button></div>`);
              }, 900);
            }
          } catch (err) { console.warn(err); this.accessCheckFailed = true; }
          return this.engMajorUnlocked;
        },
        async onUser(u) {
          if (!u) { this.uid = null; this.user = null; this.admin = false; this.engMajorUnlocked = false; this.accessReq = null; this.seenRev = 0; Store.load(); this.setStatus("idle"); return refreshChrome(); }
          const createdAt = u.metadata?.creationTime ? Date.parse(u.metadata.creationTime) : (lsGet("let_created_" + u.uid, 0) || Date.now());
          lsSet("let_created_" + u.uid, createdAt);
          this.uid = u.uid; this.user = { name: u.displayName || (u.email || "").split("@")[0] || "Reviewer", email: u.email || "", emailVerified: !!u.emailVerified, photo: u.photoURL || "", createdAt, lastLogin: Date.now() };
          lsSet("let_signed", true);
          if (dlgEl()?.open && $("#authForm")) closeModal();
          const guest = Store.peek("guest"); Store.load(); this.setStatus("syncing"); refreshChrome();
          this.hydrateFailed = false;
          try {
            await this.checkAdmin();
            await this.refreshAccess();
            if (!this.uid) return;
            await this.pull(guest);
            await this.pullConfig();
            this.setStatus("ok");
          }
          catch (err) { console.warn(err); this.hydrateFailed = true; this.setStatus(navigator.onLine ? "err" : "off"); }
          refreshChrome();
          if (typeof maybeShowSignedInPopups === "function") setTimeout(() => maybeShowSignedInPopups(), 250);
        },
        async pull(guest) {
          const { F, db } = this.fb, snap = await F.getDoc(F.doc(db, "users", this.uid));
          let d = Store.d;
          const isNew = !snap.exists();
          if (!isNew) { const x = snap.data(); this.seenRev = x.rev || 0; try { d = mergeData(d, JSON.parse(x.blob), "max"); } catch (_) { console.warn(_); } }
          if (guest && guest.tot && guest.tot[0] + Object.keys(guest.mis || {}).length + Object.keys(guest.fc || {}).length > 0) { d = mergeData(d, guest, "sum"); Store.clearKey("guest"); }
          Store.d = d; Store.persist();
          if (isNew || !lsGet("let_stats_pushed_" + this.uid, false)) {
            await this.push(true).catch(console.warn);
          } else {
            this.queue(true);
          }
        },
        async checkAdmin() { try { this.admin = (await this.fb.F.getDoc(this.fb.F.doc(this.fb.db, "admins", this.uid))).exists(); } catch (err) { console.warn(err); this.admin = false; } },
        async pullConfig() {
          try {
            const p = await this.fb.F.getDoc(this.fb.F.doc(this.fb.db, "config", "premium"));
            for (const [key, m] of Object.entries(p.exists() ? p.data().files || {} : {})) {
              let tp = Bank.topic(key);
              if (!tp) Bank.topics.push((tp = { key, file: m.file, cat: "EngMajor", group: "English Majorship", label: key.split("--").pop().replace(/-/g, " ") }));
              tp.n = m.items; delete Bank.cache[key];
              if (m.at !== lsGet("let_p_" + key, 0)) { await IDB.set(key, null); lsSet("let_p_" + key, m.at); }
            }
          } catch (_) { console.warn(_); }
          let fixes = {};
          try {
            const fx = await this.fb.F.getDoc(this.fb.F.doc(this.fb.db, "config", "questionFixes"));
            if (fx.exists() && fx.data().items) fixes = Object.assign({}, fx.data().items);
          } catch (_) { console.warn(_); }
          if (canEngMajor()) {
            try {
              const pfx = await this.fb.F.getDoc(this.fb.F.doc(this.fb.db, "premium", "questionFixes"));
              if (pfx.exists() && pfx.data().items) Object.assign(fixes, pfx.data().items);
            } catch (_) { console.warn(_); }
          }
          if (Object.keys(fixes).length) {
            Bank.fixes = fixes;
            Object.values(Bank.cache).forEach((qs) => Bank.applyFixes(qs));
          }
          try {
            const s = await this.fb.F.getDoc(this.fb.F.doc(this.fb.db, "config", "app"));
            if (s.exists()) {
              const c = s.data();
              if (c.passingScore) CFG.passingScore = Number(c.passingScore);
              if (c.mock) CFG.mock = Object.assign({}, CFG.mock, c.mock);
              if (typeof c.announcement === "string") CFG.announcement = c.announcement;
              for (const k of ["chatEnabled", "groupsEnabled", "ranksEnabled", "daily5Enabled", "reportsEnabled", "engUnlockEnabled"]) {
                if (typeof c[k] === "boolean") CFG[k] = c[k];
              }
            }
          } catch (_) { console.warn(_); }
        },
        queue(now) { if (!this.uid || !this.fb) return; clearTimeout(this._t); this._dirtyGen++; this._t = setTimeout(() => this.push(), now ? 1500 : 120000); this._pending = true; },
        flush() { if (this._pending && this.uid && this.fb && navigator.onLine) this.push(); },
        statsDoc(d) {
          const sk = Store.streak(), mocks = Array.isArray(d.mock) ? d.mock : [], best = mocks.reduce((m, x) => Math.max(m, pct(x.c, x.n)), 0), top = {};
          const intClamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number.isFinite(Number(v)) ? Number(v) : 0)));
          const a = intClamp(d.tot?.[0], 0, 500000), c = intClamp(d.tot?.[1], 0, a), ms = intClamp(d.tot?.[2], 0, 1000000000000);
          const mockN = intClamp(mocks.length, 0, 5000), mockPass = intClamp(mocks.filter((x) => x.p).length, 0, mockN), mockBest = intClamp(best, 0, 100);
          const xp = intClamp(xpInfo(d).xp, 0, 10000000), streak = intClamp(sk.cur, 0, 3650), bestSk = intClamp(sk.best, 0, 3650);
          const now = Date.now();
          for (const [k, v] of Object.entries(d.top || {}).slice(0, 1000)) if (Array.isArray(v)) top[k] = [intClamp(v[0], 0, 500000), intClamp(v[1], 0, 500000)];
          const miss = Object.fromEntries(Object.entries(d.wrong || {}).sort((x, y) => (Number(y[1]) || 0) - (Number(x[1]) || 0)).slice(0, 20).map(([k, v]) => [k, intClamp(v, 0, 500000)]));
          return { mocks: mocks.slice(-10).map((m) => ({ t: intClamp(m.t, 0, now + 60000), c: intClamp(m.c, 0, 5000), n: intClamp(m.n, 0, 5000), p: !!m.p })), miss, name: String(this.user?.name || "").slice(0, 100), email: this.verifiedEmail(), createdAt: intClamp(this.user?.createdAt || lsGet("let_created_" + this.uid, 0) || now, 0, now + 60000), lastLogin: intClamp(this.user?.lastLogin || now, 0, now + 60000), last: now, referredBy: String(lsGet("tara_ref", "") || "").slice(0, 60), a, c, ms, xp, streak, best: bestSk, mockN, mockBest, mockPass, top };
        },
        _errCount: 0,
        logError(msg) {
          if (/ResizeObserver|^Script error\.?$|(chrome|moz|safari-web)-extension:|Extension context invalidated/i.test(String(msg || ""))) return;
          if (this._errCount >= 3 || !this.uid || !this.fb) return;
          this._errCount++;
          const text = String(msg || "Unknown error").slice(0, 300);
          this.fb.F.setDoc(this.fb.F.doc(this.fb.db, "errors", `${this.uid}_${Math.floor(Math.random() * 20)}`), {
            uid: this.uid,
            name: (this.user?.name || "").slice(0, 40),
            email: this.verifiedEmail(),
            msg: text,
            route: (location.hash || "#/home").slice(0, 80),
            at: Date.now(),
          }).catch(console.warn);
        },
        async push(force) {
          if (!this.uid || !this.fb || (!this._pending && !force)) return;
          if (this._busy) { this._pending = true; this._dirtyGen++; return; }
          clearTimeout(this._t); this._busy = true; const gen = this._dirtyGen; this.setStatus("syncing");
          try {
            const { F, db } = this.fb, ref = F.doc(db, "users", this.uid), snap = await F.getDoc(ref);
            let d = Store.d, rrev = 0;
            if (snap.exists()) { const x = snap.data(); rrev = x.rev || 0; if (rrev > this.seenRev) { try { d = mergeData(d, JSON.parse(x.blob), "max"); } catch (_) { console.warn(_); } } }
            d.rev = rrev + 1; let blob = JSON.stringify(d);
            if (utf8Bytes(blob) > 950000) { d.sess = d.sess.slice(-40); d.mock = d.mock.slice(-20); blob = JSON.stringify(d); }
            if (utf8Bytes(blob) > 950000) { d.sess = d.sess.slice(-15); const nKeys = Object.keys(d.notes || {}); if (nKeys.length > 100) d.notes = Object.fromEntries(nKeys.slice(-100).map((k) => [k, d.notes[k]])); blob = JSON.stringify(d); }
            await F.setDoc(ref, { blob, rev: d.rev, upd: Date.now() });
            if (!lsGet("let_optout_analytics", false)) {
              const sd = this.statsDoc(d);
              await F.setDoc(F.doc(db, "stats", this.uid), sd);
              lsSet("let_stats_pushed_" + this.uid, true);
              const accN = pct(sd.c, sd.a), mocksN = sd.mockPass || 0;
              await F.setDoc(F.doc(db, "leaderboard", this.uid), {
                name: (sd.name || "Reviewer").split(" ")[0].slice(0, 40),
                photo: safeHttpsUrl(this.user?.photo, 300),
                xp: sd.xp, a: sd.a, c: sd.c, streak: sd.streak, acc: accN, mocks: mocksN,
                power: calcPower({ a: sd.a, c: sd.c, streak: sd.streak, mocks: mocksN }),
                at: F.serverTimestamp(),
              }).catch(console.warn);
            }
            Store.d = d; Store.persist(); this.seenRev = d.rev; this.last = Date.now();
            if (this._dirtyGen === gen) this._pending = false;
            this.setStatus("ok");
          } catch (err) { console.warn(err); this.setStatus(navigator.onLine ? "err" : "off"); }
          finally { this._busy = false; if (this._dirtyGen !== gen || this._pending) this.queue(true); }
        },
      });
      function calcPower(r) {
        const a = Number(r?.a) || 0, c = Number(r?.c) || 0, sk = Number(r?.streak) || 0, mk = Number(r?.mocks) || 0;
        return Math.round(c * (a ? c / a : 0) + sk * 15 + mk * 120);
      }
      const BADGES_CACHE = { map: {}, at: 0, loading: null };
      async function loadAdminBadges(force = false) {
        if (!Cloud.uid) return BADGES_CACHE.map;
        if (!force && BADGES_CACHE.at && Date.now() - BADGES_CACHE.at < 300000) return BADGES_CACHE.map;
        if (BADGES_CACHE.loading) return BADGES_CACHE.loading;
        BADGES_CACHE.loading = (async () => {
          try {
            const fb = Cloud.fb || (await Cloud.init());
            if (!fb) return BADGES_CACHE.map;
            const snap = await fb.F.getDoc(fb.F.doc(fb.db, "config", "badges"));
            BADGES_CACHE.map = snap.exists() ? (snap.data() || {}) : {};
            BADGES_CACHE.at = Date.now();
          } catch (_) { console.warn(_); }
          finally { BADGES_CACHE.loading = null; }
          return BADGES_CACHE.map;
        })();
        return BADGES_CACHE.loading;
      }
      function renderAdminBadges(uid, compact = false) {
        const list = Array.isArray(BADGES_CACHE.map?.[uid]) ? BADGES_CACHE.map[uid] : [];
        if (!list.length) return "";
        const show = compact ? list.slice(0, 2) : list;
        return show.map((b) => `<span class="adm-badge${compact ? " sm" : ""}">★ ${esc(b)}</span>`).join("");
      }
      window.addEventListener("online", () => { if (Cloud.uid) Cloud.queue(true); });

      /* SECTION 5: SCREENS */
      lsDel("let_run_v1"); lsDel("let_mock_v1");
      const S = {
        setup: {
          practice: { cat: "*", mode: "random", topics: [], groups: [], subQuery: "", n: 20, lv: "ALL", shuffleOpts: true },
          drills: { cat: "*", mode: "random", topics: [], groups: [], subQuery: "", n: 10, timer: 0, lv: "ALL", survival: false, shuffleOpts: true },
          mock: { cat: "*", shuffleOpts: true },
          cards: { pool: "all", cat: "*", topics: [], groups: [], subQuery: "", n: 20, unknown: false, shuffleOpts: true },
        },
        run: null, mock: null, mockRes: null, cards: null, gridOpen: false, gridFilter: "all", filter: "all", showReview: false, showFlag: false,
        search: { cat: "*", topic: "*", query: "", results: null, ms: 0, offline: false },
        savedFilter: "all", savedQuery: "",
        jtab: "overview",
        modeStep: { practice: false, drills: false, mock: false, cards: false },
        focusMode: !!lsGet("let_study_focus", false),
      };
      const VIEWS = {}, A = {};
      const XT = { cross: false, qotd: null, open: false };
      const X2 = { x: 0, dx: 0, timer: 0, end: 0 };
      let qTimer = null, clockTimer = null, deferredInstall = null;

      const toast = (m) => { announce(m); const el = document.createElement("div"); el.className = "toast"; el.textContent = m; (document.querySelector("dialog[open]") || document.fullscreenElement || document.body).appendChild(el); setTimeout(() => el.remove(), 3000); };
      const savePrefs = () => lsSet("let_prefs", S.setup);
      const ROUTE_SLUG = {
        home: "home",
        practice: "practice-test",
        drills: "fast-drills",
        mock: "mock-exam",
        cards: "flashcards",
        search: "search-questions",
        saved: "saved-notes",
        progress: "my-journey",
        chat: "communities",
        challenge: "study-groups",
        admin: "admin-studio",
        "join-now": "join-now",
      };
      const SLUG_TO_ROUTE = Object.fromEntries(Object.entries(ROUTE_SLUG).map(([k, v]) => [v, k]));
      const curRoute = () => {
        const raw = (location.hash.replace(/^#\/?/, "") || "home").split("?")[0].toLowerCase();
        return SLUG_TO_ROUTE[raw] || raw;
      };
      const routeHash = (r) => "#/" + (ROUTE_SLUG[r] || r);
      const go = (r) => {
        const key = SLUG_TO_ROUTE[r] || r;
        if (curRoute() === key) route();
        else location.hash = routeHash(key);
      };
      const rerender = () => { const y = window.scrollY; view(); window.scrollTo({ top: y, behavior: "instant" }); };
      const sel = (v, x) => (String(v) === String(x) ? " selected" : "");
      const skelHTML = (msg) => `<div class="skel" aria-busy="true"><p id="loadmsg" role="status">${msg}</p><i class="sk-h"></i><i class="sk-q"></i><i></i><i></i><i></i><i></i></div>`;
      const loading = (msg) => { $("#app").innerHTML = skelHTML(esc(msg || t("loading"))); };
      const setLoad = (a, b) => { const m = $("#loadmsg"); if (m) m.textContent = t("loading_n", { a, b }); };
      const qMeta = (q) => {
        const tp = Bank.topics.find((x) => x.key === q.f);
        const catLbl = tp?.cat ? Bank.catName(tp.cat) : "";
        const subLbl = Bank.label(q.f);
        return `<div tabindex="0" class="chips play-chips snap-x">${q.lv ? `<span class="chip sm lv">${q.lv}</span>` : ""}${catLbl ? `<span class="chip sm">${esc(catLbl)}</span>` : ""}${tp?.group ? `<span class="chip sm">${esc(tp.group)}</span>` : ""}${subLbl ? `<span class="chip sm">${esc(subLbl)}</span>` : ""}</div>`;
      };
      const playTop = ({ quitAct, quitHref, centerHtml = "", i, n, qid, pctBar, extraBar = "" }) => {
        const backEl = quitAct
          ? `<button type="button" class="play-back" data-act="${quitAct}">${ico("arrowLeft", "sm")} ${t("back")}</button>`
          : `<a class="play-back" href="${quitHref || "#/drills"}">${ico("arrowLeft", "sm")} ${t("back")}</a>`;
        const saved = qid ? isSaved(qid) : false;
        return `<div class="play-top">${backEl}<div class="play-top-center">${centerHtml}</div></div>
          <div class="play-ctrl-grid">
            <button type="button" class="btn sm${S.focusMode ? " accent" : ""}" aria-pressed="${S.focusMode}" data-act="focus">${t(S.focusMode ? "focus_exit" : "focus_mode")}</button>
            ${qid ? `<button type="button" class="btn sm${saved ? " on" : ""}" aria-pressed="${saved}" data-act="saveq" data-id="${esc(qid)}">${ico("bookmark", "sm")} ${saved ? t("saved_review") : t("save_review")}</button>` : `<span></span>`}
            <span class="play-ctrl-count">${t("q_of", { i, n })}</span>
          </div>
          <div class="progressbar"><i style="width:${pctBar}%"></i></div>${extraBar}`;
      };      const letter = (i) => "ABCD"[i];
      const isSaved = (id) => { const v = Store.d.saved?.[id]; return typeof v === "object" && v !== null ? !!v.value : !!v; };
      const canEngMajor = () => !!(Cloud.uid && (Cloud.admin || Cloud.engMajorUnlocked));
      const isEngKey = (k) => /^EngMajor(?:-|$)/i.test(String(k || ""));
      const ENG_LOCK_MSG = "EngMajor requires Google sign-in + ₱50 admin approval.";
      const LEITNER_DAYS = { 1: 0, 2: 2, 3: 6 };
      const fcBox = (id) => Number(Store.d.fcMeta?.[id]?.box) || (Store.d.fc?.[id] ? 1 : 3);
      const fcDue = (id) => { const m = Store.d.fcMeta?.[id]; return m ? (Number(m.due) || 0) <= Date.now() : !!Store.d.fc?.[id]; };
      function setFcGrade(id, g) {
        Store.d.fcMeta = Store.d.fcMeta || {};
        const prev = fcBox(id), box = g === "1" ? Math.min(3, prev + 1) : g === "hard" ? Math.max(1, prev) : 1;
        if (g === "1") delete Store.d.fc[id]; else Store.d.fc[id] = 1;
        Store.d.fcMeta[id] = { box, due: Date.now() + (LEITNER_DAYS[box] || 0) * 864e5 };
      }
      function realReadinessScore(d) {
        const totA = d.tot[0] || 0; if (!totA) return 0;
        const raw = d.tot[1] / totA; let wS = 0, wA = 0;
        (d.sess || []).forEach((s, i) => { if (!s.n) return; const w = 0.5 + (i / Math.max(1, d.sess.length)) * 1.5; wS += w; wA += (s.c / s.n) * w; });
        const mocks = d.mock || [], bonus = mocks.length ? ((mocks.filter((m) => m.p).length / mocks.length) - 0.5) * 12 : 0;
        return Math.max(0, Math.min(100, Math.round(((wS ? wA / wS : raw) * 0.65 + raw * 0.35) * 100 + bonus)));
      }
      function xpInfo(d) {
        const xp = d.tot?.[0] > 0 ? (d.tot[1] || 0) * 10 + (d.sess?.length || 0) * 5 + (d.mock?.filter((m) => m.p).length || 0) * 50 : 0;
        const ranks = [[0, "Student Teacher"], [200, "Pre-Service"], [600, "Review Ready"], [1200, "Board Ready"], [2500, "Topnotcher Track"]];
        let rank = ranks[0][1], next = ranks[1][0];
        for (let i = 0; i < ranks.length; i++) if (xp >= ranks[i][0]) { rank = ranks[i][1]; next = ranks[i + 1]?.[0] || ranks[i][0]; }
        return { xp, rank, pct: next > xp ? Math.min(100, Math.round((xp / next) * 100)) : 100 };
      }
      const sanitizeSetupCats = () => {
        if (canEngMajor()) return;
        const fallback = (Bank.cats().find((c) => c.id !== "EngMajor") || Bank.cats()[0] || {}).id || "*";
        for (const m of Object.keys(S.setup)) if (S.setup[m].cat === "EngMajor") { S.setup[m].cat = m === "drills" || m === "practice" ? "*" : fallback; S.setup[m].topics = []; }
        savePrefs();
      };
      const searchBar = () => `<form class="home-search" data-submit="homeSearch" role="search"><label class="sr-only" for="homeQuestionSearch">${t("search_questions")}</label><svg class="search-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="homeQuestionSearch" type="search" data-chg="searchchange" data-field="query" data-search-query value="${esc(S.search.query)}" placeholder="${t("search_hint")}" autocomplete="off"><button class="btn primary sm" type="submit">${t("search_action")}</button></form>`;
      const modeTabs = (cur) => `<div class="pills modetabs snap-x">${[["drills", "drills_t"], ["practice", "practice_t"], ["mock", "mock_t"], ["true-or-false", "tf_t"], ["mnemonics", "mnem_t"], ["cards", "cards_t"]].map(([r, k]) => `<a class="pill${cur === r ? " on" : ""}"${cur === r ? ' aria-current="page"' : ""} href="${routeHash(r)}">${t(k)}</a>`).join("")}</div>${cur === "search" ? "" : searchBar()}`;
      const modeSteps = (items) => `<div class="steps-strip snap-x" aria-label="How this mode works">${items.map(([title, desc], i) => `<div class="step-card"><span class="step-num">${i + 1}</span><div class="step-body"><b>${esc(title)}</b><span>${esc(desc)}</span></div></div>`).join("")}</div>`;
      const navbar = (a) => `<div class="navbar"><button class="btn" data-act="${a.back}"${a.noBack ? " disabled" : ""}>${ico("arrowLeft", "sm")} ${t("back")}</button><button class="btn primary" data-act="${a.skip}">${t("skip")}</button><button class="btn${a.flagged ? " on" : ""}" aria-pressed="${!!a.flagged}" data-act="${a.flag}">${ico("flag", "sm")} ${t("flag")}</button></div>`;
      const shufBtn = (act) => `<button class="icbtn" data-act="${act}" aria-label="${t("shuffle")}" title="${t("shuffle")}">${ico("shuffle", "sm")}</button>`;
      const shufOrder = (i, n) => { const tail = []; for (let k = i + 1; k < n; k++) tail.push(k); return [...Array(i + 1).keys(), ...shuffle(tail)]; };
      const reorder = (a, o) => o.map((k) => a[k]);
      const nextOpen = (res, i, n) => { for (let k = 1; k < n; k++) { const x = (i + k) % n; if (!res[x]) return x; } return -1; };
      const bar = (lab, p, extra) => `<div class="bar"><div class="bl"><span>${esc(lab)}</span><b>${extra || p + "%"}</b></div><div class="bt"><i class="${p >= CFG.passingScore ? "g" : p >= 50 ? "m" : "r"}" style="width:${p}%"></i></div></div>`;

      const debounce = (fn, ms = 160) => { let id = 0; return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), ms); }; };

      /* Native <dialog> helper with Safari closedby="any" fallback */
      const dlgEl = () => $("#modalDialog");
      const closeModal = () => { const d = dlgEl(); if (d && d.open) d.close(); };
      function modal(title, bodyHtml) {
        const d = dlgEl(); if (!d) return;
        d.innerHTML = `<div class="row-h" style="justify-content:center;position:relative"><h2 id="modalTitle" style="text-align:center;width:100%;font-size:20px;margin:0">${title}</h2><button type="button" class="icbtn" style="position:absolute;right:0" data-act="mclose" aria-label="${t("close")}">${ico("x", "sm")}</button></div><div class="mt12" style="text-align:center">${bodyHtml}</div>`;
        if (!d.open) d.showModal();
      }
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        const d = dlgEl();
        if (d) {
          const outside = (e) => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
          let pressedOut = false;
          d.addEventListener("pointerdown", (e) => { pressedOut = outside(e); });
          d.addEventListener("pointerup", (e) => { if (pressedOut && outside(e) && d.open) d.close(); });
        }
      }

      async function gather(keys, quietIfCached = false) {
        keys = keys.filter((k) => Bank.topic(k));
        if (!keys.length) { toast(t("pick_topic")); return null; }
        if (!canEngMajor() && keys.some(isEngKey)) { toast(ENG_LOCK_MSG); route(); return null; }
        const inMem = keys.every((k) => Bank.cache[k]);
        let done = 0;
        const slow = inMem ? 0 : setTimeout(() => { loading(t("loading_n", { a: done, b: keys.length })); }, 150);
        try { await Bank.loadMany(keys, (a, b) => { done = a; setLoad(a, b); }); return keys.map((k) => Bank.cache[k]); }
        catch (e) {
          console.warn("Question bank load failed", keys, e);
          if (navigator.onLine) Cloud.logError("Bank load failed: " + (e?.message || e));
          toast(t(navigator.onLine ? "load_fail" : "load_offline")); route(); return null;
        }
        finally { clearTimeout(slow); }
      }

      /* Setup widgets */
      const lvPills = (mode) => `<div class="pills">${["ALL", "LOTS", "HOTS"].map((v) => { const on = (S.setup[mode].lv || "ALL") === v; return `<button type="button" class="pill${on ? " on" : ""}" aria-pressed="${on}" data-act="lvfilter" data-mode="${mode}" data-v="${v}">${v === "ALL" ? "All levels" : v}</button>`; }).join("")}</div>`;
      A.lvfilter = (el) => { S.setup[el.dataset.mode].lv = el.dataset.v; savePrefs(); rerender(); };
      S.wizPage = { practice: 1, drills: 1, mock: 1, cards: 1 };
      A.modeproceed = (el) => {
        const m = el.dataset.mode;
        if (!m) return;
        S.modeStep[m] = true;
        S.wizPage[m] = 1;
        rerender();
        const catEl = $("#modeWizard");
        if (catEl) catEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
      A.wizgo = (el) => {
        const m = el.dataset.mode, pg = Number(el.dataset.page) || 1;
        if (!m) return;
        S.wizPage[m] = pg;
        rerender();
        const wiz = $("#modeWizard");
        if (wiz) wiz.scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
      const pills = (mode, withAll) => {
        sanitizeSetupCats();
        const cur = S.setup[mode].cat, unlocked = canEngMajor();
        const mk = (id, name, dis) => `<button type="button" class="pill${cur === id ? " on" : ""}" aria-pressed="${cur === id}" data-act="cat" data-mode="${mode}" data-v="${id}"${dis ? ' disabled title="Locked: Sign in + ₱50 admin approval"' : ""}>${esc(name)}${dis ? " " + ico("lock", "sm") : ""}</button>`;
        return `<div class="pills snap-x">${withAll ? mk("*", t("all_cats"), false) : ""}${Bank.cats().map((c) => mk(c.id, Bank.catName(c.id), c.id === "EngMajor" && !unlocked)).join("")}</div>`;
      };
      const modeSeg = (mode) => {
        const s = S.setup[mode], rnd_ = (s.mode || "random") === "random";
        return `<div class="seg"><label class="${rnd_ ? "on" : ""}"><input type="radio" name="${mode}_m" data-chg="set" data-path="${mode}.mode" value="random"${rnd_ ? " checked" : ""}>${t("random_topics")}</label><label class="${rnd_ ? "" : "on"}"><input type="radio" name="${mode}_m" data-chg="set" data-path="${mode}.mode" value="selected"${rnd_ ? "" : " checked"}>${t("selected_topics")}</label></div>`;
      };
      const selectNum = (path, vals, cur, fmt) => `<select data-chg="set" data-path="${path}" data-num>${vals.map((v) => `<option value="${v}"${sel(cur, v)}>${fmt ? fmt(v) : v}</option>`).join("")}</select>`;

      const azSort = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

      S.showAllChips = {};
      A.togglemore = (el) => { const k = el.dataset.k; S.showAllChips[k] = !S.showAllChips[k]; rerender(); };

      function renderTopicChips(mode) {
        const s = S.setup[mode], list = Bank.byCat(s.cat).filter((tp) => canEngMajor() || !isEngKey(tp.key));
        const name = (tp) => tp.group || tp.label;
        const picked = (tp) => s.topics.includes(tp.key);
        const groupActive = (g) => (s.groups || []).includes(g) || list.filter((tp) => name(tp) === g).some(picked);
        const sum = (a) => a.reduce((x, tp) => x + (tp.n || 0), 0);
        const q = (s.tpQuery || "").trim().toLowerCase();
        const allNames = [...new Set(list.map(name))].sort(azSort);
        const filtered = q ? allNames.filter((g) => g.toLowerCase().includes(q)) : allNames;
        const expand = !!q || !!S.showAllChips[mode + ":tp"];
        const visible = expand || filtered.length <= 6 ? filtered : [...new Set([...filtered.slice(0, 6), ...filtered.filter(groupActive)])];
        const chip = (on, attrs, text, n) => `<label class="chip${on ? " on" : ""}"><input type="checkbox" ${attrs}${on ? " checked" : ""}><span>${esc(text)}</span><small>${n}</small></label>`;
        return {
          count: filtered.length,
          total: allNames.length,
          capped: !q && filtered.length > 6,
          expanded: expand,
          html: visible.map((g) => chip(groupActive(g), `data-chg="tgroup" data-mode="${mode}" data-key="${esc(g)}"`, g, sum(list.filter((tp) => name(tp) === g)))).join("") || `<p class="muted">No topics match your search.</p>`,
        };
      }

      const renderSubtopicChips = (mode) => {
        const s = S.setup[mode], list = Bank.byCat(s.cat).filter((tp) => canEngMajor() || !isEngKey(tp.key));
        const name = (tp) => tp.group || tp.label;
        const picked = (tp) => s.topics.includes(tp.key);
        const groupActive = (g) => (s.groups || []).includes(g) || list.filter((tp) => name(tp) === g).some(picked);
        const q = (s.subQuery || "").trim().toLowerCase();
        const activeSubList = list.filter((tp) => tp.group && groupActive(tp.group)).sort((a, b) => azSort(a.label, b.label));
        const filteredSubs = q ? activeSubList.filter((tp) => tp.label.toLowerCase().includes(q) || tp.group.toLowerCase().includes(q)) : activeSubList;
        const expand = !!q || !!S.showAllChips[mode + ":sub"];
        const visible = expand || filteredSubs.length <= 6 ? filteredSubs : [...new Set([...filteredSubs.slice(0, 6), ...filteredSubs.filter(picked)])];
        const chip = (on, attrs, text, n) => `<label class="chip${on ? " on" : ""}"><input type="checkbox" ${attrs}${on ? " checked" : ""}><div><span>${esc(text)}</span></div><small>${n}</small></label>`;
        return {
          count: filteredSubs.length,
          activeCount: activeSubList.length,
          capped: !q && filteredSubs.length > 6,
          expanded: expand,
          html: visible.map((tp) => chip(picked(tp), `data-chg="tp" data-mode="${mode}" data-key="${esc(tp.key)}"`, tp.label, tp.n || 0)).join("") || `<p class="muted">${q ? "No subtopics match your search." : "Select a Topic on Step 2 to choose specific subtopics."}</p>`,
        };
      };

      function topicStepCard(mode) {
        const s = S.setup[mode]; s.groups = s.groups || [];
        if (s.cat === "EngMajor" && !canEngMajor()) return `<section class="card"><b>English Majorship is locked</b><p class="muted">Sign in + ₱50 admin approval.</p><button class="btn sm primary" data-act="payqr">${ico("lock", "sm")} Unlock EngMajor</button></section>`;
        const tp = renderTopicChips(mode);
        return `<section class="card step-c prog-fade">
          <div class="step-center">
            <h3 class="step-h"><b>Step 2</b> Topics <small class="muted" id="tpCnt">(${tp.count} · A–Z)</small></h3>
            <p class="muted m0" style="font-size:12.5px">Choose one or more topics to include in your session.</p>
            <div class="step-actions"><button type="button" class="btn sm" data-act="tpall" data-mode="${mode}">${t("select_all")}</button><button type="button" class="btn sm" data-act="tpnone" data-mode="${mode}">${t("clear")}</button></div>
          </div>
          ${tp.total ? `<input type="search" class="subtopic-search" data-tpsearch="${mode}" value="${esc(s.tpQuery || "")}" placeholder="Search topics (A–Z)…" autocomplete="off">` : ""}
          <div id="tpPickList" class="chips pick sub-scroll snap-y" data-pscroll="tpSlider">${tp.html}</div>
          ${tp.capped ? `<div class="center" style="padding:4px 0 0"><button type="button" class="more-chips-btn" data-act="togglemore" data-k="${mode}:tp">${tp.expanded ? "Show fewer topics" : `Show all ${tp.count} topics`}</button></div>` : ""}
          ${tp.total > 4 && tp.expanded ? `<div class="slider-bar"><span>A</span><input id="tpSlider" type="range" min="0" max="100" value="0" data-pslider="tpPickList" aria-label="Slide through topics A to Z"><span>Z</span></div>` : ""}
        </section>`;
      }

      function subtopicStepCard(mode) {
        const s = S.setup[mode]; s.groups = s.groups || [];
        const sub = renderSubtopicChips(mode);
        if (!sub.activeCount) return "";
        return `<section class="card step-c prog-fade">
          <div class="step-center">
            <h3 class="step-h"><b>Step 3</b> Subtopics</h3>
            <p class="muted m0" style="font-size:12.5px">Fine-tune which subtopics appear under your selected topics.</p>
            <div class="sub-cnt" id="subCnt">(${sub.count} · A–Z)</div>
            <div class="step-actions"><button type="button" class="btn sm" data-act="suball" data-mode="${mode}">${t("select_all")}</button><button type="button" class="btn sm" data-act="subnone" data-mode="${mode}">${t("clear")}</button></div>
          </div>
          <input type="search" class="subtopic-search" data-subsearch="${mode}" value="${esc(s.subQuery || "")}" placeholder="Search subtopics (A–Z)…" autocomplete="off">
          <div id="subPickList" class="chips pick sub-scroll snap-y" data-pscroll="subSlider">${sub.html}</div>
          ${sub.capped ? `<div class="center" style="padding:4px 0 0"><button type="button" class="more-chips-btn" data-act="togglemore" data-k="${mode}:sub">${sub.expanded ? "Show fewer subtopics" : `Show all ${sub.count} subtopics`}</button></div>` : ""}
          ${sub.activeCount > 4 && sub.expanded ? `<div class="slider-bar"><span>A</span><input id="subSlider" type="range" min="0" max="100" value="0" data-pslider="subPickList" aria-label="Slide through subtopics A to Z"><span>Z</span></div>` : ""}
        </section>`;
      }

      function selectedStats(mode) {
        const s = S.setup[mode];
        if ((mode === "cards" && s.pool !== "sel") || (mode !== "cards" && (s.mode || "random") === "random")) return { ok: true, label: t("start") };
        const avail = Bank.count(s.topics.map((k) => Bank.topic(k)).filter(Boolean));
        if (!s.topics.length) return { ok: false, label: t("pick_topic") };
        return { ok: true, label: `${t("start")} (${Math.min(s.n, avail)} of ${avail} items)` };
      }

      S.catPicked = {};
      function getBadges() {
        const d = Store.d, sk = Store.streak(), tot = d.tot[0] || 0, mis = Object.keys(d.mis || {}).length, passedMocks = (d.mock || []).filter((m) => m.p).length;
        return [
          {
            name: "First 50",
            desc: "Your warm-up milestone — building momentum with real LET items.",
            how: "Answer 50 total questions across any study mode.",
            on: tot >= 50,
            cur: Math.min(tot, 50), max: 50,
            prog: `${Math.min(tot, 50)} / 50 questions`,
          },
          {
            name: "100 Club",
            desc: "A dedicated reviewer putting in consistent board-exam reps.",
            how: "Answer 100 total questions across any study mode.",
            on: tot >= 100,
            cur: Math.min(tot, 100), max: 100,
            prog: `${Math.min(tot, 100)} / 100 questions`,
          },
          {
            name: "500 Master",
            desc: "Serious exam endurance across General, ProfEd, and Majorship banks.",
            how: "Answer 500 total questions across any study mode.",
            on: tot >= 500,
            cur: Math.min(tot, 500), max: 500,
            prog: `${Math.min(tot, 500)} / 500 questions`,
          },
          {
            name: "7-Day Streak",
            desc: "Daily review beats cramming — you showed up a full week straight.",
            how: "Answer at least 1 question every day for 7 consecutive days.",
            on: sk.best >= 7,
            cur: Math.min(sk.best, 7), max: 7,
            prog: `${Math.min(sk.best, 7)} / 7 best streak days`,
          },
          {
            name: "Mock Passer",
            desc: "Completed a full timed mock exam at or above the passing mark.",
            how: `Pass a Mock Exam with ${CFG.passingScore}%+ overall (and 50%+ per category).`,
            on: passedMocks > 0,
            cur: passedMocks > 0 ? 1 : 0, max: 1,
            prog: passedMocks > 0 ? `${passedMocks} mock${passedMocks === 1 ? "" : "s"} passed` : "0 / 1 mock passed",
          },
          {
            name: "Zero Mistakes",
            desc: "Clean slate — every missed item mastered and cleared from your bank.",
            how: `Answer 20+ questions and clear all mistakes (${CFG.mistakeStreakToClear} right in a row each).`,
            on: tot >= 20 && mis === 0,
            cur: tot < 20 ? tot : mis === 0 ? 20 : Math.max(1, 20 - Math.min(19, mis)), max: 20,
            prog: tot < 20 ? `${tot} / 20 questions first` : mis === 0 ? "Mistakes bank cleared!" : `${mis} mistake${mis === 1 ? "" : "s"} left to clear`,
          },
          {
            name: "Study Buddy Recruiter",
            desc: "Shared TARA-LETS! with a fellow LET taker so you can review together.",
            how: "Copy or share your personal Buddy Invite Link from My Journey → Tools.",
            on: !!lsGet("let_ref_shared", false),
            cur: lsGet("let_ref_shared", false) ? 1 : 0, max: 1,
            prog: lsGet("let_ref_shared", false) ? "Invite link shared!" : "0 / 1 buddy invited",
          },
        ];
      }
      const syncBadges = () => {
        const b = $("#btnBadges");
        if (b) b.hidden = true;
        const list = getBadges(), unlocked = list.filter((x) => x.on).length;
        const cnt = $("#jBadgeCnt");
        if (cnt) cnt.textContent = `${unlocked}/${list.length}`;
      };
      A.badges = () => {
        const list = getBadges(), unlocked = list.filter((x) => x.on).length, pctAll = pct(unlocked, list.length);
        modal("Milestones & Badges", `
          <div class="badge-summary">
            <div class="badge-sum-top">
              <b>${unlocked} of ${list.length} Unlocked</b>
              <span class="chip sm ${unlocked === list.length ? "ok" : ""}">${pctAll}%</span>
            </div>
            <div class="bt"><i class="${unlocked === list.length ? "g" : "m"}" style="width:${pctAll}%"></i></div>
            <p class="muted m0" style="font-size:12.5px">Complete study goals below to unlock every LET milestone.</p>
          </div>
          <div class="badge-cards">
            ${list.map((b) => {
              const p = Math.min(100, Math.round((b.cur / Math.max(1, b.max)) * 100));
              return `<article class="badge-card${b.on ? " on" : ""}">
                <div class="badge-card-top">
                  <span class="badge-ic">${ico(b.on ? "trophy" : "lock", "sm")}</span>
                  <div class="badge-title-wrap">
                    <b>${esc(b.name)}</b>
                    <span class="chip sm ${b.on ? "ok" : ""}">${b.on ? "Unlocked" : "Locked"}</span>
                  </div>
                </div>
                <p class="badge-desc">${esc(b.desc)}</p>
                <p class="badge-how"><b>How to get:</b> ${esc(b.how)}</p>
                <div class="badge-prog">
                  <div class="bt"><i class="${b.on ? "g" : "m"}" style="width:${p}%"></i></div>
                  <small>${esc(b.prog)}</small>
                </div>
              </article>`;
            }).join("")}
          </div>
        `);
      };
      window.addEventListener("hashchange", syncBadges); setTimeout(syncBadges, 0);
      A.cat = (el) => {
        if (el.dataset.v === "EngMajor" && !canEngMajor()) {
          return modal("English Majorship", `<p class="muted">English Majorship has 22 topics &amp; 9,600+ items for a one-time ₱50 unlock — or try 10 real sample questions for free first!</p><div class="row mt8"><button type="button" class="btn primary" data-act="engpreview">${ico("drills", "sm")} Try 10-Item Free Preview</button><button type="button" class="btn tonal" data-act="payqr">${ico("unlock", "sm")} Unlock Full Access (₱50)</button></div>`);
        }
        const s = S.setup[el.dataset.mode]; S.catPicked[el.dataset.mode] = true; s.cat = el.dataset.v; s.topics = []; s.groups = []; savePrefs(); rerender();
      };
      A.tgroup = (el) => {
        const s = S.setup[el.dataset.mode]; s.groups = s.groups || [];
        const g = el.dataset.key, files = Bank.byCat(s.cat).filter((tp) => (tp.group || tp.label) === g && (canEngMajor() || !isEngKey(tp.key)));
        const ks = files.map((x) => x.key);
        if (files.some((tp) => tp.group)) {
          if (s.groups.includes(g)) { s.groups = s.groups.filter((x) => x !== g); s.topics = s.topics.filter((k) => !ks.includes(k)); }
          else { s.groups.push(g); ks.forEach((k) => { if (!s.topics.includes(k)) s.topics.push(k); }); }
        } else {
          const any = ks.some((k) => s.topics.includes(k));
          s.topics = s.topics.filter((k) => !ks.includes(k)); if (!any) s.topics.push(...ks);
        }
        savePrefs(); rerender();
      };
      A.tp = (el) => { const s = S.setup[el.dataset.mode], k = el.dataset.key, i = s.topics.indexOf(k); if (i >= 0) s.topics.splice(i, 1); else s.topics.push(k); savePrefs(); rerender(); };
      A.tpall = (el) => { const s = S.setup[el.dataset.mode], list = Bank.byCat(s.cat).filter((tp) => canEngMajor() || !isEngKey(tp.key)); s.groups = [...new Set(list.filter((tp) => tp.group).map((tp) => tp.group))]; s.topics = list.map((x) => x.key); savePrefs(); rerender(); };
      A.tpnone = (el) => { const s = S.setup[el.dataset.mode]; s.groups = []; s.topics = []; savePrefs(); rerender(); };
      A.suball = (el) => { const s = S.setup[el.dataset.mode]; s.groups = s.groups || []; Bank.byCat(s.cat).filter((tp) => tp.group && (canEngMajor() || !isEngKey(tp.key)) && (s.groups.includes(tp.group) || s.topics.includes(tp.key))).forEach((tp) => { if (!s.topics.includes(tp.key)) s.topics.push(tp.key); }); savePrefs(); rerender(); };
      A.subnone = (el) => { S.setup[el.dataset.mode].topics = []; savePrefs(); rerender(); };
      A.set = (el) => { const p = el.dataset.path.split("."); let o = S.setup; for (let i = 0; i < p.length - 1; i++) o = o[p[i]]; o[p[p.length - 1]] = el.type === "checkbox" ? el.checked : el.dataset.num !== undefined ? Number(el.value) : el.value; savePrefs(); rerender(); };
      A.goal = (el) => { Store.d.dailyGoal = Number(el.value) || 10; Store.save(); rerender(); };

      /* Home: Page 1 = Hero Section Only; Page 2 = Modes + Interactive QOTD + FAQ */
      VIEWS.home = () => {
        const fcDueN = Object.keys(Store.d.fc || {}).filter(fcDue).length;
        const card = (rt, icon, title, desc) => `<a class="hcard" href="${routeHash(rt)}"><span class="hic">${ico(icon, "lg")}</span><div class="hbody"><b>${t(title)}${rt === "cards" && fcDueN ? ` <span class="chip sm lv">${fcDueN} due</span>` : ""}</b><span>${desc}</span></div></a>`;
        const q = XT.qotd;
        const picked = typeof XT.qotdPick === "number" ? XT.qotdPick : -1;
        const qotdHtml = q
          ? `<details class="card qotd-home-card faq-wrap" open>
              <summary class="faq-title"><div class="home-utility-head" style="flex:1"><h3 class="m0">Question of the Day</h3><span class="home-utility-tag">Daily</span></div></summary>
              <div class="mt12">
                <p class="qtext sm">${esc(q.q)}</p>
                <div class="qotd-opts">
                  ${(q.o || []).slice(0, 4).map((opt, idx) => {
                    const answered = picked >= 0;
                    const cls = answered ? (idx === q.a ? " ok" : idx === picked ? " bad" : "") : "";
                    return `<button type="button" class="qotd-opt${cls}" data-act="qotdpick" data-i="${idx}"${answered ? " disabled" : ""}><span class="qotd-ltr">${letter(idx)}</span><span>${esc(opt)}</span></button>`;
                  }).join("")}
                </div>
                ${picked >= 0 ? `<div class="qotd-fb ${picked === q.a ? "ok" : "bad"}">
                  <div class="qotd-fb-head">
                    <span class="qotd-fb-badge">${picked === q.a ? ico("check", "sm") + " Correct" : ico("x", "sm") + " Incorrect"}</span>
                    ${picked !== q.a ? `<span class="qotd-fb-ans">Answer: <b>${letter(q.a)}. ${esc(q.o[q.a])}</b></span>` : ""}
                  </div>
                  <p class="qotd-fb-rat">${esc((q.r?.[q.a] || t("no_rat")).replace(/^correct[.:]\s*/i, ""))}</p>
                  ${q.o.map((o, i) => i === q.a || !q.r?.[i] ? "" : `<p class="qotd-fb-rat"><b>${letter(i)}. ${esc(o)}</b><br>${esc(q.r[i].replace(/^(incorrect|wrong|mali)[.:]\s*/i, ""))}</p>`).join("")}
                  ${q.kw ? `<div class="qotd-fb-kw"><span>Keyword</span><b>${esc(q.kw)}</b></div>` : ""}
                  <button type="button" class="btn sm qotd-share-btn" data-act="streakcard">${ico("share", "sm")} Share Daily Streak Card</button>
                </div>` : ""}
              </div>
            </details>`
          : `<details class="card qotd-home-card faq-wrap" open>
              <summary class="faq-title"><div class="home-utility-head" style="flex:1"><h3 class="m0">Question of the Day</h3><span class="home-utility-tag">Daily</span></div></summary>
              <div class="mt12">
                <p class="muted">Answer one fresh LET item every day with instant rationalization.</p>
                <div class="row m0"><button class="btn primary sm" data-act="qotd">Load Today’s Question</button></div>
              </div>
            </details>`;
        if (!q && Bank.topics.length && !XT._qotdLoading) { XT._qotdLoading = true; setTimeout(() => A.qotd(), 60); }
        const topicCnt = new Set(Bank.topics.filter((tp) => canEngMajor() || !isEngKey(tp.key)).map((tp) => tp.group || tp.label)).size;
        const showDiag = (Store.d.tot[0] || 0) === 0 && !lsGet("let_diag_done", false);
        const diagBanner = showDiag ? `<section class="card diag-card">
          <div>
            <span class="home-utility-tag">New User Placement · 3 Min</span>
            <h3 style="margin:6px 0 4px">Take Your 15-Item Diagnostic Quick-Test</h3>
            <p class="muted m0" style="font-size:13px">Find your weak LET areas on Day 1 so Today’s Study Plan targets what you actually need.</p>
          </div>
          <div class="row m0">
            <button type="button" class="btn primary sm" data-act="diagstart">${ico("target", "sm")} Start Test</button>
            <button type="button" class="btn sm" data-act="diagskip">Skip</button>
          </div>
        </section>` : "";
        return `
          <section class="home-page1">
            ${CFG.announcement ? `<div class="notice">${ico("megaphone", "sm")}<span>${esc(CFG.announcement)}</span></div>` : ""}
            ${searchBar()}
            <div class="hero">
              <div class="hero-live-count hero-live-top" data-live-q-count><span class="hero-live-dot"></span><span>${t("live_questions", { n: Bank.activeTotal().toLocaleString(), t: topicCnt })}</span></div>
              <h1>${t("hero_title")}</h1>
              <p>${t("hero_sub")}</p>
              <div class="hero-cta-col">
                <button type="button" class="getstarted" data-act="getstarted">${t("get_started")} ${ico("arrowDown", "sm")}</button>
                <a class="hero-about-link" href="#/join-now">What is TARA-LETS?</a>
              </div>
            </div>
          </section>

          <section class="home-page2" id="modes">
            ${diagBanner}
            <div class="home-main-grid">
              <section class="card home-modes-card">
                <div class="home-modes-head">
                  <span class="eyebrow">Review Modes</span>
                  <h2 class="m0">${t("choose_mode")}</h2>
                  <p class="muted m0 home-modes-sub">${t("choose_mode_sub")}</p>
                </div>
                <div class="hcards-wrap">
                  <div class="hcards">
                    ${card("drills", "drills", "fast_drills", t("drills_d", { min: CFG.drill.min, max: CFG.drill.max }))}
                    ${card("practice", "gear", "custom_sessions", t("practice_d"))}
                    ${card("mock", "hourglass", "mock_exam", t("mock_d", { n: CFG.mock.items, p: CFG.passingScore }))}
                    ${card("true-or-false", "check", "tf_t", "Rapid true or false statements with rationales.")}
                    ${card("mnemonics", "bulb", "mnem_t", "Memory tricks to help you recall key lists and terms.")}
                    ${card("cards", "cards", "cards_t", t("card_desc"))}
                  </div>
                  <div class="carousel-dots" data-carousel-dots aria-label="Study mode slides">
                    <button type="button" class="active" aria-current="true" data-slide="0" aria-label="Slide 1"></button>
                    <button type="button" aria-current="false" data-slide="1" aria-label="Slide 2"></button>
                    <button type="button" aria-current="false" data-slide="2" aria-label="Slide 3"></button>
                  </div>
                </div>
              </section>              <div class="home-qotd-col">
                <div class="home-utility-row">
                  ${qotdHtml}
                </div>
              </div>
            </div>
            <details class="card faq-wrap"><summary class="faq-title"><span class="faq-title-txt">Frequently Asked Questions</span></summary>
              <div class="faq-list">
                <details class="faq-item"><summary>Is General Education and Professional Education free?</summary><p>Yes. GenEd and ProfEd practice tests, fast drills, 150-item mock exams, and LOTS flashcards are free with unlimited tries.</p></details>
                <details class="faq-item"><summary>Can I review offline without mobile data?</summary><p>Yes. Once topics load once, TARA-LETS! caches question banks and your study progress on your device so you can keep drilling offline.</p></details>
                <details class="faq-item"><summary>How do I unlock English Majorship?</summary><p>Sign in with Google or Email, scan the GCash or Bank QR in your Account menu for the one-time ₱50 access, and submit your payment reference for manual admin approval.</p></details>
                <details class="faq-item"><summary>Is TARA-LETS! affiliated with PRC?</summary><p>No. TARA-LETS! by Sir JC is an independent LET reviewer built for practice and self-assessment, not an official PRC service.</p></details>
              </div>
            </details>
          </section>`;
      };
      A.getstarted = () => { const m = $("#modes"); if (m) m.scrollIntoView({ behavior: "smooth", block: "start" }); };

      /* Modes with Clear Process Instructions & Progressive Reveal */
      const proceedBtn = (mode) => {
        if (S.modeStep[mode]) return "";
        const s = S.setup[mode] || {};
        const catLbl = !s.cat || s.cat === "*" ? "All categories" : Bank.catName(s.cat);
        const canQuick = (mode === "mock") || ((mode === "cards" ? s.pool !== "sel" : (s.mode || "random") === "random") || (s.topics || []).length > 0);
        const quickSub = mode === "mock" ? `${catLbl} · ${CFG.mock.items} items` : `${catLbl} · ${s.n || 20} items`;
        const customSub = { practice: "Pick topics, level & items", drills: "Pick topics, timer & lives", mock: "Pick track & scope", cards: "Pick deck, filter & count" }[mode] || "Pick topics & settings";
        return canQuick
          ? `<div class="quick-row prog-fade"><button type="button" class="btn tonal big m0 quick-btn" data-act="modeproceed" data-mode="${mode}"><span class="qb-main">${ico("sliders", "sm")} Customize</span><span class="qb-sub">${customSub}</span></button><button type="button" class="btn primary big m0 quick-btn" data-act="start" data-mode="${mode}"><span class="qb-main">Quick Start ${ico("arrowRight", "sm")}</span><span class="qb-sub">${esc(quickSub)}</span></button></div>`
          : `<button type="button" class="btn primary big prog-fade" data-act="modeproceed" data-mode="${mode}">Proceed ${ico("arrowRight", "sm")}</button>`;
      };
      const shuffleOptCheck = (mode, title = "Shuffle Options", sub = "(A–D)") => {
        const on = S.setup[mode]?.shuffleOpts !== false;
        return `<label class="check"><input type="checkbox" data-chg="set" data-path="${mode}.shuffleOpts"${on ? " checked" : ""}><span class="chk-txt"><b>${esc(title)}</b><small>${esc(sub)}</small></span></label>`;
      };      const flowSteps = (mode, curPage) => {
        const items = mode === "mock"
          ? [[1, "Category & Scope"], [2, "Review & Start"]]
          : [[1, "Category & Scope"], [2, "Level & Pace"]];
        return `<div id="modeWizard" class="flow-steps prog-fade snap-x" aria-label="Setup steps">${items.map(([pg, lbl], i) => {
          const done = curPage > pg, cur = curPage === pg;
          const cls = done ? "done" : cur ? "cur" : "";
          const line = i < items.length - 1 ? `<div class="flow-line${done ? " done" : ""}" aria-hidden="true"></div>` : "";
          return `<button type="button" class="flow-step ${cls}"${done ? ` data-act="wizgo" data-mode="${mode}" data-page="${pg}"` : " disabled"}><i>${done ? "✓" : i + 1}</i><span>${lbl}</span></button>${line}`;
        }).join("")}</div>`;
      };

      const itemPaceControl = (mode, maxAvail) => {
        const s = mode === "tf" ? S.tfSetup : S.setup[mode];
        const maxVal = Math.max(10, Number(maxAvail) || 300);
        const curVal = Math.min(Number(s.n) || 10, maxVal);
        const presets = [10, 30, 50, 150, 300];
        const pillsHtml = [...presets.filter((n) => n <= maxVal).map((n) => `<button type="button" class="pill${curVal === n ? " on" : ""}" data-act="setn" data-mode="${mode}" data-v="${n}">${n}</button>`),
          `<button type="button" class="pill${curVal === maxVal ? " on" : ""}" data-act="setn" data-mode="${mode}" data-v="${maxVal}">MAX</button>`
        ].join("");
        const chg = mode === "tf" ? `data-chg="tfnset"` : `data-chg="set" data-path="${mode}.n" data-num`;
        return `<div class="pace-ctl">
          <div class="step-head-row" style="margin-bottom:4px"><span class="muted">Item</span><b>${curVal}</b></div>
          <input type="range" class="pace-slider" min="10" max="${maxVal}" step="5" value="${curVal}" ${chg} aria-label="Number of items">
          <div class="pills snap-x" style="margin-top:8px">${pillsHtml}</div>
        </div>`;
      };
      A.setn = (el) => {
        const m = el.dataset.mode, v = Number(el.dataset.v) || 10;
        if (m === "tf") { S.tfSetup.n = v; return view(); }
        if (!m || !S.setup[m]) return;
        S.setup[m].n = v; savePrefs(); rerender();
      };
      A.tfnset = (el) => { S.tfSetup.n = Number(el.value) || 10; view(); };

      /* Shared Step 1: Category -> Topic -> Subtopic dropdowns for all modes */
      function modeTopicsFor(mode, cat = "*") {
        const base = Bank.byCat(cat).filter((tp) => canEngMajor() || !isEngKey(tp.key));
        if (mode === "tf") return base.filter((tp) => tp.tf > 0);
        if (mode === "mn") return base.filter((tp) => tp.mn > 0);
        return base;
      }
      
      
      function getScopeState(mode) {
        const st = mode === "tf" ? S.tfSetup : mode === "mn" ? S.mnSetup : S.setup[mode];
        st.cats = Array.isArray(st.cats) ? st.cats : (st.cat && st.cat !== "*" ? [st.cat] : []);
        st.groups = Array.isArray(st.groups) ? st.groups : (st.group && st.group !== "*" ? [st.group] : []);
        st.subs = Array.isArray(st.subs) ? st.subs : (st.sub && st.sub !== "*" ? [st.sub] : []);
        if (!canEngMajor()) st.cats = st.cats.filter((c) => c !== "EngMajor");
        return st;
      }

      function scopeDropdownsCard(mode, countFn = (tp) => tp.n || 0, extraHtml = "") {
        const st = getScopeState(mode);
        const unlocked = canEngMajor();
        const isMn = mode === "mn";
        const unit = mode === "tf" ? "statements" : isMn ? "cards" : "items";

        const allTopics = modeTopicsFor(mode, "*");
        const allCatTotal = allTopics.reduce((sum, tp) => sum + countFn(tp), 0);

        const catList = st.cats.length
          ? allTopics.filter((tp) => st.cats.includes(tp.cat))
          : allTopics;
        const groups = [...new Set(catList.map((tp) => tp.group || tp.label))].sort(azSort);
        st.groups = st.groups.filter((g) => groups.includes(g));

        const grpList = st.groups.length
          ? catList.filter((tp) => st.groups.includes(tp.group || tp.label))
          : catList;
        const validSubKeys = new Set(grpList.map((tp) => tp.key));
        st.subs = st.subs.filter((k) => validSubKeys.has(k));

        const subList = st.subs.length
          ? grpList.filter((tp) => st.subs.includes(tp.key))
          : grpList;
        const total = subList.reduce((sum, tp) => sum + countFn(tp), 0);

        const catBtns = [
          `<button type="button" class="scope-cat-btn${!st.cats.length ? " on" : ""}" data-act="scopecatbtn" data-mode="${mode}" data-v="*"><span>All</span><span class="scope-cat-cnt">${allCatTotal.toLocaleString()}</span></button>`,
          ...Bank.cats().map((c) => {
            const dis = c.id === "EngMajor" && !unlocked;
            const cTotal = modeTopicsFor(mode, c.id).reduce((sum, tp) => sum + countFn(tp), 0);
            const shortName = c.id === "GenEd" ? "GenEd" : c.id === "ProfEd" ? "ProfEd" : c.id === "EngMajor" ? "EngMajor" : Bank.catName(c.id);
            const on = st.cats.includes(c.id);
            return `<button type="button" class="scope-cat-btn${on ? " on" : ""}" aria-pressed="${on}" data-act="scopecatbtn" data-mode="${mode}" data-v="${esc(c.id)}"${dis ? " disabled" : ""}><span>${esc(shortName)}</span><span class="scope-cat-cnt">${dis ? ico("lock", "sm") : cTotal.toLocaleString()}</span></button>`;
          }),
        ].join("");

        const grpBtns = [
          `<button type="button" class="scope-chip-btn${!st.groups.length ? " on" : ""}" data-act="scopegrpbtn" data-mode="${mode}" data-v="*"><span>All topics</span><span class="scope-chip-cnt">${groups.length}</span></button>`,
          ...groups.map((g) => {
            const on = st.groups.includes(g);
            const gCnt = catList.filter((tp) => (tp.group || tp.label) === g).reduce((sum, tp) => sum + countFn(tp), 0);
            return `<button type="button" class="scope-chip-btn${on ? " on" : ""}" aria-pressed="${on}" data-act="scopegrpbtn" data-mode="${mode}" data-v="${esc(g)}"><span>${esc(g)}</span><span class="scope-chip-cnt">${gCnt.toLocaleString()}</span></button>`;
          }),
        ].join("");

        const sortedSubs = grpList.slice().sort((a, b) => azSort(a.label, b.label));
        const subBtns = [
          `<button type="button" class="scope-chip-btn${!st.subs.length ? " on" : ""}" data-act="scopesubbtn" data-mode="${mode}" data-v="*"><span>All subtopics</span><span class="scope-chip-cnt">${sortedSubs.length}</span></button>`,
          ...sortedSubs.map((tp) => {
            const on = st.subs.includes(tp.key);
            return `<button type="button" class="scope-chip-btn${on ? " on" : ""}" aria-pressed="${on}" data-act="scopesubbtn" data-mode="${mode}" data-v="${esc(tp.key)}"><span>${esc(tp.label)}</span><span class="scope-chip-cnt">${countFn(tp).toLocaleString()}</span></button>`;
          }),
        ].join("");

        const hasFilter = st.cats.length > 0 || st.groups.length > 0 || st.subs.length > 0;
        return `<section class="card prog-fade scope-card">
          <div class="scope-head">
            <span class="scope-kicker">Step 1:</span>
            <h3 class="step-h">${isMn ? "Category &amp; Topic" : "Category, Topic &amp; Subtopic"}</h3>
            <p class="muted m0">${isMn ? "Tap one or more categories and topics to focus your mnemonic review." : "Tap one or more categories, topics, and subtopics to build your session."}</p>
          </div>
          <div class="scope-box${st.cats.length ? " has-selection" : ""}">
            <div class="scope-lbl-row">
              <span class="scope-lbl">Category</span>
              <span class="scope-box-cnt">${st.cats.length ? `${st.cats.length} selected` : Bank.cats().length}</span>
            </div>
            <div class="scope-cat-grid">${catBtns}</div>
          </div>
          <div class="scope-selects${isMn ? " single" : ""}">
            <div class="scope-box${st.groups.length ? " has-selection" : ""}">
              <div class="scope-lbl-row">
                <span class="scope-lbl">Topic</span>
                <div class="scope-box-actions">
                  ${st.groups.length ? `<button type="button" class="scope-mini-act" data-act="scopegrpbtn" data-mode="${mode}" data-v="*">Clear</button>` : ""}
                  <span class="scope-box-cnt">${st.groups.length ? `${st.groups.length} selected` : groups.length}</span>
                </div>
              </div>
              <div class="scope-chip-list snap-y">${grpBtns}</div>
            </div>
            ${isMn ? "" : `<div class="scope-box${st.subs.length ? " has-selection" : ""}">
              <div class="scope-lbl-row">
                <span class="scope-lbl">Subtopic</span>
                <div class="scope-box-actions">
                  ${st.subs.length ? `<button type="button" class="scope-mini-act" data-act="scopesubbtn" data-mode="${mode}" data-v="*">Clear</button>` : ""}
                  <span class="scope-box-cnt">${st.subs.length ? `${st.subs.length} selected` : sortedSubs.length}</span>
                </div>
              </div>
              <div class="scope-chip-list snap-y">${subBtns}</div>
            </div>`}
          </div>
          <div class="scope-summary-wrap">
            <span class="scope-summary-pill">${total.toLocaleString()} ${unit} ready</span>
            ${hasFilter ? `<button type="button" class="scope-reset" data-act="scopereset" data-mode="${mode}">Reset filters</button>` : ""}
          </div>
          ${extraHtml}
        </section>`;
      }

      function syncSetupFromScope(mode) {
        const st = getScopeState(mode);
        st.cat = st.cats.length === 1 ? st.cats[0] : "*";
        st.group = st.groups.length === 1 ? st.groups[0] : "*";
        st.sub = st.subs.length === 1 ? st.subs[0] : "*";
        if (mode === "tf" || mode === "mn") return;

        const allTopics = modeTopicsFor(mode, "*");
        const catList = st.cats.length ? allTopics.filter((tp) => st.cats.includes(tp.cat)) : allTopics;
        if (st.subs.length) {
          st.mode = "selected";
          st.topics = st.subs.slice();
          if (mode === "cards") st.pool = "sel";
        } else if (st.groups.length) {
          st.mode = "selected";
          st.topics = catList.filter((tp) => st.groups.includes(tp.group || tp.label)).map((tp) => tp.key);
          if (mode === "cards") st.pool = "sel";
        } else if (st.cats.length) {
          st.mode = "selected";
          st.topics = catList.map((tp) => tp.key);
          if (mode === "cards") st.pool = "sel";
        } else {
          st.mode = "random";
          st.topics = [];
          if (mode === "cards" && st.pool === "sel") st.pool = "all";
        }
        savePrefs();
      }

      const toggleArr = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

      A.scopecatbtn = (el) => {
        const m = el.dataset.mode, v = el.dataset.v || "*";
        const st = getScopeState(m);
        st.cats = v === "*" ? [] : toggleArr(st.cats, v);
        st.groups = [];
        st.subs = [];
        syncSetupFromScope(m);
        rerender();
      };
      A.scopegrpbtn = (el) => {
        const m = el.dataset.mode, v = el.dataset.v || "*";
        const st = getScopeState(m);
        st.groups = v === "*" ? [] : toggleArr(st.groups, v);
        st.subs = [];
        syncSetupFromScope(m);
        rerender();
      };
      A.scopesubbtn = (el) => {
        const m = el.dataset.mode, v = el.dataset.v || "*";
        const st = getScopeState(m);
        st.subs = v === "*" ? [] : toggleArr(st.subs, v);
        syncSetupFromScope(m);
        rerender();
      };
      A.scopereset = (el) => {
        const m = el.dataset.mode;
        const st = getScopeState(m);
        st.cats = []; st.groups = []; st.subs = [];
        syncSetupFromScope(m);
        rerender();
      };
      VIEWS.practice = () => {        if (!Bank.topics.length) return "";
        const s = S.setup.practice, rnd_ = (s.mode || "random") === "random", st = selectedStats("practice");
        const opened = !!S.modeStep.practice;
        const hasTopic = s.topics.length > 0 || (s.groups || []).length > 0;
        const availMax = rnd_
          ? Bank.count(Bank.topics.filter((x) => (!s.cat || s.cat === "*" || x.cat === s.cat) && (canEngMajor() || !isEngKey(x.key))))
          : Bank.count(s.topics.map((k) => Bank.topic(k)).filter(Boolean));
        const pg = S.wizPage.practice === 2 ? 2 : 1;
        let wizBody = "";
        if (opened) {
          if (pg === 1) {
            wizBody = `${scopeDropdownsCard("practice")}
            <div class="wiz-nav prog-fade"><button type="button" class="btn primary big" data-act="wizgo" data-mode="practice" data-page="2">Choose Level ${ico("arrowRight", "sm")}</button></div>`;
          } else {
            wizBody = `<section class="card prog-fade"><h3 class="step-h"><b>Step 2:</b> Cognitive Level &amp; Pace</h3><p class="muted m0" style="font-size:12.5px;margin-bottom:10px">Filter cognitive demand, set session length, and shuffle answer choices.</p>${lvPills("practice")}<div class="wiz-divider"></div>${itemPaceControl("practice", availMax || 300)}<div class="wiz-divider"></div>${shuffleOptCheck("practice", "Shuffle Options", "(A–D)")}</section>
            <div class="wiz-nav prog-fade"><button type="button" class="btn" data-act="wizgo" data-mode="practice" data-page="1">← Back</button><button type="button" class="btn primary big" data-act="start" data-mode="practice"${st.ok ? "" : " disabled"}>${st.label}</button></div>`;
          }
        }
        return `${modeTabs("practice")}
          <section class="card mode-head"><h1>${t("practice_t")}</h1><p class="muted">${t("practice_d")}</p>
            ${modeSteps([
              ["Pick Scope", "Choose category and random or specific topics."],
              ["Answer & Learn", "Read why the right answer works and why wrong picks fail."],
              ["Save & Note", "Bookmark tricky items or add short study notes."],
            ])}
          </section>
          ${proceedBtn("practice")}
          ${opened ? `${flowSteps("practice", pg, rnd_)}${wizBody}` : ""}`;
      };

      VIEWS.drills = () => {
        if (!Bank.topics.length) return "";
        const s = S.setup.drills, rnd_ = (s.mode || "random") === "random", st = selectedStats("drills");
        const opened = !!S.modeStep.drills;
        const hasTopic = s.topics.length > 0 || (s.groups || []).length > 0;
        const pg = S.wizPage.drills === 2 ? 2 : 1;
        let wizBody = "";
        if (opened) {
          if (pg === 1) {
            wizBody = `${scopeDropdownsCard("drills")}
            <div class="wiz-nav prog-fade"><button type="button" class="btn primary big" data-act="wizgo" data-mode="drills" data-page="2">Choose Level ${ico("arrowRight", "sm")}</button></div>`;
          } else {
            const availMax = rnd_
              ? Bank.count(Bank.topics.filter((x) => (!s.cat || s.cat === "*" || x.cat === s.cat) && (canEngMajor() || !isEngKey(x.key))))
              : Bank.count(s.topics.map((k) => Bank.topic(k)).filter(Boolean));
            wizBody = `<section class="card prog-fade"><h3 class="step-h"><b>Step 2:</b> Cognitive Level &amp; Pace</h3><p class="muted m0" style="font-size:12.5px;margin-bottom:10px">Set cognitive level, item count, and shuffle answer choices.</p>${lvPills("drills")}<div class="wiz-divider"></div>${itemPaceControl("drills", availMax || 300)}<div class="wiz-divider"></div><label>${t("timer")}${selectNum("drills.timer", [0, 30, 45, 60, 90], s.timer, (v) => (v ? t("sec", { n: v }) : t("off")))}</label><div class="check-2col"><label class="check"><input type="checkbox" data-chg="set" data-path="drills.survival"${s.survival ? " checked" : ""}><span class="chk-txt"><b>Survival Mode</b><small>(3 Lives, Ends on 0)</small></span></label>${shuffleOptCheck("drills", "Shuffle Options", "(A–D)")}</div></section>
            <div class="wiz-nav prog-fade"><button type="button" class="btn" data-act="wizgo" data-mode="drills" data-page="1">← Back</button><button type="button" class="btn primary big" data-act="start" data-mode="drills"${st.ok ? "" : " disabled"}>${st.label}</button></div>`;
          }
        }

        return `${modeTabs("drills")}
          <section class="card mode-head"><h1>${t("drills_t")}</h1><p class="muted">${t("drills_d", { min: CFG.drill.min, max: CFG.drill.max })}</p>
            ${modeSteps([
              ["Set Pace", "Choose 10–30 items and an optional countdown timer per question."],
              ["Train Recall", "Toggle Survival Mode for a 3-life high-focus challenge."],
              ["Retry Missed", "Immediately re-drill any missed items at the end of the set."],
            ])}
          </section>
          ${proceedBtn("drills")}
          ${opened ? `${flowSteps("drills", pg, rnd_)}${wizBody}` : ""}`;
      };

      VIEWS.mock = () => {
        if (!Bank.topics.length) return "";
        const s = S.setup.mock, list = Bank.byCat(s.cat).filter((tp) => canEngMajor() || !isEngKey(tp.key));
        const opened = !!S.modeStep.mock;
        const pg = S.wizPage.mock || 1;
        let wizBody = "";
        if (opened) {
          if (pg === 1) {
            const trackHtml = s.cat === "*" && (!s.group || s.group === "*") ? `<div class="wiz-divider"></div><label>Track (mix for All categories)<select data-chg="set" data-path="mock.track"><option value="secondary"${sel(s.track || "secondary", "secondary")}>Secondary, English: 20 / 40 / 40</option><option value="elementary"${sel(s.track, "elementary")}>Elementary: GenEd 40 / ProfEd 60</option></select></label>` : "";
            wizBody = `${scopeDropdownsCard("mock", (tp) => tp.n || 0, trackHtml)}
            <div class="wiz-nav prog-fade"><button type="button" class="btn primary big" data-act="wizgo" data-mode="mock" data-page="2">Next: Review &amp; Start ${ico("arrowRight", "sm")}</button></div>`;
          } else {
            wizBody = `<section class="card prog-fade"><h3 class="step-h">2: Exam Summary</h3><div class="stats3"><div><b>${CFG.mock.items}</b><span>${t("items")}</span></div><div><b>${t("minutes", { n: CFG.mock.minutes })}</b><span>${t("time")}</span></div><div><b>${CFG.passingScore}%</b><span>${t("pass_mark")}</span></div></div><p class="muted center">${t("bank", { q: Bank.count(list) || "—", t: list.length })}</p>${shuffleOptCheck("mock")}</section>
            <div class="wiz-nav prog-fade"><button type="button" class="btn" data-act="wizgo" data-mode="mock" data-page="1">← Back</button><button type="button" class="btn primary big" data-act="start" data-mode="mock">${t("start_exam")}</button></div>`;
          }
        }
        return `${modeTabs("mock")}
          <section class="card mode-head"><h1>${t("mock_t")}</h1><p class="muted">${t("mock_rules")}</p>
            ${modeSteps([
              ["Exam Simulation", `${CFG.mock.items} TOS-balanced items with a ${CFG.mock.minutes}-minute clock.`],
              ["Flag & Navigate", "Pause anytime, flag uncertain items, and jump using the item grid."],
              ["Full Breakdown", "Submit to see pass/fail status, topic scores, and full rationales."],
            ])}
          </section>
          ${proceedBtn("mock")}
          ${opened ? `${flowSteps("mock", pg, false)}${wizBody}` : ""}`;
      };

 VIEWS.cards = () => {
        if (!Bank.topics.length) return "";
        const s = S.setup.cards, st = selectedStats("cards");
        if (s.pool === "mis") s.pool = "all";
        const opened = !!S.modeStep.cards, isSel = s.pool === "sel";
        const hasTopic = s.topics.length > 0 || (s.groups || []).length > 0;
        const pg = S.wizPage.cards === 2 ? 2 : 1;
        let wizBody = "";
        if (opened) {
          if (pg === 1) {
            wizBody = `${scopeDropdownsCard("cards", (tp) => tp.n || 0)}
            <div class="wiz-nav prog-fade"><button type="button" class="btn primary big" data-act="wizgo" data-mode="cards" data-page="2">Choose Level ${ico("arrowRight", "sm")}</button></div>`;
          } else {
            const availMax = isSel
              ? Bank.count(s.topics.map((k) => Bank.topic(k)).filter(Boolean))
              : Bank.count(Bank.topics.filter((x) => (!s.cat || s.cat === "*" || x.cat === s.cat) && (canEngMajor() || !isEngKey(x.key))));
            wizBody = `<section class="card prog-fade"><h3 class="step-h"><b>Step 2:</b> Cognitive Level &amp; Pace</h3><p class="muted m0" style="font-size:12.5px;margin-bottom:10px">Filter cognitive demand, set deck length, and shuffle options.</p>${lvPills("cards")}<div class="wiz-divider"></div>${itemPaceControl("cards", availMax || 300)}<div class="wiz-divider"></div><div class="check-2col"><label class="check"><input type="checkbox" data-chg="set" data-path="cards.unknown"${s.unknown ? " checked" : ""}><span class="chk-txt"><b>Only Unknown</b><small>(Cards I didn't know)</small></span></label>${shuffleOptCheck("cards", "Shuffle Cards", "(Random order)")}</div></section>
            <div class="wiz-nav prog-fade"><button type="button" class="btn" data-act="wizgo" data-mode="cards" data-page="1">← Back</button><button type="button" class="btn primary big" data-act="start" data-mode="cards"${st.ok ? "" : " disabled"}>${st.label}</button></div>`;
          }
        }
        return `${modeTabs("cards")}
          <section class="card mode-head"><h1>${t("cards_t")}</h1><p class="muted">${t("cards_d")}</p>
            ${modeSteps([
              ["Pick Scope", "Choose category, topic, and subtopic."],
              ["Tap to Flip", "Recall the answer first, then flip to check the answer and keyword."],
              ["Spaced Review", "Grade Again, Hard, or Got it so weak cards return sooner."],
            ])}
          </section>
          ${proceedBtn("cards")}
          ${opened ? `${flowSteps("cards", pg, !isSel)}${wizBody}` : ""}`;
      };

      /* Upgraded Search Screen (Fast IndexedDB offline lookup + highlighted matches + expandable rationales) */
      VIEWS.search = () => {
        const s = S.search, topics = Bank.topics.filter((tp) => (s.cat === "*" || tp.cat === s.cat) && (canEngMajor() || !isEngKey(tp.key)));
        const categories = Bank.cats().filter((c) => canEngMajor() || c.id !== "EngMajor");
        const targetKeys = topics.filter((tp) => s.topic === "*" || tp.key === s.topic).map((tp) => tp.key);
        const cachedCount = targetKeys.filter((k) => Bank.isCached(k)).length;
        const needle = s.query.trim();
        return `${modeTabs("search")}
          <section class="card mode-head"><h1>${t("search_questions")}</h1><p class="muted">${t("search_desc")}</p></section>
          <form class="card grid2" data-submit="searchrun">
            <label>${t("category")}<select data-chg="searchchange" data-field="cat"><option value="*"${sel(s.cat, "*")}>${t("all_cats")}</option>${categories.map((c) => `<option value="${esc(c.id)}"${sel(s.cat, c.id)}>${esc(Bank.catName(c.id))}</option>`).join("")}</select></label>
            <label>${t("topics")}<select data-chg="searchchange" data-field="topic"><option value="*"${sel(s.topic, "*")}>${t("all_topics")}</option>${topics.map((tp) => `<option value="${esc(tp.key)}"${sel(s.topic, tp.key)}>${esc(tp.label)}</option>`).join("")}</select></label>
            <label class="full-span">${t("search_questions")}<input type="search" data-search-query value="${esc(s.query)}" placeholder="${t("search_query")}" autocomplete="off"></label>
            <div class="full-span row m0">
              <button class="btn primary" style="flex:1" type="submit">${ico("search", "sm")} ${t("search_action")}</button>
              ${s.query || s.results ? `<button class="btn" type="button" data-act="searchclear">${t("clear")}</button>` : ""}
            </div>
          </form>
          <div class="search-status">
            <span class="ic-inline">${ico("download", "sm")} Offline cache: <b>${cachedCount}/${targetKeys.length}</b> topics ready</span>
            ${s.results !== null ? `<span><b>${s.results.length}</b> match${s.results.length === 1 ? "" : "es"}${s.ms ? ` (${s.ms}ms${s.offline ? " · offline" : ""})` : ""}</span>` : ""}
          </div>
          ${s.results === null
            ? `<div class="empty-state"><p>${t("search_first")}</p></div>`
            : s.results.length
              ? `${s.results.slice(0, s.shown || 25).map((q) => {
                  const rat = (q.r[q.a] || "").replace(/^\s*(correct|tama|tumpak)\s*[.:!-]\s*/i, "").trim();
                  return `<section class="card search-card">
                    <div class="row-h">${qMeta(q)}<button class="btn sm${isSaved(q.id) ? " on" : ""}" aria-pressed="${isSaved(q.id)}" data-act="saveq" data-id="${esc(q.id)}">${ico("bookmark", "sm")} ${isSaved(q.id) ? t("saved_review") : t("save_review")}</button></div>
                    <p class="qtext sm">${highlight(q.q, needle)}</p>
                    <div class="search-ans">${ico("check", "sm")} <span>${highlight(q.o[q.a], needle)}</span></div>
                    ${rat || q.kw ? `<details><summary class="link">View rationale &amp; keyword</summary>${rat ? `<div class="rat mt8">${highlight(rat, needle)}</div>` : ""}${q.kw ? `<div class="kw"><b>${t("keyword")}:</b> ${highlight(q.kw, needle)}</div>` : ""}</details>` : ""}
                  </section>`;
                }).join("")}${s.results.length > (s.shown || 25) ? `<button class="btn big mt8" data-act="searchmore">Show more results (${Math.min(s.results.length, (s.shown || 25) + 25)} of ${s.results.length})</button>` : ""}`
              : `<div class="empty-state"><p>${t("search_no_results")}</p></div>`}`;
      };
      A.searchmore = () => { S.search.shown = (S.search.shown || 25) + 25; rerender(); };
      A.searchchange = (el) => { S.search[el.dataset.field] = el.value; if (el.dataset.field === "cat") { S.search.topic = "*"; S.search.results = null; } if (el.dataset.field !== "query") rerender(); };
      A.searchclear = () => { S.search.query = ""; S.search.results = null; S.search.shown = 25; rerender(); };
      A.homeSearch = () => { S.search.query = $("[data-search-query]")?.value || ""; S.search.cat = "*"; S.search.topic = "*"; go("search"); A.searchrun(); };
      A.searchrun = async () => {
        const inp = $("[data-search-query]"); if (inp) S.search.query = inp.value;
        if (!S.search.query.trim()) return toast(t("search_first"));
        const keys = Bank.topics.filter((tp) => (S.search.cat === "*" || tp.cat === S.search.cat) && (canEngMajor() || !isEngKey(tp.key)) && (S.search.topic === "*" || tp.key === S.search.topic)).map((tp) => tp.key);
        const allLocal = keys.every((k) => Bank.isCached(k));
        const t0 = performance.now();
        const pools = await gather(keys, true); if (!pools) return;
        const needle = S.search.query.trim().toLowerCase();
        S.search.results = pools.flat().filter((q) => [q.q, q.kw, ...q.o, ...q.r].join(" ").toLowerCase().includes(needle)).slice(0, 150);
        S.search.shown = 25;
        S.search.ms = Math.max(1, Math.round(performance.now() - t0));
        S.search.offline = allLocal;
        go("search");
      };

      /* Saved Questions & Notes Manager */
      const SAVED_CACHE = { qs: [], loaded: false };
      VIEWS.saved = () => {
        const savedIds = Object.keys(Store.d.saved || {}).filter(isSaved);
        const noteIds = Object.keys(Store.d.notes || {}).filter((k) => (Store.d.notes[k] || "").trim());
        const allIds = [...new Set([...savedIds, ...noteIds])];
        if (!allIds.length) return `<section class="card mode-head"><h1>${t("saved_questions")}</h1><p class="muted">Bookmark questions or write notes during practice to review them here.</p></section><div class="empty-state"><p>${t("none_yet")}</p><a class="btn primary" href="#/practice">${t("practice_t")}</a></div>`;
        if (!SAVED_CACHE.loaded) {
          Bank.byIds(allIds).then((qs) => { SAVED_CACHE.qs = qs; SAVED_CACHE.loaded = true; if (curRoute() === "saved") view(); });
          return `<div class="center muted"><div class="spin"></div><p>${t("loading")}</p></div>`;
        }
        const qNeedle = (S.savedQuery || "").trim().toLowerCase();
        const filtered = SAVED_CACHE.qs.filter((q) => {
          const hasNote = !!(Store.d.notes?.[q.id] || "").trim();
          if (S.savedFilter === "saved" && !isSaved(q.id)) return false;
          if (S.savedFilter === "notes" && !hasNote) return false;
          if (qNeedle && ![q.q, q.o[q.a], Store.d.notes?.[q.id] || "", Bank.label(q.f)].join(" ").toLowerCase().includes(qNeedle)) return false;
          return true;
        });
        return `<section class="card mode-head"><h1>${t("saved_questions")}</h1><p class="muted">${savedIds.length} saved · ${noteIds.length} notes</p></section>
          <div class="row-h"><div class="pills">${[["all", `All (${SAVED_CACHE.qs.length})`], ["saved", `Saved (${savedIds.length})`], ["notes", `With Notes (${noteIds.length})`]].map(([k, l]) => `<button class="pill${S.savedFilter === k ? " on" : ""}" data-act="savedf" data-v="${k}">${l}</button>`).join("")}</div>${savedIds.length ? `<button class="btn primary sm" data-act="saveddrill">${t("practice_saved")}</button>` : ""}</div>
          <input type="search" data-chg="savedq" value="${esc(S.savedQuery)}" placeholder="Filter saved questions or notes…">
          ${filtered.length ? filtered.map((q) => `<section class="card"><div class="row-h">${qMeta(q)}<button class="btn sm${isSaved(q.id) ? " on" : ""}" data-act="saveq" data-id="${esc(q.id)}">${ico("bookmark", "sm")} ${isSaved(q.id) ? t("saved_review") : t("save_review")}</button></div><p class="qtext sm">${esc(q.q)}</p><p class="okc"><b>${esc(q.o[q.a])}</b></p><input type="text" data-chg="savenote" data-id="${esc(q.id)}" value="${esc(Store.d.notes?.[q.id] || "")}" placeholder="Personal study note…"></section>`).join("") : `<div class="empty-state mt12"><p>${t("search_no_results")}</p></div>`}`;
      };
      A.savedf = (el) => { S.savedFilter = el.dataset.v; rerender(); };
      A.savedq = (el) => { S.savedQuery = el.value; rerender(); };

      /* Quiz Runner */
      A.start = async (el) => {
        const mode = el.dataset.mode;
        if (mode === "practice" || mode === "drills") {
          const s = S.setup[mode];
          const pool = s.cat === "*" && !canEngMajor() ? Bank.topics.filter((x) => !isEngKey(x.key)) : Bank.byCat(s.cat);
          const keys = (s.mode || "random") === "random" ? shuffle(pool.map((x) => x.key)).slice(0, CFG.randomTopics) : s.topics;
          const pools = await gather(keys); if (!pools) return;
          const lvPool = s.lv && s.lv !== "ALL" ? pools.flat().filter((q) => q.lv === s.lv) : pools.flat();
          const n = mode === "drills" ? Math.min(CFG.drill.max, Math.max(CFG.drill.min, s.n)) : s.n;
          const qs = shuffle(lvPool).slice(0, n);
          if (qs.length < n) toast(t("only_have", { n: qs.length }));
          beginRun(mode, qs, mode === "drills" ? s.timer : 0, mode === "drills" && !!s.survival, s.shuffleOpts !== false);
        } else if (mode === "mock") startMock();
        else if (mode === "cards") startCards();
      };
      function beginRun(mode, qs, timer, survival = false, shufOpts = true) {
        if (!qs.length) return toast(t("none_yet"));
        XT.cross = false;
        S.run = { mode, items: qs.map((q) => makeItem(q, shufOpts)), shufOpts, i: 0, res: [], qStart: Date.now(), timer, done: false, flags: {}, survival, lives: survival ? 3 : null };
        S.showReview = false; S.showFlag = false; go("run");
      }
      const stopTimer = () => { clearInterval(qTimer); qTimer = null; };
      function startTimer() {
        stopTimer(); const r = S.run; if (!r || r.done || !r.timer || r.res[r.i]) return;
        const tot = r.timer * 1000;
        qTimer = setInterval(() => {
          const left = tot - (Date.now() - r.qStart);
          const b = $("#tbar"), n = $("#tnum");
          if (b) b.style.width = Math.max(0, (left / tot) * 100) + "%";
          if (n) n.textContent = Math.max(0, Math.ceil(left / 1000));
          if (left <= 0) { stopTimer(); A.pick({ dataset: { d: -1 } }); }
        }, 200);
      }

      S.whyOpen = {};
      document.addEventListener("toggle", (e) => { const id = e.target?.dataset?.why; if (id) S.whyOpen[id] = e.target.open; }, true);
      /* The other wrong options and their rationales. The picked one is already shown above, so it is left out. */
      function whyNot(it, res) {
        if (it.q.o.length > 2 && it.q.o.every((o, i) => i === it.q.a || !it.q.r?.[i])) return `<p class="muted">No explanation has been written yet for the other options.</p>`;
        const q = it.q;
        const rows = it.ord.filter((i) => i !== q.a && !(!res.ok && i === res.oi))
          .map((i) => ({ i, why: (q.r[i] || "").replace(/^\s*(incorrect|wrong|mali)\s*[.:!-]\s*/i, "").trim() }))
          .filter((x) => x.why);
        if (!rows.length) return "";
        return `<details class="why-not" data-why="${esc(q.id)}"${S.whyOpen[q.id] !== false ? " open" : ""}><summary>Why other options are incorrect (${rows.length})</summary>${rows.map((x) => `<div class="rat"><b>${esc(q.o[x.i])}</b><p>${esc(x.why)}</p></div>`).join("")}</details>`;
      }
      function feedback(it, res) {
        const q = it.q;
        const cleanRat = (txt) => (txt || "").replace(/^\s*(correct|incorrect|wrong|tama|mali|tumpak)\s*[.:!-]\s*/i, "").trim();
        const whyOk = cleanRat(q.r[q.a]);
        const whyWrong = !res.ok && res.oi >= 0 ? cleanRat(q.r[res.oi]) : "";
        const box = (cls, head, i, body = "") => `<div class="rat ${cls}"><b>${head}: ${letter(it.ord.indexOf(i))}. ${esc(q.o[i])}</b>${body}</div>`;
        return `<div id="fb" class="fb ${res.ok ? "good" : "bad"}">
          <div class="row-h"><h3 class="m0 ic-inline">${res.to ? ico("clock", "sm") + " " + t("times_up") : res.ok ? ico("check", "sm") + " " + t("correct") : ico("x", "sm") + " " + t("incorrect")}</h3><button type="button" class="link" style="font-size:12px" data-act="reportq" data-id="${esc(q.id)}">${ico("alert", "sm")} ${t("report_q")}</button></div>
          ${!res.ok && res.oi >= 0 ? box("bad", t("your_answer"), res.oi, whyWrong ? `<p>${esc(whyWrong)}</p>` : "") : ""}
          ${box("ok", t("correct_answer"), q.a, `<p>${whyOk ? esc(whyOk) : `<i>${t("no_rat")}</i>`}</p>`)}
          ${whyNot(it, res)}
          ${q.mnemonic ? `<div class="kw"><b>Memory tip:</b> ${esc(q.mnemonic.text)}${q.mnemonic.expansion ? `<br>${esc(q.mnemonic.expansion)}` : ""}</div>` : ""}
          ${q.kw ? `<div class="kw"><b>${t("keyword")}:</b> ${esc(q.kw)}</div>` : ""}
          <input type="text" data-chg="savenote" data-id="${esc(q.id)}" value="${esc(Store.d.notes?.[q.id] || "")}" placeholder="Quick note or tag…">
        </div>`;
      }

      VIEWS.run = () => {
        const r = S.run; if (!r) { go("home"); return ""; }
        if (r.done) {
          const done = r.res.filter(Boolean), c = done.filter((x) => x.ok).length, n = done.length, ms = done.reduce((s, x) => s + x.ms, 0);
          const missed = r.items.map((it, i) => ({ it, res: r.res[i] })).filter((x) => x.res && !x.res.ok);
          const flagged = r.items.map((it, i) => ({ it, res: r.res[i] || { oi: -1, ok: false } })).filter((x) => r.flags[x.it.q.id]);
          const list = (arr) => arr.map((m) => `<div class="card">${qMeta(m.it.q)}<p class="qtext sm">${esc(m.it.q.q)}</p>${feedback(m.it, m.res).replace('id="fb"', "")}</div>`).join("");
          const pbBanner = r.newPb ? `<div class="notice mt8">${ico("trophy", "sm")}<span><b>New Personal Best!</b> You beat your previous record on this drill.</span></div>` : "";
          const diagNote = r.mode === "diagnostic" ? `<section class="card mt8" style="border-color:var(--flat-accent)"><b>Diagnostic Complete!</b><p class="muted m0" style="font-size:13px">Your Weak Topics and Today’s Study Plan in <b>My Journey</b> are now personalized for you.</p><div class="row mt8"><a class="btn primary sm" href="${routeHash("progress")}">Open My Journey →</a></div></section>` : "";
          const extraCta = r.mode === "daily"
            ? `<div class="row mt8"><button class="btn accent" data-act="dailycard">${ico("share", "sm")} Story / Feed Score Card</button><button class="btn" data-act="sharedaily">${ico("copy", "sm")} Copy Text Result</button></div>`
            : r.mode === "engpreview" && !canEngMajor()
              ? `<section class="card" style="border-color:var(--flat-accent)"><div class="row-h"><div><b>Liked the English Majorship preview?</b><p class="muted m0" style="font-size:13px">Unlock all 22 topics &amp; 9,600+ items for a one-time ₱50 payment.</p></div><button class="btn primary sm" data-act="payqr">${ico("unlock", "sm")} Unlock ₱50</button></div></section>`
              : r.mode === "challenge" && r.chalRoom
                ? `<div class="row mt8"><button class="btn primary" data-act="chalback">${ico("trophy", "sm")} View Group Standings (${esc(r.chalRoom)})</button><button class="btn accent" data-act="dailycard">${ico("share", "sm")} Share Score Card</button></div>`
                : "";
          return `<h1>${r.survival && r.lives === 0 ? "Out of Lives" : r.mode === "diagnostic" ? "Diagnostic Placement Result" : r.mode === "engpreview" ? "English Majorship Preview" : r.mode === "challenge" ? `Study Group · ${esc(r.chalRoom || "")}` : t("session_summary")}</h1><div class="scorebox ${pct(c, n) >= CFG.passingScore ? "pass" : "fail"}"><b>${pct(c, n)}%</b><span>${c} / ${n}</span></div>${pbBanner}${diagNote}<div class="stats3"><div><b>${fmtDur(ms / 1000)}</b><span>${t("time")}</span></div><div><b>${n ? (ms / n / 1000).toFixed(1) + "s" : "—"}</b><span>${t("avg_item")}</span></div><div><b>${missed.length}</b><span>${t("missed")}</span></div></div>${extraCta}${missed.length ? `<button class="btn big" data-act="review">${t("review_missed")}</button>${S.showReview ? list(missed) : ""}` : ""}${flagged.length ? `<button class="btn big" data-act="reviewflag">${t("rev_flag")} (${flagged.length})</button>${S.showFlag ? list(flagged) : ""}` : ""}<div class="row three">${missed.length ? `<button class="btn" data-act="retry">${t("retry_missed")}</button>` : ""}<button class="btn primary" data-act="again">${t("new_session")}</button><a class="btn" href="#/home">${t("back_home")}</a></div>`;
        }
        const it = r.items[r.i], q = it.q, res = r.res[r.i], n = r.items.length, canHint = !res && (r.mode === "practice" || r.mode === "drills"), hinted = canHint && !!it.hinted, cut = hinted && !q.hint ? it.cut : -1;
        const pbKey = r.mode === "drills" ? (q.f || "drills") : "";
        const pb = pbKey ? Store.d.pb?.[pbKey] : null;
        const confHtml = res ? `<div class="conf-row"><span class="conf-lbl">Confidence Level</span><button type="button" class="pill${res.conf === "sure" ? " on" : ""}" data-act="tagconf" data-v="sure">Sure ✓</button><button type="button" class="pill${res.conf === "guess" ? " on" : ""}" data-act="tagconf" data-v="guess">Guessed? (Smart Review)</button></div>` : "";
        const centerHtml = r.survival ? `<span class="life-hud">${ico("heart", "sm")} ${r.lives}/3</span>` : pb ? `<span class="ghost-pb">Best: ${pb.acc}% · ${(pb.avgMs / 1000).toFixed(1)}s/q</span>` : "<span></span>";
        const extraBar = r.timer && !res ? `<div class="tline"><div class="tbar"><i id="tbar" style="width:100%"></i></div><b id="tnum">${r.timer}</b></div>` : "";
        return `${playTop({ quitAct: "quit", centerHtml, i: r.i + 1, n, qid: q.id, pctBar: (r.i / n) * 100, extraBar })}
          <section class="q-surface">${qMeta(q)}<h2 class="qtext">${esc(q.q)}</h2><div class="opts">${it.ord.map((oi, di) => {
            const isOk = res && oi === q.a, isBad = res && !isOk && res.oi === oi;
            return `<button class="opt${isOk ? " ok" : isBad ? " bad" : ""}${oi === cut || it.x?.[di] ? " cut" : ""}" data-act="pick" data-d="${di}"${res || oi === cut ? " disabled" : ""}><b>${letter(di)}</b><span>${esc(q.o[oi])}</span>${isOk ? `<span class="opt-mark" aria-hidden="true">${ico("check", "sm")}</span>` : isBad ? `<span class="opt-mark" aria-hidden="true">${ico("x", "sm")}</span>` : ""}</button>`;
          }).join("")}</div></section>
          ${canHint || res ? `<div class="run-action-row">${canHint ? `<button class="btn accent big m0" data-act="hint">${ico("bulb", "sm")} ${t(hinted ? "hide_hint" : "show_hint")}</button>` : ""}${res ? `<div class="sticky-next"><button class="btn primary big m0" data-act="next">${r.i < n - 1 ? t("next") + " " + ico("arrowRight", "sm") : t("finish")}</button></div>` : ""}</div>${hinted ? `<div class="kw"><b>${t("hint")}:</b> ${q.hint ? esc(q.hint) : t("hint_cut")}</div>` : ""}` : ""}
          ${confHtml}
          ${res ? feedback(it, res) : ""}
          ${navbar({ back: "qback", skip: "qskip", flag: "qflag", noBack: !r.i, flagged: r.flags[q.id] })}`;
      };
      A.tagconf = (el) => {
        const r = S.run; if (!r || !r.res[r.i]) return;
        const v = el.dataset.v === "guess" ? "guess" : "sure";
        r.res[r.i].conf = v;
        const q = r.items[r.i].q;
        if (v === "guess") {
          Store.d.mis[q.id] = 1;
          Store.save();
          toast("Tagged as Guessed — added to Smart Review!");
        } else {
          toast("Tagged as Sure!");
        }
        rerender();
      };
      A.hint = () => { const it = S.run?.items[S.run.i]; if (!it) return; it.hinted = !it.hinted; it.cut ??= shuffle([0, 1, 2, 3].filter((i) => i !== it.q.a))[0]; view(); };
      A.pick = (el) => {
        const r = S.run; if (!r || r.done || r.res[r.i]) return;
        const it = r.items[r.i];
        if (XT.cross) { it.x = it.x || {}; it.x[el.dataset.d] = !it.x[el.dataset.d]; return view(); }
        const d = Number(el.dataset.d), ms = Date.now() - r.qStart, oi = d >= 0 ? it.ord[d] : -1, ok = oi === it.q.a;
        r.res[r.i] = { d, oi, ok, ms, to: d < 0 };
        Store.record(it.q, ok, ms); Store.recordModeStreak(r.mode, ok);
        FX.beep(ok);
        announce(ok ? t("correct") : t("incorrect"));
        if (!ok && r.survival) {
          r.lives = Math.max(0, (r.lives ?? 3) - 1);
          if (r.lives === 0) { stopTimer(); return finishRun(); }
        }
        stopTimer(); view();
      };
      const qGo = (i) => { S.run.i = i; S.run.qStart = Date.now(); view(); window.scrollTo(0, 0); };
      A.next = () => { const r = S.run; if (!r) return; if (r.i < r.items.length - 1) qGo(r.i + 1); else { const o = nextOpen(r.res, r.i, r.items.length); if (o >= 0) qGo(o); else finishRun(); } };
      A.qback = () => { if (S.run.i > 0) qGo(S.run.i - 1); };
      A.qskip = () => { const o = nextOpen(S.run.res, S.run.i, S.run.items.length); if (o >= 0) qGo(o); else finishRun(); };
      A.qflag = () => { const id = S.run.items[S.run.i].q.id; if (S.run.flags[id]) delete S.run.flags[id]; else S.run.flags[id] = 1; rerender(); };
      A.shuf = () => { const r = S.run, o = shufOrder(r.i, r.items.length); r.items = reorder(r.items, o); r.res = reorder(r.res, o); rerender(); };
      A.quit = () => {
        const m = S.run?.mode || "drills";
        const dest = m === "mistakes" || m === "saved" ? "progress" : m === "challenge" ? "challenge" : m === "daily" || m === "smart" || m === "engpreview" ? "drills" : m;
        const answered = S.run?.res.filter(Boolean).length || 0;
        if (answered) {
          if (confirm("Exit this session and view your summary?")) finishRun();
        } else {
          S.run = null;
          go(dest);
        }
      };
      function finishRun() {
        const r = S.run; stopTimer(); r.done = true; 
        const done = r.res.filter(Boolean), c = done.filter((x) => x.ok).length, ms = done.reduce((s, x) => s + x.ms, 0);
        if (done.length) {
          Store.logSession({ m: r.mode, k: (Bank.topic(r.items[0].q.f) || {}).cat || "", n: done.length, c, ms });
          if (r.mode === "diagnostic") lsSet("let_diag_done", true);
          if (r.mode === "drills" && done.length >= 5) {
            const pbKey = r.items[0].q.f || "drills";
            const acc = pct(c, done.length), avgMs = Math.round(ms / done.length);
            Store.d.pb = Store.d.pb || {};
            const prev = Store.d.pb[pbKey];
            if (!prev || acc > prev.acc || (acc === prev.acc && avgMs < prev.avgMs)) {
              if (prev) r.newPb = true;
              Store.d.pb[pbKey] = { acc, avgMs, c, n: done.length };
              Store.save();
            }
          }
        }
        if (r.mode === "challenge" && r.chalRoom && !r.chalSubmitted) {
          r.chalSubmitted = true;
          submitChallengeScore(r.chalRoom, c, r.items.length, ms);
        }
        view();
      }
      A.review = () => { S.showReview = !S.showReview; rerender(); };
      A.reviewflag = () => { S.showFlag = !S.showFlag; rerender(); };
      A.retry = () => beginRun(S.run.mode, S.run.items.filter((_, i) => S.run.res[i] && !S.run.res[i].ok).map((x) => x.q), S.run.timer, false, S.run.shufOpts !== false);
      A.again = () => { const m = S.run?.mode || "practice"; S.run = null; go(m === "mistakes" || m === "saved" ? "progress" : m === "challenge" ? "challenge" : m === "daily" || m === "smart" || m === "engpreview" ? "home" : m); };
      A.savenote = (el) => { Store.d.notes = Store.d.notes || {}; const v = el.value.trim(); if (v) Store.d.notes[el.dataset.id] = v; else delete Store.d.notes[el.dataset.id]; SAVED_CACHE.loaded = false; Store.save(); };
      A.saveq = (el) => { const id = el.dataset.id; if (!id) return; Store.d.saved[id] = { value: !isSaved(id), t: Date.now() }; SAVED_CACHE.loaded = false; Store.save(); rerender(); };
      A.focus = () => { S.focusMode = !S.focusMode; lsSet("let_study_focus", S.focusMode); view(); };

      /* Mock Exam */
      const mLeft = () => (S.mock.paused ? S.mock.left : Math.max(0, Math.ceil((S.mock.endAt - Date.now()) / 1000)));
      function tosSample(pools, keys, want) {
        const byTopic = pools.map((arr, idx) => ({ key: keys[idx], qs: shuffle(arr) })).filter((x) => x.qs.length);
        const total = byTopic.reduce((s, x) => s + x.qs.length, 0);
        if (total <= want) return shuffle(byTopic.flatMap((x) => x.qs));
        const picked = [], leftover = [];
        byTopic.forEach((x) => {
          const share = Math.max(1, Math.round((x.qs.length / total) * want));
          picked.push(...x.qs.slice(0, share));
          leftover.push(...x.qs.slice(share));
        });
        if (picked.length > want) return shuffle(picked).slice(0, want);
        return shuffle([...picked, ...shuffle(leftover).slice(0, want - picked.length)]);
      }
      const TRACKS = { secondary: { GenEd: 0.2, ProfEd: 0.4, EngMajor: 0.4 }, elementary: { GenEd: 0.4, ProfEd: 0.6 } };
      async function startMock() {
        const { cat, track = "secondary", shuffleOpts = true } = S.setup.mock;
        if (cat === "EngMajor" && !canEngMajor()) return toast(ENG_LOCK_MSG);
        const mix = cat === "*" ? TRACKS[track] : { [cat]: 1 };
        const cats = Object.keys(mix).filter((c) => (c !== "EngMajor" || canEngMajor()) && Bank.byCat(c).length);
        const sum = cats.reduce((s, c) => s + mix[c], 0), want = CFG.mock.items;
        const plan = cats.map((c) => {
          const quota = Math.round((mix[c] / sum) * want), keys = []; let n = 0;
          for (const tp of shuffle(Bank.byCat(c))) { if (n >= quota * 2 && keys.length >= 8) break; keys.push(tp.key); n += tp.n || 0; }
          return { quota, keys };
        });
        if (!(await gather(plan.flatMap((p) => p.keys)))) return;
        let all = plan.flatMap((p) => tosSample(p.keys.map((k) => Bank.cache[k]), p.keys, p.quota));
        if (all.length < want) { const used = new Set(all.map((q) => q.id)); all.push(...shuffle(plan.flatMap((p) => p.keys.flatMap((k) => Bank.cache[k])).filter((q) => !used.has(q.id))).slice(0, want - all.length)); toast("Some categories are short, so this mix is not exact."); }
        const items = shuffle(all).slice(0, want).map((q) => makeItem(q, shuffleOpts !== false)), limit = CFG.mock.minutes * 60;
        S.mock = { id: Date.now().toString(36), cat, ids: items.map((i) => i.q.id), ord: Object.fromEntries(items.map((i) => [i.q.id, i.ord])), ans: items.map(() => -1), flag: [], i: 0, left: limit, limit, paused: false, endAt: Date.now() + limit * 1000, items };
        go("exam");
      }
      function startClock() {
        clearInterval(clockTimer); if (!S.mock || S.mock.paused) return;
        clockTimer = setInterval(() => { if (!S.mock) return clearInterval(clockTimer); const l = mLeft(), c = $("#clock"); if (c) c.textContent = fmtDur(l); if (l <= 0) { clearInterval(clockTimer); finishMock(); } }, 1000);
      }
      VIEWS.exam = () => {
        const M = S.mock; if (!M) { go("mock"); return ""; }
        const n = M.items.length, it = M.items[M.i], q = it.q, ans = M.ans.filter((x) => x >= 0).length, cur = M.ans[M.i];
        const barHtml = `<div class="exam-bar"><div id="clock" class="clock">${fmtDur(mLeft())}</div><span>${t("answered")}: ${ans}/${n}</span><div class="row"><button type="button" class="btn sm" data-act="mpause">${t("pause")}</button><button type="button" class="btn sm primary" data-act="msubmit">${t("submit")}</button></div></div>`;
        if (M.paused) return `${barHtml}<div class="card center"><h2>${t("paused")}</h2><button type="button" class="btn primary big" data-act="mplay">${t("resume")}</button></div>`;
        const gf = S.gridFilter;
        const gridIndices = M.items.map((_, i) => i).filter((i) => gf === "all" || (gf === "blank" && M.ans[i] < 0) || (gf === "flag" && M.flag.includes(i)));
        const grid = gridIndices.map((i) => `<button type="button" class="gn${M.ans[i] >= 0 ? " a" : ""}${M.flag.includes(i) ? " f" : ""}${i === M.i ? " c" : ""}" data-act="mgo" data-i="${i}">${i + 1}</button>`).join("");
        return `${playTop({ quitAct: "mquit", i: M.i + 1, n, qid: q.id, pctBar: (ans / n) * 100, extraBar: barHtml })}
          <section class="q-surface">${qMeta(q)}<h2 class="qtext">${esc(q.q)}</h2><div class="opts">${it.ord.map((oi, di) => `<button type="button" class="opt${cur === oi ? " sel" : ""}${it.x?.[di] ? " cut" : ""}" aria-pressed="${cur === oi}" data-act="mpick" data-d="${di}"><b>${letter(di)}</b><span>${esc(q.o[oi])}</span></button>`).join("")}</div></section>
          ${navbar({ back: "mprev", skip: "mskip", flag: "mflag", noBack: !M.i, flagged: M.flag.includes(M.i) })}
          <button type="button" class="btn primary big" data-act="mnext"${M.i < n - 1 ? "" : " disabled"}>${t("next")} ${ico("arrowRight", "sm")}</button>
          <button type="button" class="link" data-act="mgrid">${t("grid")} ${S.gridOpen ? "▴" : "▾"}</button>${S.gridOpen ? `<div class="pills">${[["all", t("all")], ["blank", `${t("unanswered")} (${n - ans})`], ["flag", `${t("flagged")} (${M.flag.length})`]].map(([k, l]) => `<button type="button" class="pill${gf === k ? " on" : ""}" data-act="mgfilter" data-v="${k}">${l}</button>`).join("")}</div><div class="grid-legend"><span><i class="c"></i>Current</span><span><i class="a"></i>Answered</span><span><i class="f"></i>Flagged</span><span><i></i>Unanswered</span></div><div class="ngrid">${grid || `<p class="muted">${t("none_yet")}</p>`}</div>` : ""}`;
      };
      const mMove = (d) => { S.mock.i = Math.max(0, Math.min(S.mock.items.length - 1, d)); view(); window.scrollTo(0, 0); };
      A.mpick = (el) => {
        const M = S.mock; if (!M) return;
        const it = M.items[M.i], d = Number(el.dataset.d);
        if (XT.cross) { it.x = it.x || {}; it.x[d] = !it.x[d]; return view(); }
        const oi = it.ord[d]; M.ans[M.i] = M.ans[M.i] === oi ? -1 : oi; rerender();
      };
      A.mquit = () => {
        if (!S.mock) return go("mock");
        if (confirm("Exit this Mock Exam? Unsubmitted answers will be discarded.")) { clearInterval(clockTimer); S.mock = null; go("mock"); }
      };
      A.mprev = () => mMove(S.mock.i - 1); A.mnext = () => mMove(S.mock.i + 1); A.mgo = (el) => mMove(Number(el.dataset.i));
      A.mflag = () => { const i = S.mock.flag.indexOf(S.mock.i); if (i >= 0) S.mock.flag.splice(i, 1); else S.mock.flag.push(S.mock.i); rerender(); };
      A.mgrid = () => { S.gridOpen = !S.gridOpen; rerender(); };
      A.mgfilter = (el) => { S.gridFilter = el.dataset.v; rerender(); };
      A.mskip = () => { const M = S.mock, n = M.items.length; for (let k = 1; k < n; k++) { const x = (M.i + k) % n; if (M.ans[x] < 0) return mMove(x); } if (M.i < n - 1) mMove(M.i + 1); };
      A.mshuf = () => {
        const M = S.mock, o = shufOrder(M.i, M.items.length);
        const inv = new Map(o.map((oldIdx, newIdx) => [oldIdx, newIdx]));
        M.items = reorder(M.items, o); M.ids = reorder(M.ids, o); M.ans = reorder(M.ans, o);
        M.flag = M.flag.map((oldIdx) => inv.get(oldIdx)).filter((x) => x !== undefined);
        rerender();
      };
      A.mpause = () => { S.mock.left = mLeft(); S.mock.paused = true; clearInterval(clockTimer); view(); };
      A.mplay = () => { S.mock.paused = false; S.mock.endAt = Date.now() + S.mock.left * 1000; view(); startClock(); };
      A.msubmit = () => { const un = S.mock.ans.filter((x) => x < 0).length; if (!un || confirm(t("confirm_submit", { n: un }))) finishMock(); };
      function finishMock() {
        const M = S.mock; clearInterval(clockTimer);
        const used = M.limit - mLeft(), n = M.items.length;
        const rows = M.items.map((it, i) => ({ q: it.q, it, oi: M.ans[i], ok: M.ans[i] === it.q.a, flag: M.flag.includes(i) }));
        const answered = rows.filter((r) => r.oi >= 0), c = rows.filter((r) => r.ok).length, per = answered.length ? (used * 1000) / answered.length : 0;
        answered.forEach((r) => Store.record(r.q, r.ok, per));
        const byCat = {}; rows.forEach((r) => { const k = Bank.topic(r.q.f)?.cat; (byCat[k] = byCat[k] || [0, 0])[0]++; if (r.ok) byCat[k][1]++; });
        const pass = pct(c, n) >= CFG.passingScore && (M.cat !== "*" || Object.values(byCat).every(([a, b]) => pct(b, a) >= 50));
        Store.d.mock.push({ id: M.id, t: Date.now(), k: M.cat, n, c, ms: used * 1000, p: pass });
        Store.logSession({ m: "mock", k: M.cat, n, c, ms: used * 1000 });
        S.mockRes = { rows, n, c, used, pass }; S.mock = null; S.filter = "all";
        go("mresult");
      }
      VIEWS.mresult = () => {
        const R = S.mockRes; if (!R) { go("mock"); return ""; }
        const f = S.filter, rows = R.rows.filter((r) => f === "all" || (f === "wrong" && r.oi >= 0 && !r.ok) || (f === "flag" && r.flag) || (f === "blank" && r.oi < 0));
        const byT = {}; R.rows.forEach((r) => { const k = r.q.f; byT[k] = byT[k] || [0, 0]; byT[k][0]++; if (r.ok) byT[k][1]++; });
        const topicBars = Object.entries(byT).sort((a, b) => pct(a[1][1], a[1][0]) - pct(b[1][1], b[1][0])).map(([k, [a, c]]) => bar(Bank.label(k), pct(c, a), `${c}/${a} (${pct(c, a)}%)`)).join("");
        const flabs = { all: t("all"), wrong: t("wrong"), flag: t("flagged"), blank: t("blank") };
        return `<h1>${t("mock_t")}</h1><div class="scorebox ${R.pass ? "pass" : "fail"}"><b>${pct(R.c, R.n)}%</b><span>${R.pass ? t("passed") : t("failed")} · ${R.c} / ${R.n} · ${fmtDur(R.used)}</span></div>
          <section class="card"><h3>${t("by_topic_r")}</h3><div class="scroll-box" tabindex="0">${topicBars}</div></section>
          <div class="pills">${["all", "wrong", "flag", "blank"].map((k) => `<button class="pill${f === k ? " on" : ""}" data-act="mfilter" data-v="${k}">${flabs[k]}</button>`).join("")}</div>
          ${rows.map((r) => `<div class="card">${qMeta(r.q)}<p class="qtext sm">${esc(r.q.q)}</p>${feedback(r.it, { oi: r.oi, ok: r.ok }).replace('id="fb"', "")}</div>`).join("")}
          <div class="row"><button class="btn accent" data-act="scorecard">Share score card</button><a class="btn primary" href="#/mock">${t("new_session")}</a><a class="btn" href="#/progress">${t("progress")}</a></div>`;
      };
      A.mfilter = (el) => { S.filter = el.dataset.v; rerender(); };

      /* Flashcards */
      async function startCards() {
        const s = S.setup.cards; let qs;
        if (s.pool === "mis") { loading(); qs = await Bank.byIds(Object.keys(Store.d.mis)).catch(() => []); }
        else {
          if (s.cat === "EngMajor" && !canEngMajor()) return toast(ENG_LOCK_MSG);
          const pool = Bank.byCat(s.cat).filter((tp) => canEngMajor() || !isEngKey(tp.key));
          const keys = s.pool === "sel" ? s.topics : shuffle(pool.map((x) => x.key)).slice(0, CFG.randomTopics);
          const pools = await gather(keys); if (!pools) return; qs = pools.flat();
        }
        qs = qs.filter((q) => q.lv === "LOTS");
        if (s.unknown) qs = qs.filter((q) => Store.d.fc[q.id]);
        qs = (s.shuffleOpts !== false ? shuffle(qs) : qs.slice()).sort((a, b) => (fcDue(b.id) ? 1 : 0) - (fcDue(a.id) ? 1 : 0) || fcBox(a.id) - fcBox(b.id)).slice(0, s.n);
        if (!qs.length) { toast(t("none_yet")); return route(); }
        S.cards = { qs, i: 0, flip: false, knew: 0, didnt: 0, hard: 0, miss: [], repeated: {}, flags: {} };
        go("cardrun");
      }
      VIEWS.cardrun = () => {
        const C = S.cards; if (!C) { go("cards"); return ""; }
        if (C.i >= C.qs.length) return `<h1>${t("deck_done")}</h1><div class="stats4"><div><b>${C.knew}</b><span>${t("got_it")}</span></div><div><b>${C.hard}</b><span>${t("hard_count")}</span></div><div><b>${C.didnt}</b><span>${t("again")}</span></div><div><b>${C.qs.length}</b><span>${t("cards_n")}</span></div></div><div class="row"><a class="btn primary" href="#/cards">${t("new_session")}</a><a class="btn" href="#/home">${t("back_home")}</a></div>`;
        const q = C.qs[C.i];
        const cardRat = (q.r?.[q.a] || "").replace(/^\s*(correct|tama|tumpak)\s*[.:!-]\s*/i, "").trim();
        return `${playTop({ quitHref: "#/cards", i: C.i + 1, n: C.qs.length, qid: q.id, pctBar: (C.i / C.qs.length) * 100 })}
          ${qMeta(q)}
          <div class="flipcard${C.flip ? " flipped" : ""}" data-act="flip" tabindex="0" role="button"><span class="swipe-badge left">${ico("refresh", "sm")} ${t("again")}</span><span class="swipe-badge right">${ico("check", "sm")} ${t("got_it")}</span><div class="face front"><h2 class="qtext big">${esc(q.cardFront || q.q)}</h2></div><div class="face back"><p class="fc-ans${String(q.o[q.a]).length > 60 ? " long" : ""}">${esc(q.o[q.a])}</p>${cardRat ? `<div class="fc-rat-box">${esc(cardRat)}</div>` : ""}${q.kw ? `<span class="fc-kw-chip">${esc(q.kw)}</span>` : ""}</div></div>
          <p class="fc-hint-outside">${t("flip_hint")}</p>
          ${C.flip ? `<div class="row three"><button class="btn bad" data-act="cmark" data-v="again">${ico("refresh", "sm")} ${t("again")}</button><button class="btn" data-act="cmark" data-v="hard">${t("hard")}</button><button class="btn good" data-act="cmark" data-v="1">${ico("check", "sm")} ${t("got_it")}</button></div>` : `<button class="btn primary big" data-act="flip">${t("flip")}</button>`}
          ${navbar({ back: "cback", skip: "cskip", flag: "cflag", noBack: !C.i, flagged: C.flags[q.id] })}`;
      };
      A.flip = () => { const C = S.cards, fc = $("#app .flipcard"); if (!C || !fc || C.busy) return; C.flip = !C.flip; C.busy = true; fc.classList.toggle("flipped", C.flip); setTimeout(() => { C.busy = false; if (S.cards === C) rerender(); }, 480); };
      A.cback = () => { if (!S.cards || S.cards.i <= 0) return; S.cards.i--; S.cards.flip = false; view(); };
      A.cskip = () => { if (!S.cards || !S.cards.qs[S.cards.i]) return; S.cards.i++; S.cards.flip = false; view(); };
      A.cflag = () => { const q = S.cards?.qs[S.cards.i]; if (!q) return; const id = q.id; if (S.cards.flags[id]) delete S.cards.flags[id]; else S.cards.flags[id] = 1; rerender(); };
      A.cshuf = () => { if (!S.cards || !S.cards.qs.length) return; const o = shufOrder(S.cards.i, S.cards.qs.length); S.cards.qs = reorder(S.cards.qs, o); S.cards.flip = false; rerender(); };
      A.cmark = (el) => {
        const C = S.cards, q = C?.qs[C.i], g = el.dataset.v;
        if (!C || !q) return;
        Store.touch(); setFcGrade(q.id, g);
        if (g === "1") C.knew++; else { g === "hard" ? C.hard++ : C.didnt++; C.miss.push(q); if (!C.repeated[q.id]) { C.repeated[q.id] = 1; C.qs.push(q); } }
        Store.save(); C.i++; C.flip = false; view();
      };

      /* Tabbed My Journey (Clean, uncluttered UX: Overview · Analytics · Syllabus · Study Bank · Tools) */
      function trendSVG() {
        const meta = [["GenEd", "var(--flat-accent)"], ["ProfEd", "#0EA5E9"], ["EngMajor", "#22C55E"]], pass = CFG.passingScore;
        const lines = meta.map(([id, col]) => ({ id, col, pts: Store.d.sess.filter((s) => s.k === id).slice(-10).map((s) => pct(s.c, s.n)) })).filter((s) => s.pts.length);
        if (!lines.length) return `<div class="empty-state"><p>Finish a session to see your score trend.</p></div>`;
        const avg = (a) => Math.round(a.reduce((s, v) => s + v, 0) / a.length);
        const info = lines.map((l) => { const last = l.pts.at(-1), before = l.pts.slice(0, -1), diff = before.length ? last - avg(before) : null; return { ...l, last, diff, name: Bank.catName(l.id) }; });
        const low = [...info].sort((a, b) => a.last - b.last)[0];
        const take = low.last >= pass
          ? `On track: all your latest category scores are at or above the ${pass}% passing mark.`
          : `Priority focus — ${low.name}: your latest score (${low.last}%) is ${pass - low.last} pts below the ${pass}% passing mark.`;
        const W = 360, H = 188, px = 38, pr = 14, pt = 14, pb = 26;
        const x = (k, len) => px + (len === 1 ? (W - px - pr) / 2 : (k * (W - px - pr)) / (len - 1));
        const y = (v) => pt + ((100 - v) / 100) * (H - pt - pb);
        const grid = [0, 25, 50, 100].map((v) => `<line class="grid" x1="${px}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${px - 6}" y="${y(v) + 3.5}" text-anchor="end">${v}%</text>`).join("");
        const plot = lines.map((l) => {
          const pts = l.pts.map((v, k) => `${x(k, l.pts.length).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
          return `<polyline fill="none" stroke="${l.col}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>` +
            l.pts.map((v, k) => `<circle cx="${x(k, l.pts.length).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${k === l.pts.length - 1 ? 4.5 : 3}" fill="${l.col}" stroke="var(--flat-surface)" stroke-width="1.5"><title>${esc(Bank.catName(l.id))}: ${v}%</title></circle>`).join("");
        }).join("");
        return `<div class="trend-banner ${low.last >= pass ? "ok" : "warn"}">${ico(low.last >= pass ? "check" : "target", "sm")}<span>${esc(take)}</span></div>
          <div class="trend-keys">${info.map((s) => {
            const cls = s.diff === null ? "" : s.diff > 0 ? "up" : s.diff < 0 ? "dn" : "";
            const delta = s.diff === null ? "First" : s.diff > 0 ? `▲ +${s.diff}` : s.diff < 0 ? `▼ ${s.diff}` : "— 0";
            return `<div class="trend-pill" style="--c:${s.col}"><span>${esc(s.name)}</span><b>${s.last}%</b><small class="${cls}">${delta}</small></div>`;
          }).join("")}</div>
          <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(take)}">${grid}
            <line x1="${px}" x2="${W - pr}" y1="${y(pass)}" y2="${y(pass)}" stroke="#EF4444" stroke-width="1.5" stroke-dasharray="5 4"/>
            <text class="axis" x="${px - 6}" y="${y(pass) + 3.5}" text-anchor="end" fill="#EF4444" font-weight="700">${pass}%</text>
            <text class="axis" x="${W - pr}" y="${y(pass) - 4}" text-anchor="end" fill="#EF4444">Passing mark</text>
            ${plot}
            <text class="axis" x="${px}" y="${H - 6}">Older sessions</text>
            <text class="axis" x="${W - pr}" y="${H - 6}" text-anchor="end">Latest (up to 10)</text>
          </svg>
          <p class="muted" style="font-size:12px;margin:4px 0 0">Trend delta compares your latest session against the average of earlier sessions shown.</p>`;
      }
      A.sylpick = (el) => { const s = (S.syl ||= {}), f = el.dataset.f; s[f] = el.dataset.v; if (f === "cat") { s.grp = ""; s.sub = ""; } if (f === "grp") s.sub = ""; rerender(); };
      window.sylFind = (el) => {
        const q = el.value.trim().toLowerCase(), box = el.nextElementSibling;
        if (!box) return;
        box.querySelectorAll("button").forEach((b) => { b.hidden = !!q && !b.textContent.toLowerCase().includes(q); });
        box.scrollTop = 0;
        const sl = box.dataset.pscroll ? $("#" + box.dataset.pscroll) : null;
        if (sl) sl.value = 0;
      };
      A.sylmode = (el) => { S.syl = S.syl || {}; S.syl.mode = el.dataset.v === "pick" ? "pick" : "toc"; rerender(); };
      A.diagskip = () => { lsSet("let_diag_done", true); rerender(); };
      A.diagstart = async () => {
        loading("Preparing your 15-item Diagnostic Quick-Test…");
        const gen = Bank.byCat("GenEd"), prof = Bank.byCat("ProfEd"), eng = canEngMajor() ? Bank.byCat("EngMajor") : [];
        const pickKeys = [...shuffle(gen).slice(0, 3), ...shuffle(prof).slice(0, 3), ...shuffle(eng.length ? eng : [...gen, ...prof]).slice(0, 2)].map((x) => x.key);
        const uniq = [...new Set(pickKeys)];
        const pools = await gather(uniq);
        if (!pools) return;
        const byCat = { GenEd: [], ProfEd: [], EngMajor: [] };
        pools.flat().forEach((q) => { const c = (Bank.topic(q.f) || {}).cat; if (byCat[c]) byCat[c].push(q); });
        const chosen = [
          ...shuffle(byCat.GenEd).slice(0, 5),
          ...shuffle(byCat.ProfEd).slice(0, 5),
          ...shuffle(eng.length ? byCat.EngMajor : [...byCat.GenEd.slice(5), ...byCat.ProfEd.slice(5)]).slice(0, 5),
        ].slice(0, 15);
        if (!chosen.length) { toast("Could not load diagnostic items."); return route(); }
        beginRun("diagnostic", shuffle(chosen), 0, false, true);
      };
      A.streakcard = () => {
        const d = Store.d, sk = Store.streak(), acc = pct(d.tot[1], d.tot[0]), tot = d.tot[0] || 0;
        const W = 1080, H = 1920, cv = document.createElement("canvas");
        cv.width = W; cv.height = H;
        const ctx = cv.getContext("2d");
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#0A1229"); bg.addColorStop(0.5, "#122046"); bg.addColorStop(1, "#0B132B");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(250,204,21,0.45)"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(42, 42, W - 84, H - 84, 44); ctx.stroke();
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#FACC15"; ctx.beginPath(); ctx.roundRect(W / 2 - 190, 150, 380, 74, 37); ctx.fill();
        ctx.fillStyle = "#0D1631"; ctx.font = "900 34px Inter, system-ui, sans-serif";
        ctx.fillText("TARA-LETS! BY SIR JC", W / 2, 188);
        ctx.fillStyle = "#A9B8D6"; ctx.font = "800 32px Inter, system-ui, sans-serif";
        ctx.fillText("DAILY LET REVIEW STREAK", W / 2, 340);
        ctx.fillStyle = "#FACC15"; ctx.font = "900 220px Inter, system-ui, sans-serif";
        ctx.fillText(String(sk.cur || 0), W / 2, 560);
        ctx.fillStyle = "#FFFFFF"; ctx.font = "900 56px Inter, system-ui, sans-serif";
        ctx.fillText(`DAY${sk.cur === 1 ? "" : "S"} STRONG`, W / 2, 720);
        const cards = [["ACCURACY", `${acc}%`], ["ANSWERED", tot.toLocaleString()], ["BEST STREAK", `${sk.best}d`]];
        cards.forEach(([lbl, val], i) => {
          const y = 880 + i * 195;
          ctx.fillStyle = "#162652"; ctx.strokeStyle = "#2E4687"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(110, y, W - 220, 160, 26); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#A9B8D6"; ctx.font = "800 26px Inter, system-ui, sans-serif"; ctx.fillText(lbl, W / 2, y + 48);
          ctx.fillStyle = "#FFFFFF"; ctx.font = "900 58px Inter, system-ui, sans-serif"; ctx.fillText(val, W / 2, y + 110);
        });
        ctx.fillStyle = "#FACC15"; ctx.font = "900 36px Inter, system-ui, sans-serif";
        ctx.fillText("Review Free · Offline-Ready", W / 2, 1620);
        ctx.fillStyle = "#FFFFFF"; ctx.font = "800 34px Inter, system-ui, sans-serif";
        ctx.fillText("tara-lets.online/#/join-now", W / 2, 1685);
        ctx.fillStyle = "#94A3B8"; ctx.font = "600 26px Inter, system-ui, sans-serif";
        ctx.fillText(`Future LPT · ${dayKey()}`, W / 2, 1770);
        cv.toBlob(async (blob) => {
          if (!blob) return;
          const file = new File([blob], `tara-lets-streak-day-${sk.cur || 0}.png`, { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ files: [file], title: "My TARA-LETS! Study Streak", text: `Day ${sk.cur} streak on TARA-LETS! Review free at https://tara-lets.online/#/join-now` }); return; } catch (_) { console.warn(_); }
          }
          const url = URL.createObjectURL(blob), a = document.createElement("a");
          a.href = url; a.download = file.name; a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          toast("9:16 Daily Streak Story Card downloaded!");
        }, "image/png");
      };
      A.copyref = () => {
        const refId = Cloud.uid ? Cloud.uid.slice(0, 14) : "buddy";
        const link = `https://tara-lets.online/#/join-now?ref=${encodeURIComponent(refId)}`;
        lsSet("let_ref_shared", true);
        navigator.clipboard?.writeText(link).then(() => { toast("Buddy Invite Link copied! Recruiter badge unlocked."); syncBadges(); rerender(); }).catch(() => toast(link));
      };
      function syllabusHTML(d) {
        const s = (S.syl ||= { mode: "toc" }), all = Bank.topics.filter((tp) => canEngMajor() || !isEngKey(tp.key)), name = (tp) => tp.group || tp.label;
        const mode = s.mode || "toc";
        const modeSwitch = `<div class="row-h mb12"><div class="seg" style="flex:1"><button type="button" class="pill${mode === "toc" ? " on" : ""}" data-act="sylmode" data-v="toc">4-Level TOS Table</button><button type="button" class="pill${mode === "pick" ? " on" : ""}" data-act="sylmode" data-v="pick">Quick Picker</button></div></div>`;
        if (mode === "toc") {
          const cats = [...new Set(all.map((tp) => tp.cat))];
          const tocHtml = cats.map((catId, ci) => {
            const inCat = all.filter((tp) => tp.cat === catId);
            const groups = [...new Set(inCat.map(name))].sort(azSort);
            const catItems = inCat.reduce((sum, tp) => sum + (tp.n || 0), 0);
            return `<details class="toc-cat"${ci === 0 ? " open" : ""}>
              <summary class="toc-cat-sum"><b>${esc(Bank.catName(catId))}</b><span class="chip sm">${groups.length} topics · ${catItems.toLocaleString()} items</span></summary>
              <div class="toc-cat-body">${groups.map((grp) => {
                const subs = inCat.filter((tp) => name(tp) === grp).sort((a, b) => azSort(a.label, b.label));
                const gAns = subs.reduce((acc, tp) => acc + ((d.top[tp.key] || [0])[0] || 0), 0);
                const gCor = subs.reduce((acc, tp) => acc + ((d.top[tp.key] || [0, 0])[1] || 0), 0);
                return `<details class="toc-topic">
                  <summary class="toc-topic-sum"><span>${esc(grp)}</span><span class="muted" style="font-size:12px">${subs.length} subtopic${subs.length === 1 ? "" : "s"}${gAns ? ` · ${pct(gCor, gAns)}%` : ""}</span></summary>
                  <div class="toc-sub-list">${subs.map((tp) => {
                    const [a, c] = d.top[tp.key] || [0, 0], p = pct(c, a);
                    const [cls, lab] = !a ? ["", "New"] : p < CFG.passingScore ? ["bad", `${p}%`] : ["ok", `${p}%`];
                    const cachedQs = Bank.cache[tp.key] || [];
                    const kws = [...new Set(cachedQs.map((q) => q.kw).filter(Boolean))].slice(0, 6);
                    const compText = kws.length ? kws.map((k) => `<span class="toc-kw">${esc(k)}</span>`).join("") : `<span class="muted" style="font-size:12px">${tp.n || 0} TOS-aligned LET items · Tap Drill to practice &amp; load competencies.</span>`;
                    return `<details class="toc-sub">
                      <summary class="toc-sub-sum">
                        <span class="toc-sub-name">${esc(tp.label)}</span>
                        <span class="toc-sub-meta"><span class="chip sm ${cls}">${lab}</span></span>
                      </summary>
                      <div class="toc-comp">
                        <div class="toc-comp-lbl">Detailed Learning Competencies / Key Concepts</div>
                        <div class="toc-kw-wrap">${compText}</div>
                        <div class="row m0 mt8"><button type="button" class="btn sm primary" data-act="drilltopic" data-key="${esc(tp.key)}">${t("drill_this")} (${tp.n || 0})</button></div>
                      </div>
                    </details>`;
                  }).join("")}</div>
                </details>`;
              }).join("")}</div>
            </details>`;
          }).join("");
          return `${modeSwitch}<section class="card toc-wrap"><div class="row-h mb12"><h3 class="m0">LET Table of Contents</h3><small class="muted">Category → Topic → Subtopic → Competencies</small></div><input type="search" class="subtopic-search" placeholder="Filter topics or subtopics…" oninput="(function(q){q=q.trim().toLowerCase();document.querySelectorAll('.toc-sub').forEach(el=>{const ok=!q||el.textContent.toLowerCase().includes(q);el.hidden=!ok;if(q&&ok){el.closest('.toc-topic')?.setAttribute('open','');el.closest('.toc-cat')?.setAttribute('open','');}});})(this.value)">${tocHtml}</section>`;
        }
        const cats = [...new Set(all.map((tp) => tp.cat))]; if (!cats.includes(s.cat)) s.cat = cats[0];
        const inCat = all.filter((tp) => tp.cat === s.cat), groups = [...new Set(inCat.map(name))].sort(azSort);
        if (!groups.includes(s.grp)) s.grp = groups[0];
        const inGrp = inCat.filter((tp) => name(tp) === s.grp).sort((a, b) => azSort(a.label, b.label));
        const shown = s.sub ? inGrp.filter((tp) => tp.key === s.sub) : inGrp;
        const btn = (f, v, label) => `<button type="button" class="pill${(s[f] || "") === v ? " on" : ""}" aria-pressed="${(s[f] || "") === v}" data-act="sylpick" data-f="${f}" data-v="${esc(v)}">${esc(label)}</button>`;
        const pick = (f, id, slId, title, list) => `<div class="syl-sec"><div class="syl-head"><h3>${title}</h3><small class="muted">${list.length} items · A–Z</small></div><input type="search" class="subtopic-search" placeholder="Search ${title.toLowerCase()}…" aria-label="Search ${title.toLowerCase()}" oninput="sylFind(this)"><div id="${id}" class="syl-list" data-pscroll="${slId}">${list.map(([v, l]) => btn(f, v, l)).join("")}</div>${list.length > 4 ? `<div class="slider-bar"><span>A</span><input id="${slId}" type="range" min="0" max="100" value="0" data-pslider="${id}" aria-label="Scroll ${title.toLowerCase()}"><span>Z</span></div>` : ""}</div>`;
        return `${modeSwitch}<section class="card syl">
            <div class="syl-sec"><div class="syl-head"><h3>1. Category</h3><span class="chip sm ok">${esc(Bank.catName(s.cat))}</span></div><div class="pills syl-cats">${cats.map((c) => btn("cat", c, Bank.catName(c))).join("")}</div></div>
            ${pick("grp", "sylTopics", "sylTopicsSl", "2. Topic", groups.map((g) => [g, g]))}
            ${inGrp.some((tp) => tp.group) ? pick("sub", "sylSubs", "sylSubsSl", "3. Subtopic", [["", "All subtopics"], ...inGrp.map((tp) => [tp.key, tp.label])]) : ""}
          </section>
          <section class="card"><div class="row-h"><h3>${esc(s.grp || "")}</h3><small class="muted">${shown.length} subtopic${shown.length === 1 ? "" : "s"}</small></div>${shown.map((tp) => {
            const [a, c] = d.top[tp.key] || [0, 0], p = pct(c, a);
            const [cls, lab] = !a ? ["", "Not started"] : p < CFG.passingScore ? ["bad", "Weak"] : a >= 20 ? ["ok", "Mastered"] : ["", "In progress"];
            return `<div class="rowl"><div><b>${esc(tp.label)}</b><div class="muted" style="font-size:12px">${a ? `${c}/${a} correct (${p}%)` : "No attempts yet"}</div></div><div class="row m0"><span class="chip sm ${cls}">${lab}</span><button class="btn sm primary" data-act="drilltopic" data-key="${esc(tp.key)}">${t("drill_this")}</button></div></div>`;
          }).join("")}</section>`;
      }
      A.jtab = (el) => { S.jtab = el.dataset.v; rerender(); };
      A.jtoggleall = (el) => { const open = el.dataset.open === "1"; $$(".j-page details.jacc, .j-page details.jmore").forEach((d) => { d.open = open; }); };
      VIEWS.progress = () => {
        const d = Store.d, sk = Store.streak(), xi = xpInfo(d), mis = Object.keys(d.mis), savedIds = Object.keys(d.saved || {}).filter(isSaved);
        const goal = Number(d.dailyGoal) || 10, todayN = (d.days[dayKey()] || [0])[0], left = Math.max(0, goal - todayN);
        const days7 = Array.from({ length: 7 }, (_, i) => { const dt = new Date(); dt.setDate(dt.getDate() - (6 - i)); return (d.days[dayKey(dt)] || [0])[0]; });
        const peak = Math.max(goal, ...days7), week = days7.map((n, i) => `<div title="${n}"><span>${n || ""}</span><i class="${n ? "" : "zero"}" style="height:${Math.round((n / peak) * 40)}px"></i>${new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString("en-PH", { weekday: "narrow" })}</div>`).join("");
        const acc = realReadinessScore(d), examInfo = daysUntilExam(), exam = examInfo.iso, dLeft = examInfo.days;
        const rows = Object.entries(d.top).map(([k, [a, c, ms]]) => ({ k, a, c, acc: pct(c, a), avg: a ? ms / a / 1000 : 0, label: Bank.label(k), cat: (Bank.topic(k) || {}).cat }));
        const weakRows = rows.filter((r) => r.a >= 3 && r.acc < CFG.passingScore).sort((a, b) => a.acc - b.acc).slice(0, 6);
        const cats = {}; rows.forEach((r) => { const x = cats[r.cat || "?"] || (cats[r.cat || "?"] = [0, 0]); x[0] += r.a; x[1] += r.c; });
        const todayDt = new Date(); todayDt.setHours(0, 0, 0, 0);
        const todayStr = dayKey(todayDt);
        const calStart = new Date(todayDt);
        calStart.setDate(todayDt.getDate() - todayDt.getDay() - 28);
        let active35 = 0, items35 = 0;
        const days35 = Array.from({ length: 35 }, (_, i) => {
          const dt = new Date(calStart); dt.setDate(calStart.getDate() + i);
          const dk = dayKey(dt), isFut = dt > todayDt, isToday = dk === todayStr;
          const n = isFut ? 0 : (d.days[dk] || [0])[0];
          if (n > 0) { active35++; items35 += n; }
          const cls = [isFut ? "fut" : n >= 20 ? "hi" : n > 0 ? "on" : "", isToday ? "today" : ""].filter(Boolean).join(" ");
          const tip = isFut ? dt.toDateString() : `${dt.toDateString()}: ${n} question${n === 1 ? "" : "s"}`;
          return `<i class="${cls}" title="${tip}" aria-label="${tip}"><span>${dt.getDate()}</span></i>`;
        }).join("");
        const lv = d.lv || {};
        const lvHtml = ["LOTS", "HOTS"].map((k) => { const [a, c] = lv[k] || [0, 0], p = a ? Math.round((c / a) * 100) : 0; return `<div class="lv-card ${k.toLowerCase()}"><div class="lv-top"><span>${k}</span><b>${a ? p + "%" : "—"}</b></div><div class="lv-bar"><i style="width:${a ? p : 0}%"></i></div><div class="lv-meta"><span>${k === "LOTS" ? "Remember · Apply" : "Analyze · Evaluate"}</span><span>${a} answered</span></div></div>`; }).join("");
        const cachedN = Bank.topics.filter((tp) => Bank.isCached(tp.key)).length;
        const mocks = d.mock || [], mockPassed = mocks.filter((m) => m.p).length;
        const mockHistHtml = mocks.length
          ? mocks.slice().reverse().slice(0, 12).map((m) => `<div class="rowl"><div><b>${esc(Bank.catName(m.k || "*"))}</b><div class="muted" style="font-size:12px">${new Date(m.t).toLocaleDateString()} · ${fmtDur((m.ms || 0) / 1000)}</div></div><span class="chip sm ${m.p ? "ok" : "bad"}">${pct(m.c, m.n)}% (${m.c}/${m.n})</span></div>`).join("")
          : `<div class="empty-state"><p>Take a timed 150-item mock exam to track your passing score trend.</p><a class="btn sm primary" href="#/mock">Start Mock Exam</a></div>`;

        const tabsHtml = `<div class="jtabs snap-x" role="tablist">${[
          ["overview", "Overview"],
          ["analytics", "Analytics"],
          ["map", "Syllabus"],
          ["bank", "Study Bank"],
          ["tools", "Tools"],
        ].map(([k, l]) => `<button type="button" role="tab" aria-selected="${S.jtab === k}" class="pill${S.jtab === k ? " on" : ""}" data-act="jtab" data-v="${k}">${l}</button>`).join("")}</div>`;

        const examPicker = () => {
          const presets = nextLetPresets();
          return `<div class="lx-date-row">
            ${presets.map(([val, lab]) => `<button type="button" class="pill${exam === val ? " on" : ""}" style="padding:5px 10px;font-size:12px" data-act="exampreset" data-v="${val}">${lab}</button>`).join("")}
            <input type="date" aria-label="LET exam date" value="${esc(exam)}" data-chg="examdate">
            ${examInfo.hasCustomDate ? `<button type="button" class="pill" style="padding:5px 10px;font-size:12px" data-act="clearexamdate">Reset</button>` : ""}
          </div>`;
        };

        const jCard = (title, sub, badge, body, opts = {}) => `<details class="card jacc${opts.span2 ? " span2" : ""}" open>
          <summary class="jacc-sum">
            <div class="jacc-title"><b>${title}</b>${sub ? `<small class="muted">${sub}</small>` : ""}</div>
            <div class="jacc-meta">${badge || ""}<span class="jmore-chev" aria-hidden="true">▾</span></div>
          </summary>
          <div class="jacc-body">${body}</div>
        </details>`;

        const availTopics = Bank.topics.filter((tp) => canEngMajor() || !isEngKey(tp.key));
        const availCachedN = availTopics.filter((tp) => Bank.isCached(tp.key)).length;
        const dlPct = availTopics.length ? Math.round((availCachedN / availTopics.length) * 100) : 0;
        let tabBody = "";
        if (S.jtab === "overview") {
          const readyBadge = `<span class="chip sm ${!d.tot[0] ? "" : acc >= CFG.passingScore ? "ok" : "bad"}">${acc}%</span>`;
          const goalBadge = `<span class="chip sm ${todayN >= goal ? "ok" : ""}">${Math.min(todayN, goal)}/${goal} today</span>`;
          const weakBadge = `<span class="chip sm ${weakRows.length ? "bad" : "ok"}">${weakRows.length ? `${weakRows.length} weak` : "All good"}</span>`;
          const genA = (cats.GenEd || [0])[0], profA = (cats.ProfEd || [0])[0];
          const focusCat = profA <= genA ? "ProfEd" : "GenEd";
          const topWeak = weakRows[0];
          const fcDueN = Object.keys(d.fc || {}).filter(fcDue).length;
          const step1Done = todayN >= Math.min(5, goal);
          const step2Done = todayN >= goal;
          const step3Done = todayN >= goal + 5;
          const planDoneN = [step1Done, step2Done, step3Done].filter(Boolean).length;
          const planPct = Math.round((planDoneN / 3) * 100);
          const projTotal = Math.max(0, dLeft) * goal;
          const planHtml = `<div class="plan-top">
              <div class="plan-top-meta"><b>${planDoneN === 3 ? "Today's plan complete!" : `${3 - planDoneN} step${3 - planDoneN === 1 ? "" : "s"} left today`}</b><span>${planPct}%</span></div>
              <div class="bt"><i class="${planDoneN === 3 ? "g" : "m"}" style="width:${planPct}%"></i></div>
            </div>
            <div class="plan-grid snap-x">
              <div class="plan-card${step1Done ? " done" : ""}">
                <div class="plan-card-head"><span class="plan-num">${step1Done ? "✓" : "1"}</span><span class="plan-tag">Warm Up</span></div>
                <b>${topWeak ? esc(topWeak.label) : "Daily 5 Challenge"}</b>
                <small>${topWeak ? `${topWeak.acc}% accuracy. Quick 10-item boost.` : "5 shared items to start your streak."}</small>
                ${topWeak ? `<button type="button" class="btn sm primary" data-act="drilltopic" data-key="${esc(topWeak.k)}">Drill Topic</button>` : `<button type="button" class="btn sm primary" data-act="daily5">Play Daily 5</button>`}
              </div>
              <div class="plan-card${step2Done ? " done" : ""}">
                <div class="plan-card-head"><span class="plan-num">${step2Done ? "✓" : "2"}</span><span class="plan-tag">Core Target</span></div>
                <b>${esc(Bank.catName(focusCat))} (${goal} items)</b>
                <small>${left ? `${left} more item${left === 1 ? "" : "s"} to finish today's goal.` : "Daily goal hit! Keep going."}</small>
                <button type="button" class="btn sm tonal" data-act="planstart" data-cat="${focusCat}" data-n="${goal}">Start Set</button>
              </div>
              <div class="plan-card${step3Done ? " done" : ""}">
                <div class="plan-card-head"><span class="plan-num">${step3Done ? "✓" : "3"}</span><span class="plan-tag">Recall</span></div>
                <b>LOTS Flashcards</b>
                <small>${fcDueN ? `${fcDueN} due card${fcDueN === 1 ? "" : "s"} ready for review.` : "10 quick cards to lock in terms."}</small>
                <button type="button" class="btn sm" data-act="planstart" data-cat="${focusCat}" data-mode="cards" data-n="10">Open Cards</button>
              </div>
            </div>
            <div class="plan-pace">${dLeft > 0 ? `Pace: <b>${goal} items/day</b> ≈ <b>${projTotal.toLocaleString()} items</b> across <b>${dLeft} days</b> until LET (${esc(examInfo.label)}).` : `Keep drilling daily to stay sharp for LET!`}</div>`;
          tabBody = `<div class="journey-grid">
            ${jCard("Today's Study Plan", "3 simple steps built from your goal & weak areas", `<span class="chip sm ${planDoneN === 3 ? "ok" : ""}">${planDoneN}/3 done</span>`, planHtml, { span2: true })}
            ${jCard(t("ready_t"), "Weighted from recent sessions & mock exams", readyBadge, `<div class="ready-row"><div class="ring" style="--v:${acc}"><b>${acc}%</b></div><div><p><b>${!d.tot[0] ? t("ready_none") : acc >= CFG.passingScore ? t("ready_ok", { p: CFG.passingScore }) : t("ready_gap", { n: CFG.passingScore - acc, p: CFG.passingScore })}</b></p><p class="muted" style="font-size:13px">${t("ready_note")}</p></div></div>`)}
            ${jCard(`${t("daily_goal")} &amp; Countdown`, `Target: ${examInfo.label}`, goalBadge, `<div class="lx-simple"><div class="row-h"><span class="muted" style="font-size:13px">Daily target</span><select aria-label="Daily target" data-chg="goal">${[5, 10, 20, 30, 50].map((n) => `<option value="${n}"${sel(goal, n)}>${n} items/day</option>`).join("")}</select></div>${bar(t("daily_goal"), Math.min(100, pct(Math.min(todayN, goal), goal)), `${Math.min(todayN, goal)}/${goal}`)}<div class="lx-count-row"><div class="lx-count-num"><b>${dLeft < 0 ? "0" : dLeft}</b><span>${dLeft < 0 ? "Exam date passed" : dLeft === 0 ? "Exam day!" : `day${dLeft === 1 ? "" : "s"} until LET (${esc(examInfo.label)})`}</span></div></div>${examPicker()}</div>`)}
            ${jCard(t("weak"), `Topics below ${CFG.passingScore}% (min. 3 answers)`, weakBadge, weakRows.length ? weakRows.map((r) => `<div class="rowl"><div><b>${esc(r.label)}</b><div class="muted" style="font-size:12px">${r.c}/${r.a} (${r.acc}%)</div></div><button class="btn sm primary" data-act="drilltopic" data-key="${esc(r.k)}">${t("drill_this")}</button></div>`).join("") : `<div class="empty-state"><p>${rows.length ? "No weak topics below passing mark." : "Complete a practice set or drill to detect weak topics."}</p><a class="btn sm primary" href="#/fast-drills">${t("drills_t")}</a></div>`, { span2: true })}
          </div>`;
        } else if (S.jtab === "analytics") {
          const calBody = `<div class="cal-wrap">
              <div class="cal-head"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
              <div class="cal">${days35}</div>
              <div class="cal-legend"><span><i></i>0</span><span><i class="on"></i>1–19</span><span><i class="hi"></i>20+</span><span><i class="today-dot"></i>Today</span></div>
            </div>`;
          tabBody = `<div class="journey-grid j-analytics">
            ${jCard(t("trend"), "Last 10 sessions vs. passing mark", `<span class="chip sm">${(d.sess || []).length} sessions</span>`, trendSVG())}
            ${jCard("Study Calendar (5 weeks)", `${items35} answered in 5 weeks`, `<span class="chip sm ${active35 ? "ok" : ""}">${active35} active day${active35 === 1 ? "" : "s"}</span>`, calBody)}
            ${jCard(t("by_cat"), "Accuracy per LET component", "", `<div class="cat-gauges snap-x">${[["GenEd", "var(--flat-accent)"], ["ProfEd", "#38BDF8"], ["EngMajor", "#4ADE80"]].map(([id, col]) => { const [a, c] = cats[id] || [0, 0], p = pct(c, a); return `<div class="cat-gauge" style="--gp:${a ? p : 0};--gc:${col}"><div class="cat-ring"><b>${a ? p + "%" : "—"}</b></div><div class="cat-meta"><b>${esc(Bank.catName(id))}</b><small>${a ? `${c}/${a}` : t("none_yet")}</small></div></div>`; }).join("")}</div>`)}
            ${jCard("LOTS vs HOTS", "Recall vs. higher-order accuracy", "", `<div class="lv-grid">${lvHtml}</div>`)}
            ${jCard(t("by_topic"), "Lowest to highest accuracy", `<span class="chip sm">${rows.length} topics</span>`, rows.length ? `<div class="scroll-box snap-y">${rows.sort((a, b) => a.acc - b.acc).map((r) => bar(r.label, r.acc, `${r.c}/${r.a} (${r.acc}%)`)).join("")}</div>` : `<div class="empty-state"><p>Answer questions in Fast Drills or Practice to unlock your topic breakdown.</p><a class="btn sm primary" href="#/fast-drills">Start Fast Drills</a></div>`)}
            ${jCard(t("mock_hist"), "Timed mock scores & pass status", mocks.length ? `<span class="chip sm ${mockPassed ? "ok" : ""}">${mockPassed}/${mocks.length} passed</span>` : `<span class="chip sm">0 mocks</span>`, `<div class="scroll-box snap-y">${mockHistHtml}</div>`)}
          </div>`;
        } else if (S.jtab === "map") {
          tabBody = syllabusHTML(d);
        } else if (S.jtab === "bank") {
          const dlBusy = !!DL_STATE.busy;
          const dlCur = dlBusy ? DL_STATE.done : availCachedN;
          const dlTot = dlBusy ? DL_STATE.total : availTopics.length;
          const dlNowPct = dlTot ? Math.round((dlCur / dlTot) * 100) : 0;
          tabBody = `<div class="journey-grid">
            ${jCard(t("mistakes_bank"), t("mis_desc", { n: CFG.mistakeStreakToClear }), `<span class="chip sm ${mis.length ? "bad" : "ok"}">${mis.length} items</span>`, mis.length ? `<div class="row"><button class="btn primary" data-act="misdrill">${t("practice_mis")}</button><button class="btn" data-act="printsheet">${ico("printer", "sm")} Print Cheat-Sheet</button></div>` : `<div class="empty-state"><p>No mistakes queued yet. Missed items appear here automatically.</p></div>`)}
            ${jCard(t("saved_questions"), "Bookmarked items & personal study notes", `<span class="chip sm">${savedIds.length} saved</span>`, `<div class="row">${savedIds.length ? `<button class="btn primary" data-act="saveddrill">${t("practice_saved")}</button>` : ""}<a class="btn" href="#/saved-notes">${ico("bookmark", "sm")} Manage Saved &amp; Notes</a><button class="btn" data-act="printsheet">${ico("printer", "sm")} Cheat-Sheet</button></div>`)}
            ${jCard("Offline Bank Status", "1-tap download to study with zero mobile data", `<span class="chip sm ${availCachedN === availTopics.length ? "ok" : ""}" id="dlBadge">${availCachedN}/${availTopics.length} cached</span>`, `<div class="dl-prog"><div class="dl-prog-top"><span id="dlStatus">${dlBusy ? `Downloading ${dlCur}/${dlTot} topics…` : availCachedN === availTopics.length ? "All available topics saved offline!" : `${availCachedN} of ${availTopics.length} topics saved on this device (${dlPct}%)`}</span><span id="dlPct">${dlNowPct}%</span></div><div class="dl-track"><i id="dlBar" style="width:${dlNowPct}%"></i></div></div><div class="row-h" style="margin-bottom:8px"><small class="muted">Lightweight 2-worker download.</small>${dlBusy ? `<button class="btn sm bad" data-act="stopoffline">Stop</button>` : `<button class="btn sm primary" data-act="cacheoffline"${availCachedN === availTopics.length ? " disabled" : ""}>${ico("download", "sm")} Download All Offline</button>`}</div><div class="offline-list snap-y">${availTopics.map((tp) => `<div class="offline-item${Bank.isCached(tp.key) ? " cached" : ""}"><span>${esc(tp.label)}</span><b>${Bank.isCached(tp.key) ? "Cached" : "Online"}</b></div>`).join("")}</div>`, { span2: true })}
          </div>`;
        } else {
          const hcOn = !!lsGet("let_hc", false), dysOn = !!lsGet("let_dys", false);
          tabBody = `<div class="journey-grid">
            ${jCard("Focus &amp; Audio", "Pomodoro timer, sound feedback, ambient noise, and reminders", "", `<div class="jtools">
              <button type="button" class="tool-btn${X2.timer ? " active" : ""}" data-act="timer"><b>${ico("clock", "sm")} ${X2.timer ? "Stop timer" : "25-min timer"}</b><span>Pomodoro focus countdown with a 5-minute break alert.</span></button>
              <button type="button" class="tool-btn${FX.on ? " active" : ""}" data-act="sfx"><b>${ico(FX.on ? "volume" : "mute", "sm")} Sound: ${FX.on ? "On" : "Off"}</b><span>Audio tones and haptics when answering questions.</span></button>
              <button type="button" class="tool-btn${FX.ambient ? " active" : ""}" data-act="noise"><b>${ico("cloud", "sm")} Noise: ${FX.ambient ? "On" : "Off"}</b><span>Soft ambient brown noise to block distractions.</span></button>
              <button type="button" class="tool-btn" data-act="ics"><b>${ico("calendar", "sm")} Reminders</b><span>Export a daily .ics calendar reminder until exam day.</span></button>
            </div>`, { span2: true })}
            ${jCard("Reading &amp; Accessibility", "Visual contrast, comfortable spacing, hotkeys, and printable cheat-sheets", "", `<div class="jtools">
              <button type="button" class="tool-btn${hcOn ? " active" : ""}" data-act="pref" data-k="let_hc"><b>${ico("contrast", "sm")} High contrast${hcOn ? " (On)" : ""}</b><span>Boost visual contrast for sharper text readability.</span></button>
              <button type="button" class="tool-btn${dysOn ? " active" : ""}" data-act="pref" data-k="let_dys"><b>${ico("type", "sm")} Easy-read${dysOn ? " (On)" : ""}</b><span>Wider letter and line spacing for comfortable reading.</span></button>
              <button type="button" class="tool-btn" data-act="shortcuts"><b>${ico("keyboard", "sm")} Shortcuts</b><span>View keyboard hotkeys for faster desktop review.</span></button>
              <button type="button" class="tool-btn" data-act="printsheet"><b>${ico("printer", "sm")} Printable Cheat-Sheets</b><span>Print Mistakes, Saved &amp; Notes, or any Topic cleanly.</span></button>
            </div>`, { span2: true })}
            ${jCard("Invite Study Buddies &amp; Share Streak", "Share your invite link to unlock the Study Buddy Recruiter badge or post your 9:16 Streak Card", "", `<div class="jtools">
              <button type="button" class="tool-btn" data-act="copyref"><b>${ico("copy", "sm")} Copy Buddy Invite Link</b><span>Share your personal link (tara-lets.online/#/join-now) to recruit classmates.</span></button>
              <button type="button" class="tool-btn" data-act="streakcard"><b>${ico("share", "sm")} Share Daily Streak Card (9:16)</b><span>Download a clean FB/IG Story card showing your ${sk.cur}d streak &amp; accuracy.</span></button>
            </div>`, { span2: true })}
            ${jCard("Backup &amp; App Data", "Offline download, progress backups, cache refresh, and release notes", "", `<div class="jtools">
              <button type="button" class="tool-btn" data-act="cacheoffline"><b>${ico("download", "sm")} Download All Offline</b><span>Save ${availTopics.length - availCachedN > 0 ? `${availTopics.length - availCachedN} remaining topics` : "all topics"} for zero-data review.</span></button>
              <label class="tool-btn"><b>${ico("upload", "sm")} Import backup</b><span>Restore your saved progress from a .json backup file.</span><input type="file" accept=".json" data-chg="imp" hidden></label>
              <button type="button" class="tool-btn" data-act="forceupdate"><b>${ico("refresh", "sm")} Clear cache</b><span>Refresh offline question files and reload latest updates.</span></button>
              <button type="button" class="tool-btn" data-act="welcome"><b>${ico("sparkles", "sm")} What’s new</b><span>See the latest features and study modes in TARA-LETS!.</span></button>
            </div>`, { span2: true })}
          </div>
          <section class="journey-save"><div><b>${Cloud.uid ? `Cloud Save · ${esc(Cloud.user?.email || "")}` : t("guest_note")}</b></div><div class="journey-save-actions">${Cloud.uid ? `<button class="btn sm primary" data-act="sync">${t("sync_now")}</button>` : Cloud.enabled() ? `<button class="btn sm primary" data-act="signin">${t("signin")}</button>` : ""}<button class="btn sm" data-act="export">${t("export_data")}</button><button class="btn sm bad" data-act="reset">${t("reset")}</button></div></section>`;
        }

        const badgeList = getBadges(), unlockedBadges = badgeList.filter((x) => x.on).length;
        syncBadges();
        if (Cloud.uid && !BADGES_CACHE.at) loadAdminBadges().then(() => { if (curRoute() === "progress" && renderAdminBadges(Cloud.uid)) rerender(); });
        const myAdmBadges = Cloud.uid ? renderAdminBadges(Cloud.uid) : "";
        return `<div class="j-page"><header class="jhero">
            <div class="jhero-top">
              <div><h1>${t("prog_t")}</h1><p>${left ? `${left} more to reach today’s goal of ${goal}.` : "Today’s goal is complete."}</p>${myAdmBadges ? `<div class="adm-badges-wrap">${myAdmBadges}</div>` : ""}</div>
            </div>
            <div class="jhero-actions jhero-actions-3">
              <button type="button" class="btn accent sm" data-act="smartdaily">${ico("drills", "sm")} Smart Review</button>
              <button type="button" class="btn sm badges-btn" data-act="badges">${ico("trophy", "sm")} Badges &amp; Milestones <span id="jBadgeCnt" class="badges-cnt">${unlockedBadges}/${badgeList.length}</span></button>
              <button type="button" class="btn sm" data-act="leaderboard">${ico("flame", "sm")} Ranks</button>
            </div>
            <div class="xp-bar"><div class="xp-top"><b>${xi.rank}</b><span>${xi.xp} XP</span></div><div class="xp-track"><i style="width:${xi.pct}%"></i></div></div>
            <div class="jweek snap-x">${week}</div>
            <p class="jhelp">The strip shows your last 7 days: the letter is the weekday, the number is how many questions you answered. <b>Smart Review</b> builds a short set from your missed, due and weak items.</p>
          </header>
          <div class="chips jhero-chips">
            <span class="chip sm ${sk.freezeLeft ? "ok" : ""}">❄ Streak Freeze: ${sk.frozen ? "Protected today!" : sk.freezeLeft ? "Ready (1/wk)" : "Used this week"}</span>
            <button type="button" class="chip sm" style="cursor:pointer" data-act="streakcard">${ico("share", "sm")} Share Streak Card</button>
          </div>
          <div class="stats4 snap-x">
<div><b>${d.tot[0]}</b><span>${t("answers")}</span></div><div><b>${pct(d.tot[1], d.tot[0])}%</b><span>${t("accuracy")}</span></div><div><b>${d.tot[0] ? (d.tot[2] / d.tot[0] / 1000).toFixed(1) + "s" : "—"}</b><span>${t("avg_time")}</span></div><div><b>${sk.cur}</b><span>${t("streak")} · ${t("best")} ${sk.best}</span></div></div>
          ${tabsHtml}
          ${S.jtab !== "map" ? `<div class="jacc-bar"><span class="jacc-bar-tip">All cards open · Tap any header to toggle</span><div class="jacc-seg" role="group" aria-label="Expand or collapse all cards"><button type="button" class="jacc-ctl" data-act="jtoggleall" data-open="1">Expand all</button><button type="button" class="jacc-ctl" data-act="jtoggleall" data-open="0">Collapse all</button></div></div>` : ""}
          ${tabBody}</div>`;
      };

      /* SECTION 6: EXTRAS, SMART SESSION, REPORTS & COMMUNITIES (CHAT + ANNOUNCEMENTS) */
      const FX = {
        ctx: null, noise: null, on: !!lsGet("let_sfx", true), ambient: false,
        ensure() { if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); return this.ctx; },
        beep(ok) {
          if (!this.on) return; const ctx = this.ensure(); if (!ctx) return;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = "sine"; o.frequency.value = ok ? 660 : 240;
          g.gain.setValueAtTime(0.05, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
          o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.15);
          navigator.vibrate?.(ok ? 15 : [25, 25, 25]);
        },
        toggleNoise() {
          const ctx = this.ensure(); if (!ctx) return toast("Audio not supported.");
          if (this.ambient && this.noise) { this.noise.stop(); this.noise = null; this.ambient = false; return rerender(); }
          const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
          let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; data[i] = ((last + 0.02 * w) / 1.02) * 0.18; last = data[i]; }
          const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(ctx.destination); src.start();
          this.noise = src; this.ambient = true; rerender();
        },
      };
      A.sfx = () => { FX.on = !FX.on; lsSet("let_sfx", FX.on); rerender(); };
      A.noise = () => FX.toggleNoise();
      A.examdate = (el) => { Store.d.examDate = el.value || ""; Store.save(); rerender(); };
      A.exampreset = (el) => { Store.d.examDate = el.dataset.v || ""; Store.save(); rerender(); };
      A.examdatepart = (el) => {
        const now = new Date(), cur = Store.d.examDate ? Store.d.examDate.split("-").map(Number) : [now.getFullYear(), now.getMonth() + 1, 15];
        let [y, m, d] = cur;
        const v = Number(el.value);
        if (!v) return;
        if (el.dataset.part === "y") y = v;
        if (el.dataset.part === "m") m = v;
        if (el.dataset.part === "d") d = v;
        const maxD = new Date(y, m, 0).getDate();
        d = Math.min(d, maxD);
        Store.d.examDate = `${y}-${pad(m)}-${pad(d)}`;
        Store.save(); rerender();
      };
      A.clearexamdate = () => { Store.d.examDate = ""; Store.save(); rerender(); };
      A.pref = (el) => { lsSet(el.dataset.k, !lsGet(el.dataset.k, false)); view(); };
      A.xmode = () => { XT.cross = !XT.cross; view(); };
      A.qsize = (el) => { lsSet("let_qs", Math.min(1.5, Math.max(0.9, lsGet("let_qs", 1) + Number(el.dataset.v)))); view(); };
      /* Free Offline-First Browser TTS (Prefers Philippine English en-PH / Filipino fil-PH voices) */
      const TTS = {
        speaking: false,
        onState: null,
        voices() {
          try { return window.speechSynthesis ? speechSynthesis.getVoices() || [] : []; }
          catch (_) { return []; }
        },
        isPhVoice(v) {
          if (!v) return false;
          const lang = String(v.lang || "").toLowerCase();
          const name = String(v.name || "").toLowerCase();
          return lang.startsWith("en-ph") || lang.startsWith("fil") || lang.startsWith("tl") || /philippines|filipino|tagalog|\brosa\b|\bangelo\b|\bblessica\b/.test(name);
        },
        pickVoice() {
          const all = this.voices();
          if (!all.length) return null;
          const saved = lsGet("let_tts_voice", "");
          if (saved) {
            const hit = all.find((v) => v.voiceURI === saved || v.name === saved);
            if (hit) return hit;
          }
          const score = (v) => {
            const l = String(v.lang || "").toLowerCase(), n = String(v.name || "").toLowerCase();
            let s = 0;
            if (l.startsWith("en-ph")) s += 100;
            else if (l.startsWith("fil") || l.startsWith("tl")) s += 85;
            else if (/philippines|filipino|tagalog|\brosa\b|\bangelo\b|\bblessica\b/.test(n)) s += 80;
            else if (l.startsWith("en-sg") || l.startsWith("en-us") || l.startsWith("en-gb")) s += 40;
            else if (l.startsWith("en")) s += 30;
            if (/natural|neural|online|google|microsoft/.test(n)) s += 10;
            return s;
          };
          return all.slice().sort((a, b) => score(b) - score(a))[0] || null;
        },
        rate() {
          const r = Number(lsGet("let_tts_rate", 1.7));
          return Number.isFinite(r) && r >= 0.7 && r <= 2.0 ? r : 1.7;
        },
        setRate(r) { lsSet("let_tts_rate", Math.max(0.75, Math.min(2.0, Number(r) || 1.7))); },
        setVoice(uri) { if (uri) lsSet("let_tts_voice", uri); else lsDel("let_tts_voice"); },
        cleanText(raw) {
          return String(raw || "")
            .replace(/₱\s*(\d[\d,.]*)/g, "$1 pesos")
            .replace(/\bPHP\s*(\d[\d,.]*)/gi, "$1 pesos")
            .replace(/\^2|²/g, " squared")
            .replace(/\^3|³/g, " cubed")
            .replace(/√\s*/g, "square root of ")
            .replace(/÷/g, " divided by ")
            .replace(/×/g, " times ")
            .replace(/≠/g, " not equal to ")
            .replace(/≤/g, " less than or equal to ")
            .replace(/≥/g, " greater than or equal to ")
            .replace(/\bLOTS\b/g, "lower order thinking")
            .replace(/\bHOTS\b/g, "higher order thinking")
            .replace(/_{3,}/g, " blank ")
            .replace(/\s+/g, " ")
            .trim();
        },
        syncUI() {
          const qb = $("#quizSpeakBtn");
          if (qb) {
            qb.classList.toggle("on", this.speaking);
            qb.setAttribute("aria-pressed", String(this.speaking));
            qb.innerHTML = `${ico(this.speaking ? "stop" : "volume", "sm")} ${this.speaking ? "Stop audio" : "Read aloud"}`;
          }
        },
        runId: 0,
        timer: 0,
        stop() {
          this.runId++;
          clearTimeout(this.timer);
          if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) {
            try { speechSynthesis.cancel(); } catch (_) { console.warn(_); }
          }
          this.speaking = false;
          this.onState?.(false);
          this.onState = null;
          this.syncUI();
        },
        chunks(text, max = 180) {
          const out = [];
          let cur = "";
          for (const sentence of text.match(/[^.!?;]+[.!?;]*\s*/g) || [text]) {
            const words = (sentence.length > max ? sentence.split(/\s+/) : [sentence.trim()]).filter(Boolean);
            for (let w of words) {
              if (cur && cur.length + w.length + 1 > max) { out.push(cur); cur = ""; }
              while (w.length > max) { out.push(w.slice(0, max)); w = w.slice(max); }
              cur = cur ? cur + " " + w : w;
            }
          }
          if (cur) out.push(cur);
          return out;
        },
        speak(raw, onState) {
          if (!window.speechSynthesis) return toast("Text-to-speech is not supported in this browser.");
          const text = this.cleanText(raw);
          if (!text) return;
          const busy = speechSynthesis.speaking || speechSynthesis.pending;
          this.stop();
          const run = this.runId, parts = this.chunks(text), v = this.pickVoice();
          let i = 0;
          const next = () => {
            if (run !== this.runId) return;
            if (i >= parts.length) return this.stop();
            const u = new SpeechSynthesisUtterance(parts[i++]);
            if (v) { u.voice = v; u.lang = v.lang || "en-PH"; }
            else u.lang = "en-PH";
            u.rate = this.rate();
            u.pitch = 1;
            u.onend = next;
            u.onerror = () => { if (run === this.runId) this.stop(); };
            this.current = u; // keep a reference so Chrome does not drop the end event
            speechSynthesis.speak(u);
          };
          this.speaking = true;
          this.onState = onState || null;
          this.onState?.(true);
          this.syncUI();
          // Chrome needs a short gap after cancel(). Otherwise speak at once, inside the tap (iOS).
          if (busy) this.timer = setTimeout(next, 70);
          else next();
        },
        toggle(raw, onState) {
          if (this.speaking) { this.stop(); return false; }
          this.speak(raw, onState);
          return true;
        },
        buildQuizText() {
          const fc = $("#app .flipcard");
          if (fc) {
            const face = fc.classList.contains("flipped") ? fc.querySelector(".back") : fc.querySelector(".front");
            return (face?.innerText || fc.innerText || "").trim();
          }
          const qEl = $("#app .qtext");
          const opts = $$("#app .opt").map((el) => {
            const ltr = el.querySelector("b")?.textContent?.trim() || "";
            const txt = el.querySelector("span")?.textContent?.trim() || el.innerText.replace(/^[A-D]\s*/, "").trim();
            return ltr ? `Option ${ltr}. ${txt}` : txt;
          });
          const rat = $("#app .fb .rat.ok, #app .rat")?.innerText?.trim() || "";
          return [qEl?.innerText?.trim() || "", ...opts, rat].filter(Boolean).join(". ");
        },
        buildPresentText(it, cards, revealed) {
          if (!it) return "";
          if (cards) return revealed ? `Answer: ${it.q.cardBack || it.q.o[it.q.a]}. ${it.q.kw ? "Keyword: " + it.q.kw : ""}` : (it.q.cardFront || it.q.q);
          const opts = it.ord.map((o, k) => `Option ${"ABCD"[k]}. ${it.q.o[o]}`);
          const parts = [it.q.q, ...opts];
          if (revealed) {
            const ansLtr = "ABCD"[it.ord.indexOf(it.q.a)];
            const cleanRat = (it.q.r[it.q.a] || "").replace(/^\s*(correct|tama|tumpak)\s*[.:!-]\s*/i, "").trim();
            parts.push(`Correct answer: Option ${ansLtr}, ${it.q.o[it.q.a]}.`);
            if (cleanRat) parts.push(cleanRat);
          }
          return parts.join(". ");
        },
      };
      if (window.speechSynthesis && "onvoiceschanged" in speechSynthesis) {
        speechSynthesis.onvoiceschanged = () => { if (TTS.speaking) TTS.syncUI(); };
      }
      A.speak = () => TTS.toggle(TTS.buildQuizText());
      A.ttsrate = (el) => { TTS.setRate(Number(el.dataset.v)); A.ttsopts(); if (["run", "exam", "tfrun", "cardrun"].includes(curRoute())) { const b = $('[data-act="ttsopts"]'); if (b) b.innerHTML = `${ico("sliders", "sm")} Voice (${TTS.rate()}×)`; } };
      A.ttsvoice = (el) => { TTS.setVoice(el.value || ""); toast(el.value ? "Voice updated." : "Auto Filipino / PH English voice enabled."); };
      A.ttstest = () => TTS.speak("Tara, let's review! Which principle of curriculum design focuses on the logical sequencing of topics from simple to complex? Option A, Articulation. Option B, Continuity.");
      A.ttsopts = () => {
        const voices = TTS.voices();
        const ph = voices.filter((v) => TTS.isPhVoice(v));
        const en = voices.filter((v) => !TTS.isPhVoice(v) && /^en\b/i.test(v.lang || ""));
        const saved = lsGet("let_tts_voice", "");
        const picked = TTS.pickVoice();
        const rate = TTS.rate();
        const opt = (v, tag) => `<option value="${esc(v.voiceURI)}"${saved === v.voiceURI || saved === v.name ? " selected" : ""}>${tag ? tag + " · " : ""}${esc(v.name)} (${esc(v.lang)})</option>`;
        modal("Read Aloud Voice (Filipino / PH English)", `
          <div class="tts-opt-grid">
            <div class="tts-voice-badge">${ico("volume", "sm")} Active: ${esc(picked ? `${picked.name} (${picked.lang})` : "Browser default (en-PH)")}</div>
            <label>Voice
              <select data-chg="ttsvoice">
                <option value=""${!saved ? " selected" : ""}>Auto — Prefer Filipino / Philippine English (en-PH)</option>
                ${ph.length ? `<optgroup label="Philippine English &amp; Filipino">${ph.map((v) => opt(v, "PH")).join("")}</optgroup>` : ""}
                ${en.length ? `<optgroup label="Other English Voices">${en.slice(0, 24).map((v) => opt(v, "")).join("")}</optgroup>` : ""}
              </select>
            </label>
            <div>
              <span style="display:block;font-weight:700;font-size:13.5px;margin-bottom:6px">Reading Speed</span>
              <div class="tts-rate-row">
                ${[1, 1.4, 1.7, 2].map((r) => `<button type="button" class="pill${Math.abs(rate - r) < 0.02 ? " on" : ""}" style="justify-content:center" data-act="ttsrate" data-v="${r}">${r}×</button>`).join("")}
              </div>
            </div>
            <p class="muted m0" style="font-size:12px">Uses your device’s free built-in voice (works offline, zero API cost). For the most natural Filipino-accent English, use Microsoft Edge (Rosa / Angelo en-PH) or Android/Chrome Filipino voices.</p>
            <div class="row">
              <button type="button" class="btn primary" data-act="ttstest">${ico("volume", "sm")} Test Voice</button>
              <button type="button" class="btn" data-act="mclose">Done</button>
            </div>
          </div>
        `);
      };

      function updateTimerPill() {
        let p = $("#topTimerPill");
        if (X2.timer && X2.end > Date.now()) {
          if (!p) { $(".top-in .tools")?.insertAdjacentHTML("afterbegin", `<button id="topTimerPill" class="timer-pill" data-act="timer"></button>`); p = $("#topTimerPill"); }
          if (p) p.innerHTML = `${ico("clock", "sm")} ${fmtDur((X2.end - Date.now()) / 1000)}`;
        } else if (p) p.remove();
      }
      A.timer = () => {
        if (X2.timer) { clearInterval(X2.timer); X2.timer = 0; updateTimerPill(); toast("Timer stopped."); return view(); }
        X2.end = Date.now() + 25 * 60000;
        X2.timer = setInterval(() => {
          updateTimerPill();
          if (Date.now() < X2.end) return;
          clearInterval(X2.timer); X2.timer = 0; updateTimerPill();
          navigator.vibrate?.([200, 100, 200]);
          modal("Focus Complete", `<p>Time for a 5-minute break.</p><button class="btn primary" data-act="mclose">OK</button>`);
        }, 1000);
        updateTimerPill(); toast("25-min focus timer started."); view();
      };

      A.ics = () => { const exam = daysUntilExam().iso.replaceAll("-", ""); const today = dayKey().replaceAll("-", ""); dloadText("let-study.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", `DTSTART:${today}T190000`, "DURATION:PT30M", `RRULE:FREQ=DAILY;UNTIL=${exam}T235959`, "SUMMARY:TARA-LETS review", "END:VEVENT", "END:VCALENDAR"].join("\r\n"), "text/calendar"); };
      A.imp = async (el) => {
        const file = el.files?.[0];
        if (!file) return;
        if (file.size === 0) return toast("The selected backup file is empty.");
        if (file.size > 2 * 1024 * 1024) return toast("Backup file is too large (max 2 MB).");
        if (!/\.json$/i.test(file.name) && file.type && !/json/i.test(file.type)) return toast("Please choose a valid .json backup file.");
        try {
          const d = JSON.parse(await file.text(), (k, v) => (k === "__proto__" || k === "constructor" || k === "prototype" ? undefined : v));
          const isObj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
          if (!isObj(d) || !Array.isArray(d.tot) || d.tot.length < 3 || !d.tot.slice(0, 3).every((v) => typeof v === "number" && Number.isFinite(v) && v >= 0)) throw 0;
          const base = Store.blank();
          for (const k of ["top", "lv", "wrong", "days", "mis", "fc", "fcMeta", "saved", "notes", "modeStreak"]) {
            if (!isObj(d[k])) d[k] = base[k];
          }
          for (const k of ["sess", "mock"]) if (!Array.isArray(d[k])) d[k] = base[k];
          if (!confirm("Replace progress with backup?")) return;
          Store.d = Object.assign(base, d, { tot: d.tot.slice(0, 3) }); Store.save(true); view(); toast("Backup imported.");
        } catch (_) { toast("Invalid backup file. Export a fresh backup from My Journey."); }
      };
      A.export = () => dloadText("let-progress-" + dayKey() + ".json", JSON.stringify(Store.d, null, 1), "application/json");
      A.reset = () => { if (!confirm(t("confirm_reset"))) return; Store.d = Store.blank(); Store.save(true); rerender(); };
      A.misdrill = async () => { loading(); const qs = shuffle(await Bank.byIds(Object.keys(Store.d.mis)).catch(() => [])).slice(0, CFG.drill.max); if (!qs.length) { toast(t("none_yet")); return route(); } beginRun("mistakes", qs, 0); };
      A.saveddrill = async () => { loading(); const qs = shuffle(await Bank.byIds(Object.keys(Store.d.saved || {}).filter(isSaved)).catch(() => [])); if (!qs.length) { toast(t("none_yet")); return route(); } beginRun("saved", qs, 0); };
      A.drilltopic = async (el) => { const k = el.dataset.key; const pools = await gather([k]); if (!pools) return; beginRun("drills", shuffle(pools.flat()).slice(0, 15), 0); };

      A.smartdaily = async () => {
        loading("Building your Smart Review session…");
        const picked = new Map();
        const misIds = shuffle(Object.keys(Store.d.mis || {})).slice(0, 6);
        if (misIds.length) (await Bank.byIds(misIds).catch(() => [])).forEach((q) => picked.set(q.id, q));
        const weakKeys = Object.entries(Store.d.top || {}).filter(([, [a, c]]) => a >= 2 && pct(c, a) < CFG.passingScore).sort((a, b) => pct(a[1][1], a[1][0]) - pct(b[1][1], b[1][0])).map(([k]) => k).filter((k) => Bank.topic(k) && (canEngMajor() || !isEngKey(k))).slice(0, 2);
        const randomKeys = shuffle(Bank.topics.filter((tp) => canEngMajor() || !isEngKey(tp.key)).map((tp) => tp.key)).slice(0, 3);
        const keys = [...new Set([...weakKeys, ...randomKeys])];
        if (keys.length) {
          const pools = await gather(keys);
          if (pools) shuffle(pools.flat()).forEach((q) => { if (picked.size < 15) picked.set(q.id, q); });
        }
        const qs = shuffle([...picked.values()]).slice(0, 15);
        if (!qs.length) { toast(t("none_yet")); return route(); }
        beginRun("smart", qs, 0);
      };


      
      const DL_STATE = { busy: false, cancel: false, done: 0, total: 0 };
      A.stopoffline = () => { if (DL_STATE.busy) { DL_STATE.cancel = true; toast("Stopping offline download…"); } };
      A.cacheoffline = async () => {
        if (DL_STATE.busy) return;
        const avail = Bank.topics.filter((tp) => canEngMajor() || !isEngKey(tp.key));
        const missing = avail.filter((tp) => !Bank.isCached(tp.key));
        if (!missing.length) return toast("All available topics are already cached offline!");
        if (navigator.connection?.saveData && !confirm(`Data Saver is on. Download ${missing.length} topics for offline review?`)) return;
        DL_STATE.busy = true; DL_STATE.cancel = false;
        DL_STATE.total = avail.length; DL_STATE.done = avail.length - missing.length;
        if (curRoute() === "progress" && S.jtab === "bank") rerender();
        else toast(`Downloading ${missing.length} topics in background…`);
        const queue = missing.map((tp) => tp.key);
        const updateUi = () => {
          const p = DL_STATE.total ? Math.round((DL_STATE.done / DL_STATE.total) * 100) : 0;
          const st = $("#dlStatus"), barEl = $("#dlBar"), pctEl = $("#dlPct"), bdg = $("#dlBadge");
          if (st) st.textContent = DL_STATE.cancel ? "Stopped." : `Downloading ${DL_STATE.done}/${DL_STATE.total} topics…`;
          if (barEl) barEl.style.width = p + "%";
          if (pctEl) pctEl.textContent = p + "%";
          if (bdg) bdg.textContent = `${DL_STATE.done}/${DL_STATE.total} cached`;
        };
        const worker = async () => {
          while (queue.length && !DL_STATE.cancel) {
            const k = queue.shift();
            await Bank.load(k).catch(console.warn);
            DL_STATE.done++;
            updateUi();
          }
        };
        await Promise.all([worker(), worker()]);
        const stopped = DL_STATE.cancel;
        DL_STATE.busy = false; DL_STATE.cancel = false;
        toast(stopped ? "Offline download paused." : "All topics saved for offline review!");
        if (curRoute() === "progress") rerender();
      };
      A.planstart = async (el) => {
        const cat = el.dataset.cat || "GenEd", mode = el.dataset.mode || "drills", n = Number(el.dataset.n) || 10;
        if (mode === "cards") {
          S.setup.cards.cat = cat; S.setup.cards.pool = "all"; S.setup.cards.n = n; savePrefs();
          return startCards();
        }
        const pool = Bank.byCat(cat).filter((tp) => canEngMajor() || !isEngKey(tp.key));
        const keys = shuffle(pool.map((x) => x.key)).slice(0, Math.min(4, pool.length));
        const pools = await gather(keys); if (!pools) return;
        beginRun("drills", shuffle(pools.flat()).slice(0, n), 0);
      };
      A.engpreview = async () => {
        closeModal();
        const allEng = Bank.byCat("EngMajor"), sample = allEng.filter((x) => x.file === "EngMajor/1-High-Yield-Set-EngMajor/Curriculum-Materials-and-EdTech.tsv");
        const engTopics = canEngMajor() || !sample.length ? allEng : sample;
        if (!engTopics.length) return toast("English Majorship sample not available right now.");
        loading("Loading 10-item English Majorship preview…");
        try {
          const tp = engTopics[Math.floor(Math.random() * engTopics.length)];
          let qs = Bank.cache[tp.key];
          if (!qs) {
            const r = await Bank.fetchSafe("data/" + tp.file.split("/").map(encodeURIComponent).join("/") + (tp.h ? `?v=${tp.h}` : ""), {}, 2, 20000);
            if (!r.ok) throw new Error("HTTP " + r.status);
            qs = Bank.applyFixes(toQuestions(parseTsv(await r.text()), tp.key).qs);
          }
          const sample10 = shuffle(qs).slice(0, 10);
          if (!sample10.length) { toast("No sample items found."); return route(); }
          beginRun("engpreview", sample10, 0);
        } catch (_) { toast("Could not load preview. Check your connection."); route(); }
      };
      A.printsheet = () => {
        const misN = Object.keys(Store.d.mis || {}).length;
        const savN = Object.keys(Store.d.saved || {}).filter(isSaved).length;
        const topics = Bank.topics.filter((tp) => canEngMajor() || !isEngKey(tp.key));
        modal("Printable Cheat-Sheet", `<form class="itsm-edit-grid" data-submit="printsheetgo">
          <label>Source
            <select id="psSource" data-chg="pssrc">
              <option value="mis">Mistakes Bank (${misN} items)</option>
              <option value="saved">Saved &amp; Notes (${savN} items)</option>
              <option value="topic">Specific Topic…</option>
            </select>
          </label>
          <label id="psTopicWrap" hidden>Pick Topic
            <select id="psTopic">${topics.map((tp) => `<option value="${esc(tp.key)}">${esc(Bank.catName(tp.cat))} · ${esc(tp.label)}</option>`).join("")}</select>
          </label>
          <label class="check"><input type="checkbox" id="psRat" checked><span>Include rationales &amp; keywords</span></label>
          <div class="row mt8"><button type="submit" class="btn primary">${ico("printer", "sm")} Prepare Print Sheet</button><button type="button" class="btn" data-act="mclose">${t("close")}</button></div>
        </form>`);
      };
      A.pssrc = (el) => { const w = $("#psTopicWrap"); if (w) w.hidden = el.value !== "topic"; };
      A.printsheetgo = async () => {
        const src = $("#psSource")?.value || "mis", topicKey = $("#psTopic")?.value || "", showRat = !!$("#psRat")?.checked;
        closeModal(); loading("Preparing printable cheat-sheet…");
        let qs = [], heading = "TARA-LETS! Study Cheat-Sheet";
        try {
          if (src === "mis") {
            const ids = Object.keys(Store.d.mis || {}).slice(0, 80);
            qs = ids.length ? await Bank.byIds(ids) : [];
            heading = `Mistakes Bank Cheat-Sheet (${qs.length} items)`;
          } else if (src === "saved") {
            const ids = Object.keys(Store.d.saved || {}).filter(isSaved).slice(0, 80);
            qs = ids.length ? await Bank.byIds(ids) : [];
            heading = `Saved & Notes Cheat-Sheet (${qs.length} items)`;
          } else if (topicKey) {
            qs = (await Bank.load(topicKey)).slice(0, 60);
            heading = `${Bank.label(topicKey)} — Study Sheet (${qs.length} items)`;
          }
        } catch (_) { console.warn(_); }
        if (!qs.length) { toast("No items found for that source yet."); return route(); }
        const notes = Store.d.notes || {};
        $("#app").innerHTML = `<div class="print-bar no-print"><b>${esc(heading)}</b><div class="row m0"><button type="button" class="btn sm primary" onclick="window.print()">${ico("printer", "sm")} Print / Save PDF</button><button type="button" class="btn sm" data-act="printback">Back to App</button></div></div>
          <h1>${esc(heading)}</h1><p class="muted" style="font-size:12px">Generated on ${new Date().toLocaleDateString()} · TARA-LETS! by Sir JC (tara-lets.online)</p>
          ${qs.map((q, i) => {
            const rat = (q.r?.[q.a] || "").replace(/^\s*(correct|tama|tumpak)\s*[.:!-]\s*/i, "").trim();
            const note = notes[q.id] || "";
            return `<article class="print-sheet-item"><b>${i + 1}. ${esc(q.q)}</b><p class="okc"><b>Answer:</b> ${esc(q.o[q.a])}</p>${showRat && rat ? `<p>${esc(rat)}</p>` : ""}${showRat && q.kw ? `<p class="muted"><b>Keyword:</b> ${esc(q.kw)}</p>` : ""}${note ? `<p><b>My Note:</b> ${esc(note)}</p>` : ""}</article>`;
          }).join("")}`;
        setTimeout(() => window.print(), 250);
      };
      A.printback = () => route();
      A.qotd = async () => {
        const list = Bank.topics.filter((x) => !isEngKey(x.key)), day = Math.floor(Date.now() / 864e5), tp = list[day % list.length];
        if (!tp) { XT._qotdLoading = false; return; }
        try {
          const qs = await Bank.load(tp.key);
          XT.qotd = qs[day % qs.length];
          XT.qotdPick = -1;
          if (curRoute() === "home") rerender();
        } catch (_) { console.warn(_); }
        finally { XT._qotdLoading = false; }
      };
      A.qotdpick = (el) => {
        if (!XT.qotd || (typeof XT.qotdPick === "number" && XT.qotdPick >= 0)) return;
        const pick = Number(el.dataset.i);
        XT.qotdPick = pick;
        const ok = pick === XT.qotd.a;
        FX.beep(ok);
        Store.record(XT.qotd, ok, 5000);
        rerender();
      };
      async function ensureQotd() {
        if (XT.qotd) return XT.qotd;
        const list = Bank.topics.filter((x) => !isEngKey(x.key));
        if (!list.length) return null;
        const day = Math.floor(Date.now() / 864e5), tp = list[day % list.length];
        const qs = await Bank.load(tp.key);
        XT.qotd = qs[day % qs.length] || null;
        return XT.qotd;
      }
      function wrapCanvasLines(ctx, text, maxWidth) {
        const words = String(text || "").split(/\s+/).filter(Boolean), lines = [];
        let line = "";
        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width <= maxWidth) line = test;
          else { if (line) lines.push(line); line = w; }
        }
        if (line) lines.push(line);
        return lines;
      }
      const qotdUsedGet = () => lsGet("let_qotd_used", []);
      const qotdMarkUsed = (id) => { if (!id) return; const a = qotdUsedGet(); if (!a.includes(id)) { a.push(id); lsSet("let_qotd_used", a); } };
      const isLotsQ = (q) => !!q && String(q.lv || "").toUpperCase() === "LOTS";
      async function pickFreshQotd(forceNext = false) {
        const used = new Set(qotdUsedGet());
        if (!forceNext && isLotsQ(XT.qotd) && !used.has(XT.qotd.id)) return XT.qotd;
        const list = shuffle(Bank.topics.filter((x) => !isEngKey(x.key)));
        let fallbackLots = null;
        for (const tp of list) {
          const qs = await Bank.load(tp.key).catch(() => []);
          const lots = qs.filter(isLotsQ);
          if (!lots.length) continue;
          if (!fallbackLots) fallbackLots = lots[Math.floor(Math.random() * lots.length)];
          const fresh = lots.filter((q) => !used.has(q.id) && q.id !== XT.qotd?.id);
          if (fresh.length) { XT.qotd = fresh[Math.floor(Math.random() * fresh.length)]; return XT.qotd; }
        }
        if (fallbackLots) { XT.qotd = fallbackLots; return XT.qotd; }
        return null;
      }
      function qotdMetaParts(q) {
        const tp = Bank.topic(q.f);
        const cat = tp ? Bank.catName(tp.cat) : "General Review";
        const topic = tp?.group || tp?.label || q.f;
        const sub = (tp?.group && tp?.label && tp.label !== tp.group) ? tp.label : (q.sub || "");
        return { cat, topic, sub };
      }
      function downloadCanvasPng(cv, filename) {
        cv.toBlob((b) => {
          if (!b) return;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(b);
          a.download = filename;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1200);
          toast(`Downloaded ${filename}`);
        }, "image/png");
      }
      A.daily5 = async () => { const pool = Bank.topics.filter((x) => !isEngKey(x.key)); if (!pool.length) return; const seed = dayNum(dayKey()), keys = [...new Set([0, 1, 2, 3, 4].map((i) => pool[(seed + i * 7) % pool.length].key))]; const pools = await gather(keys); if (!pools) return; const all = pools.flat(), picked = Array.from({ length: Math.min(5, all.length) }, (_, i) => all[(seed * 3 + i * 11) % all.length]); beginRun("daily", [...new Map(picked.map((q) => [q.id, q])).values()], 0); };
      A.sharedaily = () => { const r = S.run; if (!r) return; const grid = r.res.filter(Boolean).map((x) => (x.ok ? "[O]" : "[X]")).join(" "), c = r.res.filter((x) => x?.ok).length; const txt = `TARA-LETS! Daily ${dayKey()} — ${c}/${r.res.filter(Boolean).length}\n${grid}`; navigator.clipboard?.writeText(txt).then(() => toast("Daily result copied!")).catch(() => toast(txt)); };
      A.printmissed = async () => { const ids = Object.keys(Store.d.mis || {}); if (!ids.length) return toast("No missed items."); loading(); const qs = await Bank.byIds(ids.slice(0, 60)).catch(() => []); if (!qs.length) return route(); $("#app").innerHTML = `<h1>Mistakes Bank — Printable Sheet</h1>${qs.map((q, i) => `<section class="card"><b>${i + 1}. ${esc(q.q)}</b><p class="okc"><b>Answer:</b> ${esc(q.o[q.a])}</p><p class="muted">${esc((q.r[q.a] || q.kw || "").replace(/^correct[.:]\s*/i, ""))}</p></section>`).join("")}`; setTimeout(() => window.print(), 250); };
      A.forceupdate = async () => { await IDB.clear(); if ("caches" in window) await Promise.all((await caches.keys()).map((n) => caches.delete(n))); if ("serviceWorker" in navigator) await Promise.all((await navigator.serviceWorker.getRegistrations()).map((r) => r.unregister())); location.reload(); };
      A.shortcuts = () => modal("Keyboard Shortcuts", `<div class="acct-box"><ul class="acct-list"><li><b>1–4</b> or <b>A–D</b>: Pick an option</li><li><b>Enter / Space / Right Arrow</b>: Next / Flip</li><li><b>F</b>: Flag in Mock Exam</li><li><b>[ / ]</b>: Previous / Next in Mock Exam</li><li><b>Esc</b>: Close dialog</li><li><b>?</b>: Open this guide</li></ul></div><button class="btn primary" data-act="mclose">${t("close")}</button>`);

      /* Fixed Welcome Modal: proper block spacing so titles & descriptions never stick together */
      A.welcome = () => modal("Welcome to TARA-LETS!", `<div class="welcome-modal">
        <span class="welcome-badge">${ico("sparkles", "sm")} What’s New</span>
        <div class="welcome-grid">
          <div class="welcome-item"><b>${ico("gear", "sm")} Practice Test</b><span>Wrong and right rationales shown immediately after every item.</span></div>
          <div class="welcome-item"><b>${ico("drills", "sm")} Fast Drills</b><span>Quick 10–30 item sets with optional timer and Survival Mode.</span></div>
          <div class="welcome-item"><b>${ico("hourglass", "sm")} Mock Exam</b><span>150-item TOS-balanced timed exam with item grid and topic breakdown.</span></div>
          <div class="welcome-item"><b>${ico("cards", "sm")} Flashcards</b><span>LOTS-only recall deck with spaced repetition and swipe grading.</span></div>
        </div>
        <div class="welcome-new"><b>Recent updates:</b> Faster offline search via IndexedDB, tabbed My Journey analytics, Saved &amp; Notes manager, and 24-hour community chat.</div>
        <button class="btn primary big m0" data-act="mclose">Got it, let’s review</button>
      </div>`);

      const privacyMarkup = () => `<div class="priv-wrap">
        <div class="priv-hero">
          <div class="priv-hero-ic">${ico("shield", "sm")}</div>
          <div>
            <b>Your study data stays yours</b>
            <span>No ads, no third-party tracking, and we never sell your personal data.</span>
          </div>
        </div>
        <div class="priv-grid">
          <div class="priv-card">
            <b>${ico("download", "sm")} Local-First Mode</b>
            <span>Review without signing in. Your scores, notes, and streaks stay saved on this device.</span>
          </div>
          <div class="priv-card">
            <b>${ico("cloud", "sm")} Google Sign-In</b>
            <span>Optional sync stores your name, email, and progress securely in Firebase across devices.</span>
          </div>
          <div class="priv-card">
            <b>${ico("clock", "sm")} 24-Hour Chat</b>
            <span>Community messages automatically expire after 24 hours and are moderated by admins.</span>
          </div>
          <div class="priv-card">
            <b>${ico("alert", "sm")} Question Reports</b>
            <span>Submitted reports are only used to fix answer keys, typos, or unclear rationales.</span>
          </div>
        </div>
        <div class="priv-foot">
          <span>Everyday the page posts Question of the Day drills you can comment to answer.</span>
          <a class="btn sm primary" href="https://www.facebook.com/taraletsbysirjc?utm_source=taralets_app&utm_medium=web&utm_campaign=privacy_box" target="_blank" rel="noopener noreferrer">Follow FB</a>
        </div>
      </div>`;
      const isOptedOut = () => lsGet("let_optout_analytics", false) === true;
      const syncCookieBar = () => { const b = $("#cookieBar"); if (b) b.hidden = !!lsGet("let_consent", ""); };
      A.consent = (el) => {
        const v = el.dataset.v === "essential" ? "essential" : "all";
        lsSet("let_consent", v);
        lsSet("let_optout_analytics", v === "essential");
        syncCookieBar();
        toast(v === "essential" ? "Saved: Essential storage only." : "Preferences saved.");
      };
      A.toggleoptout = () => {
        const next = !isOptedOut();
        lsSet("let_optout_analytics", next);
        lsSet("let_consent", next ? "essential" : "all");
        syncCookieBar();
        toast(next ? "Cloud stats opt-out enabled." : "Cloud stats sync enabled.");
        A.cookies();
      };
      A.privacy = () => modal("Privacy Policy (RA 10173)", `<div class="legal-doc">
        ${privacyMarkup()}
        <h4>Data We Collect (Only What Is Needed)</h4>
        <ul>
          <li><b>Guest mode:</b> Zero personal data collected. Scores, notes, and streaks remain on your device.</li>
          <li><b>Optional Google Sign-In:</b> Name, email, Google UID, and study progress stored via Google Firebase for cross-device sync.</li>
          <li><b>Optional EngMajor Unlock:</b> Payment method and reference number solely to verify your ₱50 access request.</li>
        </ul>
        <h4>Your Rights under the Philippine Data Privacy Act (RA 10173)</h4>
        <p>You may export your data anytime (My Journey → Tools → Backup JSON), clear local data on your device, opt out of cloud stats sync, or request deletion of your cloud record by emailing <a href="mailto:john.sicad.dela.cruz@gmail.com">john.sicad.dela.cruz@gmail.com</a>.</p>
        <h4>Third-Party Services &amp; Assets</h4>
        <p>No advertising networks, ad pixels, or third-party tracking embeds are used. Firebase is loaded only when cloud sync, reports, or chat are used. All UI icons and branding graphics are original TARA-LETS! assets.</p>
        <div class="row mt8"><button type="button" class="btn sm" data-act="toggleoptout">${isOptedOut() ? "Cloud Stats: Opted Out (Turn On)" : "Opt Out of Cloud Stats"}</button><button type="button" class="btn primary sm" data-act="mclose">${t("close")}</button></div>
      </div>`);
      A.terms = () => modal("Terms of Service", `<div class="legal-doc">
        <h4>Educational Use &amp; PRC Non-Affiliation</h4>
        <p><b>TARA-LETS! by Sir JC</b> is an independent educational reviewer created in the Philippines. It is <b>not affiliated with, endorsed by, or officially connected to the Professional Regulation Commission (PRC)</b> or the Board for Professional Teachers.</p>
        <h4>No Exam Pass Guarantee</h4>
        <p>Practice items, mock exams, and rationales are study aids provided “as-is.” Completing drills or passing mock exams does not guarantee a passing score on the official Licensure Examination for Teachers (LET / LEPT).</p>
        <h4>Acceptable Use &amp; Intellectual Property</h4>
        <p>Review materials are for personal, non-commercial study. Do not scrape, resell, or redistribute question banks. Community chat messages expire after 24 hours and may be moderated or muted for spam or abusive conduct.</p>
        <h4>Operator &amp; Contact</h4>
        <p>Operated by Sir JC (Philippines) · Contact: <a href="mailto:john.sicad.dela.cruz@gmail.com">john.sicad.dela.cruz@gmail.com</a></p>
        <button type="button" class="btn primary mt8" data-act="mclose">${t("close")}</button>
      </div>`);
      A.cookies = () => modal("Cookie &amp; Storage Policy", `<div class="legal-doc">
        <h4>Zero Advertising Cookies</h4>
        <p>TARA-LETS! does not set advertising, cross-site tracking, or marketing cookies.</p>
        <h4>Essential Browser Storage</h4>
        <ul>
          <li><b>localStorage:</b> Saves your study progress, theme, language, and privacy preferences.</li>
          <li><b>IndexedDB &amp; Service Worker Cache:</b> Caches question banks so you can review offline.</li>
          <li><b>Firebase Auth Session:</b> Used only if you choose to sign in with Google.</li>
        </ul>
        <h4>Analytics &amp; Cloud Stats Opt-Out</h4>
        <p>Current setting: <b>${isOptedOut() ? "Essential Only (Cloud stats opted out)" : "Standard (Cloud sync enabled when signed in)"}</b>.</p>
        <div class="row mt8"><button type="button" class="btn sm" data-act="toggleoptout">${isOptedOut() ? "Enable Cloud Stats Sync" : "Switch to Essential Only"}</button><button type="button" class="btn primary sm" data-act="mclose">${t("close")}</button></div>
      </div>`);
      A.refund = () => modal("Refund Policy", `<div class="legal-doc">
        <h4>Free Core Reviewer</h4>
        <p>GenEd, ProfEd, Fast Drills, Practice Tests, Mock Exams, and Flashcards are free to use.</p>
        <h4>Optional EngMajor Digital Access (₱50)</h4>
        <ul>
          <li><b>Eligible for Full Refund:</b> Duplicate payments, accidental overpayments, or access requests not activated within 7 days of valid payment submission.</li>
          <li><b>Digital Access Activation:</b> Once EngMajor digital content has been unlocked and accessed, the one-time ₱50 fee is non-refundable unless the service is defective, in accordance with Philippine consumer protection rules (RA 7394).</li>
        </ul>
        <h4>How to Request a Refund</h4>
        <p>Email <a href="mailto:john.sicad.dela.cruz@gmail.com">john.sicad.dela.cruz@gmail.com</a> within 7 days with your payment reference number, payment method, and account UID.</p>
        <button type="button" class="btn primary mt8" data-act="mclose">${t("close")}</button>
      </div>`);

      /* Report a Question */
      A.reportq = (el) => {
        const qid = el.dataset.id;
        modal("Report Question Issue", `<form data-submit="submitreport" data-id="${esc(qid)}"><label>Issue Type<select id="repType"><option>Wrong answer key</option><option>Typo / grammar error</option><option>Unclear or missing rationale</option><option>Duplicate question</option></select></label><label class="mt8">Details (optional)<textarea id="repNote" rows="3" maxlength="400" placeholder="Briefly explain the issue…"></textarea></label><label class="check mt8"><input type="checkbox" required><span>I consent to submitting this report to improve the question bank (see Privacy Policy).</span></label><div class="row"><button class="btn primary" type="submit">Submit Report</button><button type="button" class="btn" data-act="mclose">${t("close")}</button></div></form>`);
      };
      A.submitreport = async (form) => {
        if (A._repBusy) return;
        const fb = Cloud.fb || (await Cloud.init());
        if (!fb) return toast("Reporting needs internet.");
        if (!Cloud.uid) return toast("Please sign in to send a report.");
        A._repBusy = true;
        try {
          const report = {
            qid: String(form.dataset.id || "").slice(0, 120),
            type: String($("#repType")?.value || "Other").slice(0, 80),
            note: String($("#repNote")?.value || "").trim().slice(0, 500),
            uid: Cloud.uid,
            email: Cloud.verifiedEmail(),
            at: Date.now(),
            status: "open",
          };
          // a taken slot is refused by the rules, so try a few
          for (let n = 0; ; n++) {
            try { await fb.F.setDoc(fb.F.doc(fb.db, "reports", `${Cloud.uid}_${Math.floor(Math.random() * 50)}`), report); break; } catch (e) { if (n >= 7) throw e; }
          }
          closeModal(); toast("Report submitted. Thank you!");
        } catch (e) { toast("Could not submit report: " + (e.code || e.message)); }
        finally { A._repBusy = false; }
      };

      /* Upgraded Leaderboard / Ranks (Gmail Avatars + Streak / Top Scorer / Road to LPT + Stage & Gap Card) */
      const RK = { tab: "streak", rows: [] };
      function rkStageInfo(ans, power) {
        const stages = [
          { min: 0, idx: 1, name: "Starter", next: 100 },
          { min: 100, idx: 2, name: "Builder", next: 500 },
          { min: 500, idx: 3, name: "Contender", next: 2000 },
          { min: 2000, idx: 4, name: "Topnotcher", next: 5000 },
          { min: 5000, idx: 5, name: "LPT Ready", next: 10000 },
        ];
        let cur = stages[0];
        for (const s of stages) if (ans >= s.min) cur = s;
        const span = Math.max(1, cur.next - cur.min);
        const prog = cur.idx === 5 ? 100 : Math.min(100, Math.round(((ans - cur.min) / span) * 100));
        return { ...cur, prog, leftNext: Math.max(0, cur.next - ans), power };
      }
      function rkAvatarHtml(photo, name, cls = "rk-ava") {
        const init = esc(((name || "R").trim()[0] || "R").toUpperCase());
        const safeUrl = photo && /^https:\/\//i.test(photo) ? photo : "";
        return safeUrl
          ? `<div class="${cls}"><img src="${esc(safeUrl)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" alt="" onerror="this.remove();this.parentNode.querySelector('span').hidden=false"><span hidden>${init}</span></div>`
          : `<div class="${cls}"><span>${init}</span></div>`;
      }
      function renderRanksModal() {
        const tab = RK.tab;
        const totalBank = Math.max(1, Bank.count(Bank.topics) || 20153);
        let list = RK.rows.map((r) => {
          const a = Number(r.a) || 0, c = Number(r.c) || 0;
          const accN = a ? pct(c, a) : (Number(r.acc) || 0);
          const powerN = typeof r.power === "number" ? r.power : calcPower(r);
          const pctDone = Math.min(100, Math.round((a / totalBank) * 1000) / 10);
          return { ...r, a, c, streakN: Number(r.streak) || 0, accN, powerN, pctDone };
        });
        if (tab === "streak") {
          list.sort((a, b) => b.streakN - a.streakN || b.powerN - a.powerN);
        } else if (tab === "scorer") {
          list.sort((a, b) => b.powerN - a.powerN || b.accN - a.accN);
        } else {
          list.sort((a, b) => b.a - a.a || b.accN - a.accN);
        }

        const tabsHtml = `<div class="rk-tabs snap-x" role="tablist">
          <button type="button" role="tab" aria-selected="${tab === "streak"}" class="pill${tab === "streak" ? " on" : ""}" data-act="rktab" data-v="streak">${ico("flame", "sm")} Streak</button>
          <button type="button" role="tab" aria-selected="${tab === "scorer"}" class="pill${tab === "scorer" ? " on" : ""}" data-act="rktab" data-v="scorer">${ico("trophy", "sm")} Top Scorer</button>
          <button type="button" role="tab" aria-selected="${tab === "letready"}" class="pill${tab === "letready" ? " on" : ""}" data-act="rktab" data-v="letready">${ico("target", "sm")} Road to LPT</button>
        </div>`;

        const mySk = Store.streak();
        const myA = Store.d.tot[0] || 0, myC = Store.d.tot[1] || 0, myAcc = pct(myC, myA);
        const myMocks = (Store.d.mock || []).filter((m) => m.p).length;
        const myPwr = calcPower({ a: myA, c: myC, streak: mySk.cur, mocks: myMocks });
        const myStage = rkStageInfo(myA, myPwr);
        const myName = (Cloud.user?.name || "You").split(" ")[0];
        const myPhoto = Cloud.user?.photo || "";
        const myIdx = Cloud.uid ? list.findIndex((r) => r.id === Cloud.uid) : -1;
        const myVal = tab === "streak" ? mySk.cur : tab === "scorer" ? myPwr : myA;
        const unit = tab === "streak" ? "day" : tab === "scorer" ? "pt" : "item";
        const fmtUnit = (n) => `${n.toLocaleString()} ${unit}${n === 1 ? "" : "s"}`;
        const getVal = (r) => tab === "streak" ? r.streakN : tab === "scorer" ? r.powerN : r.a;
        const top1Val = list.length ? getVal(list[0]) : 0;
        const top10Val = list.length >= 10 ? getVal(list[9]) : (list.length ? getVal(list[list.length - 1]) : 0);
        const needTop1 = Math.max(0, top1Val - myVal + (myIdx === 0 ? 0 : 1));
        const needTop10 = myIdx >= 0 && myIdx < 10 ? 0 : Math.max(0, top10Val - myVal + 1);
        const gapTop10Txt = !list.length ? "Sync to claim #1" : (myIdx >= 0 && myIdx < 10) ? "Inside Top 10!" : `+${fmtUnit(needTop10)} to Top 10`;
        const gapTop1Txt = !list.length ? "Be the first leader" : myIdx === 0 ? "You are #1!" : `+${fmtUnit(needTop1)} to #1`;
        const myAdmBdg = Cloud.uid ? renderAdminBadges(Cloud.uid, true) : "";

        const profileHtml = `<section class="rk-me-card">
          <div class="rk-me-top">
            ${rkAvatarHtml(myPhoto, myName, "rk-ava lg")}
            <div class="rk-me-info">
              <div class="rk-me-name"><b>${esc(myName)}</b><span class="rk-stage-pill">Stage ${myStage.idx} · ${myStage.name}</span></div>
              <div class="rk-me-sub">${mySk.cur}d streak · ${myPwr.toLocaleString()} pts · ${myA.toLocaleString()}/${totalBank.toLocaleString()} items (${myAcc}%)</div>
              ${myAdmBdg ? `<div class="adm-badges-wrap">${myAdmBdg}</div>` : ""}
            </div>
            <div class="rk-me-rank"><b>${myIdx >= 0 ? `#${myIdx + 1}` : "—"}</b><small>${myIdx >= 0 ? "Your Rank" : "Unranked"}</small></div>
          </div>
          <div class="rk-me-bar"><div class="rk-me-bar-top"><span>Stage ${myStage.idx}: ${myStage.name}</span><span>${myStage.idx < 5 ? `${myStage.leftNext.toLocaleString()} items to Stage ${myStage.idx + 1}` : "Max Stage Reached"}</span></div><div class="bt"><i class="g" style="width:${myStage.prog}%"></i></div></div>
          <div class="rk-gaps">
            <div class="rk-gap"><span>To Rank #10</span><b>${gapTop10Txt}</b></div>
            <div class="rk-gap"><span>To Rank #1</span><b>${gapTop1Txt}</b></div>
          </div>
        </section>`;

        const primaryVal = (r) => tab === "streak" ? `${r.streakN}d streak` : tab === "scorer" ? `${r.powerN.toLocaleString()} pts` : `${r.pctDone}% done`;
        const secondaryVal = (r) => tab === "streak" ? `${r.powerN.toLocaleString()} pts · ${r.accN}%` : tab === "scorer" ? `${r.accN}% acc · ${r.streakN}d` : `${r.a.toLocaleString()}/${totalBank.toLocaleString()} items`;
        const ctaHtml = `<div class="rk-cta-wrap">
          <button type="button" class="btn primary big rk-cta-btn" data-act="rkdrill">I want to ace the LET, start my drills now ${ico("arrowRight", "sm")}</button>
        </div>`;

        if (!list.length) {
          return modal("Top Reviewers", `${tabsHtml}${profileHtml}<p class="muted center" style="margin:14px 0">No leaderboard entries yet. Answer questions &amp; sync to join!</p>${ctaHtml}`);
        }
        const top3 = list.slice(0, 3);
        const podOrder = top3.length >= 3 ? [[top3[1], 2], [top3[0], 1], [top3[2], 3]] : top3.map((r, i) => [r, i + 1]);
        const podiumHtml = `<div class="rk-podium snap-x">${podOrder.map(([r, pos]) => {
          const nm = (r.name || "Reviewer").split(" ")[0];
          const bdg = renderAdminBadges(r.id, true);
          return `<div class="rk-pod p${pos}">
            <span class="rk-medal">#${pos}</span>
            ${rkAvatarHtml(r.photo, nm, "rk-ava")}
            <div class="rk-name" title="${esc(nm)}">${esc(nm)}${Cloud.uid && r.id === Cloud.uid ? " (You)" : ""}</div>
            <div class="rk-val">${primaryVal(r)}</div>
            <div class="rk-sub">${secondaryVal(r)}</div>
            ${bdg ? `<div class="adm-badges-wrap" style="justify-content:center">${bdg}</div>` : ""}
            ${Cloud.admin ? `<button type="button" class="link" style="font-size:11px;margin-top:2px" data-act="adbadge" data-uid="${esc(r.id)}" data-name="${esc(nm)}">★ Badge</button>` : ""}
          </div>`;
        }).join("")}</div>`;

        const rest = list.slice(3, 30);
        const rowsHtml = rest.length ? `<div class="rk-list snap-y">${rest.map((r, idx) => {
          const pos = idx + 4, nm = (r.name || "Reviewer").split(" ")[0], isMe = Cloud.uid && r.id === Cloud.uid;
          const bdg = renderAdminBadges(r.id, true);
          return `<div class="rk-row${isMe ? " me" : ""}">
            <span class="rk-pos">#${pos}</span>
            ${rkAvatarHtml(r.photo, nm, "rk-ava sm")}
            <div class="rk-info">
              <div class="rk-info-top"><b>${esc(nm)}${isMe ? " (You)" : ""}</b>${bdg}</div>
              ${tab === "letready" ? `<div class="rk-mini-prog"><i style="width:${Math.max(2, r.pctDone)}%"></i></div>` : ""}
              ${Cloud.admin ? `<button type="button" class="link" style="font-size:11px" data-act="adbadge" data-uid="${esc(r.id)}" data-name="${esc(nm)}">★ Award Badge</button>` : ""}
            </div>
            <div class="rk-stat"><b>${primaryVal(r)}</b><small>${secondaryVal(r)}</small></div>
          </div>`;
        }).join("")}</div>` : "";

        modal("Top Reviewers", `${tabsHtml}${profileHtml}${podiumHtml}${rowsHtml}${ctaHtml}`);
      }
      A.rktab = (el) => { RK.tab = el.dataset.v || "streak"; renderRanksModal(); };
      A.rkdrill = () => { closeModal(); go("drills"); };
      A.leaderboard = async () => {
        if (CFG.ranksEnabled === false && !Cloud.admin) return modal("Top Reviewers", `<p class="muted">Leaderboard is temporarily paused for maintenance. Your progress is still saved!</p><button type="button" class="btn primary" data-act="mclose">Got it</button>`);
        if (!Cloud.uid) return modal("Top Reviewers", `<p class="muted">Sign in to view the live leaderboard. Your local progress is safe.</p><div class="row"><button type="button" class="btn primary" data-act="account">Sign In</button><button type="button" class="btn" data-act="mclose">Close</button></div>`);
        modal("Top Reviewers", skelHTML("Loading ranks…"));
        const fb = Cloud.fb || (await Cloud.init());
        if (!fb) return modal("Top Reviewers", `<p class="muted">No internet connection right now. Your scores are safely saved on this device.</p><div class="row"><button type="button" class="btn primary" data-act="leaderboard">Try Again</button><button type="button" class="btn" data-act="mclose">Close</button></div>`);
        try {
          const [snap] = await Promise.all([
            fb.F.getDocs(fb.F.query(fb.F.collection(fb.db, "leaderboard"), fb.F.orderBy("xp", "desc"), fb.F.limit(40))),
            loadAdminBadges(),
          ]);
          RK.rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          renderRanksModal();
        } catch (_) {
          modal("Top Reviewers", `<p class="muted">Sign in to view the live leaderboard. Your local progress is safe.</p><div class="row"><button type="button" class="btn primary" data-act="account">Sign In</button><button type="button" class="btn" data-act="mclose">Close</button></div>`);
        }
      };

      /* Communities: Community Chat (24h, 15/day) + Admin Announcements (6 months) */
      const CHAT = { tab: "chat", unsub: null, msgs: [], ann: [], ch: "General", lastSend: 0, pruneTimer: null };
      const chatQuotaKey = () => `let_chat_cnt_${Cloud.uid || "guest"}_${dayKey()}`;
      const chatSentToday = () => Number(lsGet(chatQuotaKey(), 0)) || 0;
      const chatLeftToday = () => Math.max(0, CFG.chatDailyLimit - chatSentToday());
      const incChatSent = () => lsSet(chatQuotaKey(), chatSentToday() + 1);
      const stopChat = () => {
        if (CHAT.unsub) { CHAT.unsub(); CHAT.unsub = null; }
        if (CHAT.pruneTimer) { clearInterval(CHAT.pruneTimer); CHAT.pruneTimer = null; }
      };
      function filterWithin(list, ttlMs) {
        const cutoff = Date.now() - ttlMs;
        return list.filter((m) => {
          const ts = m.at?.toMillis ? m.at.toMillis() : Number(m.atMs || m.at) || Date.now();
          return ts >= cutoff;
        });
      }
      function updateChatDOM() {
        const box = $("#chatList");
        if (box) {
          box.innerHTML = CHAT.tab === "announcements" ? renderAnnouncements() : renderChatMsgs();
          if (CHAT.tab === "chat") box.scrollTop = box.scrollHeight;
        }
        if (CHAT.tab === "chat") {
          const qBadge = $("#chatQuota");
          if (qBadge) qBadge.textContent = `${chatLeftToday()} / ${CFG.chatDailyLimit} left today`;
          const inp = $("#chatInp"), btn = $("#chatSendBtn");
          const exhausted = chatLeftToday() <= 0;
          if (inp) { inp.disabled = exhausted; if (exhausted) inp.placeholder = `Daily limit reached (${CFG.chatDailyLimit}/${CFG.chatDailyLimit}). Come back tomorrow.`; }
          if (btn) btn.disabled = exhausted;
        }
      }
      async function startChat() {
        stopChat();
        const fb = Cloud.fb || (await Cloud.init()); if (!fb) return toast("Communities needs internet.");
        if (Cloud.uid) loadAdminBadges().then(() => { if (curRoute() === "chat") updateChatDOM(); });
        const { F, db } = fb;
        if (CHAT.tab === "announcements") {
          CHAT.unsub = F.onSnapshot(F.query(F.collection(db, "announcements"), F.orderBy("at", "desc"), F.limit(50)), (snap) => {
            CHAT.ann = filterWithin(snap.docs.map((d) => ({ id: d.id, ...d.data() })), CFG.announceTtlMs);
            updateChatDOM();
          }, () => {
            const box = $("#chatList");
            if (box) box.innerHTML = `<p class="muted center">Could not load announcements. Check Firestore rules for the <code>announcements</code> collection.</p>`;
          });
          return;
        }
        if (!CFG.chatEnabled) return;
        if (!Cloud.uid) { CHAT.msgs = []; updateChatDOM(); return; }
        const bindSnap = (qRef, clientFilter) => {
          if (CHAT.unsub) { CHAT.unsub(); CHAT.unsub = null; }
          CHAT.unsub = F.onSnapshot(qRef, (snap) => {
            let docs = snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
            if (clientFilter) docs = docs.filter((m) => (m.channel || "General") === CHAT.ch);
            CHAT.msgs = filterWithin(docs, CFG.chatTtlMs);
            updateChatDOM();
          }, (err) => {
            if (!clientFilter && err?.code === "failed-precondition") bindSnap(F.query(F.collection(db, "chat"), F.orderBy("at", "desc"), F.limit(80)), true);
            else console.warn(err);
          });
        };
        bindSnap(F.query(F.collection(db, "chat"), F.where("channel", "==", CHAT.ch), F.orderBy("at", "desc"), F.limit(60)), false);
        CHAT.pruneTimer = setInterval(() => {
          const before = CHAT.msgs.length;
          CHAT.msgs = filterWithin(CHAT.msgs, CFG.chatTtlMs);
          if (CHAT.msgs.length !== before) updateChatDOM();
        }, 60000);
      }
      function renderChatMsgs() {
        if (!Cloud.uid) return `<p class="muted center">Sign in with Google to view and join Community Chat.</p>`;
        const recent = filterWithin(CHAT.msgs, CFG.chatTtlMs);
        if (!recent.length) return `<p class="muted center">No active messages in ${esc(CHAT.ch)} from the last 24 hours.</p>`;
        return recent.map((m) => {
          const me = Cloud.uid && m.uid === Cloud.uid, canDel = me || Cloud.admin;
          const ts = m.at?.toMillis ? m.at.toMillis() : Number(m.atMs || m.at) || 0;
          const time = ts ? new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
          const mute = Cloud.admin && !me ? `<button class="chat-del" data-act="admute" data-id="${esc(m.uid)}" data-name="${esc(m.name || "")}">Mute</button>` : "";
          const bdg = renderAdminBadges(m.uid, true);
          return `<div class="chat-msg${me ? " me" : ""}">${m.photo ? `<img class="chat-ava" src="${esc(m.photo)}" referrerpolicy="no-referrer" width="32" height="32" loading="lazy" decoding="async" alt="">` : `<div class="chat-ava">${esc((m.name || "?")[0].toUpperCase())}</div>`}<div class="chat-bubble"><div class="chat-meta"><b>${esc(m.name || "Reviewer")}</b>${bdg}<span>${esc(time)}</span>${mute}${canDel ? `<button class="chat-del" data-act="chatdel" data-id="${esc(m.id)}" aria-label="Delete">${ico("x", "sm")}</button>` : ""}</div><div>${esc(m.text)}</div></div></div>`;
        }).join("");
      }
      function renderAnnouncements() {
        const list = filterWithin(CHAT.ann, CFG.announceTtlMs);
        if (!list.length) return `<p class="muted center">No official announcements from the last 6 months.</p>`;
        return list.map((a) => {
          const ts = a.at?.toMillis ? a.at.toMillis() : Number(a.atMs || a.at) || 0;
          const dateStr = ts ? new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "";
          return `<article class="ann-card"><div class="ann-card-head"><b class="ic-inline" style="color:var(--flat-text)">${ico("megaphone", "sm")} ${esc(a.name || "Admin")}</b><span>${esc(dateStr)}${Cloud.admin ? ` <button class="chat-del" data-act="anndel" data-id="${esc(a.id)}" aria-label="Delete announcement">${ico("x", "sm")}</button>` : ""}</span></div><div class="ann-card-body">${esc(a.text)}</div></article>`;
        }).join("");
      }
      VIEWS.chat = () => {
        const params = new URLSearchParams(location.hash.split("?")[1] || "");
        const urlRoom = (params.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (urlRoom && CHAT.tab !== "groups") CHAT.tab = "groups";
        const isGroups = CHAT.tab === "groups", isAnn = CHAT.tab === "announcements", isChat = !isGroups && !isAnn;
        const commTabs = `<div class="comm-tabs snap-x" role="tablist">
          <button type="button" role="tab" aria-selected="${isChat}" class="pill${isChat ? " on" : ""}" data-act="commtab" data-v="chat">${ico("chat", "sm")} Community Chat</button>
          <button type="button" role="tab" aria-selected="${isGroups}" class="pill${isGroups ? " on" : ""}" data-act="commtab" data-v="groups">${ico("target", "sm")} Study Groups</button>
          <button type="button" role="tab" aria-selected="${isAnn}" class="pill${isAnn ? " on" : ""}" data-act="commtab" data-v="announcements">${ico("megaphone", "sm")} Announcements</button>
        </div>`;
        if (isGroups) {
          return `<div class="chat-shell comm-groups-shell">
            <div>
              <h1 class="center" style="padding:4px 0">Communities</h1>
              ${commTabs}
            </div>
            ${renderStudyGroupsPanel()}
          </div>`;
        }
        if (isAnn) {
          return `<div class="chat-shell">
            <div>
              <h1 class="center" style="padding:4px 0">Communities</h1>
              ${commTabs}
            <div class="chat-info">
              <span class="ic-inline">${ico("megaphone", "sm")} Official updates from admins only</span>
              <span>Disappears after 6 months</span>
            </div>
            <div class="fb-comm-card">
              <div><b>Follow TARA-LETS! on Facebook</b><span>Every day the page posts Question of the Day drills you can comment to answer.</span></div>
              <a class="btn primary sm" href="https://www.facebook.com/taraletsbysirjc?utm_source=taralets_app&utm_medium=web&utm_campaign=announcements" target="_blank" rel="noopener noreferrer">${ico("share", "sm")} Follow on Facebook</a>
            </div>
            </div>
            <div id="chatList" class="chat-list">${renderAnnouncements()}</div>
            ${Cloud.admin
              ? `<form class="chat-form" data-submit="annsend"><input id="annInp" type="text" maxlength="600" placeholder="Post an official announcement…" autocomplete="off"><button class="btn primary" type="submit">Announce</button></form>`
              : `<div class="chat-info" style="justify-content:center">Only admins can post announcements.</div>`}
          </div>`;
        }
        if (!CFG.chatEnabled) return `<div class="card center"><h1>Communities</h1>${commTabs}<p class="muted">Community Chat is currently paused by the admin.</p></div>`;
        const left = chatLeftToday(), exhausted = left <= 0;
        return `<div class="chat-shell">
          <div>
            <h1 class="center" style="padding:4px 0">Communities</h1>
            ${commTabs}
            <div class="chat-info">
              <span class="ic-inline">${ico("clock", "sm")} Messages disappear after 24 hours</span>
              ${Cloud.uid ? `<b id="chatQuota">${left} / ${CFG.chatDailyLimit} left today</b>` : `<span>Limit: ${CFG.chatDailyLimit} messages / day</span>`}
            </div>
            <div class="fb-comm-card">
              <div><b>Follow TARA-LETS! on Facebook</b><span>Every day the page posts Question of the Day drills you can comment to answer.</span></div>
              <a class="btn primary sm" href="https://www.facebook.com/taraletsbysirjc?utm_source=taralets_app&utm_medium=web&utm_campaign=community_chat" target="_blank" rel="noopener noreferrer">${ico("share", "sm")} Follow on Facebook</a>
            </div>
            <div class="pills snap-x">${["General", "GenEd", "ProfEd", "EngMajor"].map((c) => `<button class="pill${CHAT.ch === c ? " on" : ""}" data-act="chatch" data-v="${c}">${c}</button>`).join("")}</div>
          </div>
          <div id="chatList" class="chat-list">${renderChatMsgs()}</div>
          ${Cloud.uid
            ? `<form class="chat-form" data-submit="chatsend"><input id="chatInp" type="text" maxlength="280" placeholder="${exhausted ? `Daily limit reached (${CFG.chatDailyLimit}/${CFG.chatDailyLimit}). Come back tomorrow.` : `Message ${esc(CHAT.ch)}…`}" autocomplete="off"${exhausted ? " disabled" : ""}><button id="chatSendBtn" class="btn primary" type="submit"${exhausted ? " disabled" : ""}>Send</button></form>`
            : `<button class="btn primary big m0" data-act="account">Sign in with Google to chat</button>`}
        </div>`;
      };
      A.commtab = (el) => { CHAT.tab = el.dataset.v; view(); };
      A.chatch = (el) => { CHAT.ch = el.dataset.v; CHAT.msgs = []; startChat(); $$('[data-act="chatch"]').forEach((b) => b.classList.toggle("on", b.dataset.v === CHAT.ch)); if (Cloud.uid) { const box = $("#chatList"); if (box) box.innerHTML = `<div class="center muted"><div class="spin"></div></div>`; } else updateChatDOM(); };
      A.chatsend = async () => {
        if (CHAT._sending) return;
        const inp = $("#chatInp"), btn = $("#chatSendBtn"), text = (inp?.value || "").trim().slice(0, 280);
        if (!text || !Cloud.uid || !Cloud.fb) return;
        if (chatLeftToday() <= 0) return toast(`Daily limit of ${CFG.chatDailyLimit} messages reached.`);
        if (Date.now() - CHAT.lastSend < 3000) return toast("Please wait a moment before sending again.");
        CHAT._sending = true; CHAT.lastSend = Date.now(); inp.value = "";
        if (btn) btn.disabled = true;
        try {
          const { F, db } = Cloud.fb;
          const now = Date.now();
          const meta = F.doc(db, "chatMeta", Cloud.uid), prev = (await F.getDoc(meta)).data();
          const ph = new Date(now + 288e5), day = ph.getUTCFullYear() * 10000 + (ph.getUTCMonth() + 1) * 100 + ph.getUTCDate();
          const msg = F.doc(F.collection(db, "chat")), batch = F.writeBatch(db);
          batch.set(meta, { at: F.serverTimestamp(), day, count: prev?.day === day ? (Number(prev.count) || 0) + 1 : 1, last: msg.id });
          batch.set(msg, {
            uid: Cloud.uid,
            name: (Cloud.user?.name || "Reviewer").slice(0, 80),
            photo: safeHttpsUrl(Cloud.user?.photo, 1000),
            text,
            channel: CHAT.ch,
            at: F.serverTimestamp(),
            atMs: now,
            expiresAt: F.Timestamp.fromMillis(now + CFG.chatTtlMs),
          });
          await batch.commit();
          incChatSent();
          updateChatDOM();
        } catch (_) {
          inp.value = text;
          const m = await Cloud.fb.F.getDoc(Cloud.fb.F.doc(Cloud.fb.db, "muted", Cloud.uid)).catch((err) => (console.warn(err), null));
          toast(m?.exists() ? "An admin has muted you in chat." : "Could not send. You may have reached today’s limit, or your connection dropped.");
        } finally {
          CHAT._sending = false;
          if (btn) btn.disabled = chatLeftToday() <= 0;
        }
      };
      A.chatdel = async (el) => { if (!Cloud.fb || !el?.dataset?.id || !confirm("Delete message?")) return; try { await Cloud.fb.F.deleteDoc(Cloud.fb.F.doc(Cloud.fb.db, "chat", el.dataset.id)); } catch (_) { console.warn(_); } };
      A.annsend = async () => {
        if (!Cloud.admin || !Cloud.fb) return toast("Admins only.");
        const inp = $("#annInp"), text = (inp?.value || "").trim();
        if (!text) return;
        inp.value = "";
        try {
          const { F, db } = Cloud.fb, now = Date.now();
          await F.addDoc(F.collection(db, "announcements"), {
            name: Cloud.user?.name || "Admin",
            text,
            at: F.serverTimestamp(),
            atMs: now,
            expiresAt: F.Timestamp.fromMillis(now + CFG.announceTtlMs),
          });
          toast("Announcement posted.");
        } catch (e) { inp.value = text; toast("Could not post: " + (e.code || e.message)); }
      };
      A.anndel = async (el) => { if (!Cloud.admin || !Cloud.fb || !el?.dataset?.id || !confirm("Delete announcement?")) return; try { await Cloud.fb.F.deleteDoc(Cloud.fb.F.doc(Cloud.fb.db, "announcements", el.dataset.id)); } catch (_) { console.warn(_); } };


      /* Lazy-loader for Admin Studio, Presentation, QOTD Poster & Admin Dashboard */
      let __adminPromise = null;
      function loadAdmin() {
        if (window.__TARA_ADMIN_LOADED) return Promise.resolve();
        if (__adminPromise) return __adminPromise;
        __adminPromise = new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "src/js/admin.js";
          s.onload = () => resolve();
          s.onerror = () => { __adminPromise = null; s.remove(); reject(new Error("Could not load admin.js")); };
          document.head.appendChild(s);
        });
        return __adminPromise;
      }
      VIEWS.admin = () => {
        if (!Cloud.admin) return `<div class="card center"><h2>Admin</h2><p class="muted">Admins only.</p></div>`;
        if (S.adminErr) return `<div class="card center"><h2>Admin Studio did not load</h2><p class="muted">${navigator.onLine ? "Check your connection, then try again." : "You're offline. Reconnect, then try again."}</p><button type="button" class="btn primary" data-act="adretry">Retry</button></div>`;
        loadAdmin().then(() => { if (curRoute() === "admin") rerender(); }).catch(() => { S.adminErr = true; if (curRoute() === "admin") rerender(); });
        return `<div class="center"><div class="spin"></div><p role="status">Loading Admin Studio…</p></div>`;
      };
      A.adretry = () => { S.adminErr = false; view(); };
      ["qotdposter", "fbkit", "present", "pptopen", "admute", "adbadge"].forEach((actName) => {
        A[actName] = async (el) => {
          if (!Cloud.admin) return toast("Admins only.");
          try {
            toast("Loading admin tool…");
            await loadAdmin();
            if (A[actName] && A[actName].__stub !== true) return A[actName](el);
          } catch (e) { toast(e.message); }
        };
        A[actName].__stub = true;
      });

      /* SECTION 8: CHROME, THEME, SIGN-IN MODAL (with EngMajor Promo + Privacy Notice), ROUTER & BOOT */
      const GOOGLE_G = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.2-1.4 3.52-5.27 3.52-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C17.6 3.12 15.57 2.2 12.18 2.2 6.92 2.2 2.67 6.45 2.67 11.73s4.25 9.53 9.51 9.53c5.49 0 9.13-3.86 9.13-9.3 0-.62-.07-1.1-.16-1.56z"/></svg>';

      function applyTheme(stored) {
        const active = stored === "dark" ? "dark" : "light";
        const csMeta = $('meta[name="color-scheme"]');
        const tcMeta = $('meta[name="theme-color"]');
        if (csMeta) csMeta.content = active;
        document.documentElement.setAttribute("data-theme", active);
        if (tcMeta) tcMeta.content = active === "dark" ? "#171D2B" : "#F4F6FA";
      }

      function chrome() {
        const rt = curRoute();
        const isStudy = ["practice", "drills", "mock", "cards", "search", "run", "exam", "mresult", "cardrun"].includes(rt);
        const isJourney = ["progress", "saved"].includes(rt);
        $("#nav").innerHTML = `
          <a href="${routeHash("home")}" class="nv${rt === "home" ? " on" : ""}">${ico("home")}<span>${t("home")}</span></a>
          <a href="${routeHash("drills")}" class="nv${isStudy ? " on" : ""}">${ico("study")}<span>${t("study")}</span></a>
          <a href="${routeHash("chat")}" class="nv${rt === "chat" || rt === "challenge" ? " on" : ""}">${ico("chat")}<span>${t("chat")}</span><span id="chatBadge" class="nv-badge" hidden></span></a>
          <a href="${routeHash("progress")}" class="nv${isJourney ? " on" : ""}">${ico("progress")}<span>${t("journey")}</span></a>`;
        const drawerNav = $("#drawerNav");
        if (drawerNav) {
          const dLinks = [
            [routeHash("search"), "search", "Search Questions", rt === "search"],
            [routeHash("saved"), "bookmark", "Saved & Notes", rt === "saved"],
          ];
          if (Cloud.admin) dLinks.push([routeHash("admin"), "shield", "Admin Dashboard", rt === "admin"]);
          drawerNav.innerHTML = dLinks.map(([href, ic, label, on]) => `<a href="${href}" class="${on ? "on" : ""}">${ico(ic, "sm")}<span class="nav-lbl">${esc(label)}</span><span class="drawer-chev" aria-hidden="true">&rsaquo;</span></a>`).join("");
        }
        const langCode = lang === "fil" ? "FIL" : "EN";
        const langFull = lang === "fil" ? "Filipino" : "English";
        $("#btnLang").innerHTML = `${ico("type", "sm")}<span class="tool-short">${langCode}</span><span class="nav-lbl">Language</span><span class="nav-lbl tool-sub">${langFull}</span><span class="drawer-chev" aria-hidden="true">&rsaquo;</span>`;
        const curTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "Dark" : "Light";
        const themeSub = $("#themeStateLbl");
        if (themeSub) themeSub.textContent = curTheme;
        const u = Cloud.user, acct = $("#btnAcct"), deskAcct = $("#btnDeskAcct");
        if (u) {
          acct.classList.remove("signin-pill");
          acct.innerHTML = `<div class="drawer-profile-ava">${u.photo ? `<img src="${esc(u.photo)}" width="36" height="36" loading="lazy" decoding="async" alt="">` : esc((u.name || "?")[0].toUpperCase())}</div><div class="drawer-profile-meta"><b>${esc(u.name || "Reviewer")}</b><span>${esc(u.email || "Manage Account")}</span></div><span class="drawer-chev" aria-hidden="true">&rsaquo;</span>`;
          acct.setAttribute("aria-label", t("account"));
          if (deskAcct) {
            deskAcct.classList.add("is-user");
            deskAcct.innerHTML = `${u.photo ? `<img src="${esc(u.photo)}" width="24" height="24" loading="lazy" decoding="async" alt="">` : `<span>${esc((u.name || "?")[0].toUpperCase())}</span>`}<span>${esc((u.name || "Account").split(" ")[0])}</span>`;
            deskAcct.setAttribute("aria-label", t("account"));
          }
        } else {
          acct.classList.remove("signin-pill");
          acct.innerHTML = `<div class="drawer-profile-ava">${GOOGLE_G}</div><div class="drawer-profile-meta"><b>Sign In with Google</b><span>Sync progress across devices</span></div><span class="drawer-chev" aria-hidden="true">&rsaquo;</span>`;
          acct.setAttribute("aria-label", t("signin"));
          if (deskAcct) {
            deskAcct.classList.remove("is-user");
            deskAcct.innerHTML = `${GOOGLE_G}<span>Sign In</span>`;
            deskAcct.setAttribute("aria-label", t("signin"));
          }
        }
        const isIosDev = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        const isStandalone = matchMedia("(display-mode: standalone)").matches || !!navigator.standalone;
        $("#btnInstall").hidden = isStandalone || (!deferredInstall && !isIosDev);
        $("#btnInstall").innerHTML = `${ico("download", "sm")}<span class="tool-short">${t("install")}</span><span class="nav-lbl">Install App</span><span class="drawer-chev" aria-hidden="true">&rsaquo;</span>`;
        syncCookieBar();
      }

      A.lang = () => { setLang(lang === "en" ? "fil" : "en"); chrome(); view(); };
      A.theme = () => {
        const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const target = cur === "dark" ? "light" : "dark";
        lsSet("let_theme", target);
        applyTheme(target);
        chrome();
      };
      A.install = async () => {
        if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; chrome(); return; }
        modal("Install TARA-LETS! on iPhone / iPad", `<p class="muted m0">Add TARA-LETS! to your Home Screen for full-screen, offline LET review — no App Store needed.</p>
          <div class="ios-steps">
            <div class="ios-step"><b>1</b><span>Tap the <b>Share</b> button (square with up-arrow) at the bottom of Safari.</span></div>
            <div class="ios-step"><b>2</b><span>Scroll down and tap <b>Add to Home Screen</b>.</span></div>
            <div class="ios-step"><b>3</b><span>Tap <b>Add</b> in the top-right corner. Launch TARA-LETS! anytime, even offline!</span></div>
          </div>
          <button type="button" class="btn primary" data-act="mclose">Got it</button>`);
      };
      A.share = async () => { const data = { title: "TARA-LETS!", text: t("share_text"), url: location.href.split("#")[0] }; if (navigator.share) return navigator.share(data).catch(console.warn); navigator.clipboard?.writeText(data.url).then(() => toast(t("copied"))); };
      A.mclose = closeModal;
      A.signin = () => { closeModal(); Cloud.signIn(); };
      A.delacct = () => modal("Delete your account?", `<p>This permanently removes your sign-in, synced progress and leaderboard entry. Payment records are kept; contact support to ask about them.</p><button type="button" class="btn bad" data-act="delacctyes">Delete permanently</button> <button type="button" class="btn" data-act="mclose">Cancel</button>`);
      A.delacctyes = async () => {
        if (A._delBusy) return;
        const fb = Cloud.fb, u = fb?.auth.currentUser;
        if (!u) return toast("Please sign in first.");
        // Firebase only deletes a recently signed-in account, so check before removing any data
        const lastIn = Date.parse(u.metadata?.lastSignInTime || "");
        if (!Number.isFinite(lastIn) || Date.now() - lastIn > 4 * 60e3) return toast("For safety, sign out, sign in again, then delete.");
        A._delBusy = true;
        try {
          Cloud.uid = null;
          for (const c of ["users", "stats", "leaderboard"]) await fb.F.deleteDoc(fb.F.doc(fb.db, c, u.uid));
          await fb.Au.deleteUser(u);
          localStorage.clear();
          location.reload();
        } catch (err) { console.warn(err); Cloud.uid = u.uid; toast("Could not delete everything. Check your connection and try again."); }
        finally { A._delBusy = false; }
      };
      A.signout = async () => { closeModal(); IDB.set("admin_stats", null); window.TARA_CLOSE_PPT?.(); $("#pptFrame")?.remove(); window.closePresent?.(); await Cloud.signOut(); };
      A.sync = async () => { closeModal(); await Cloud.refreshAccess(); await Cloud.push(true); toast(t("synced")); refreshChrome(); };
      A.copyuid = () => { if (!Cloud.uid) return; navigator.clipboard?.writeText(Cloud.uid).then(() => toast("UID copied!")); };

      const AUTH_UI = { mode: "login", firstOpen: false };
      function authFormHtml(firstOpen = false) {
        const isReg = AUTH_UI.mode === "signup";
        return `
          <button type="button" class="acct-gbtn" data-act="signin">${GOOGLE_G}<span>Continue with Google</span></button>
          <div class="auth-or"><span>or continue with email</span></div>
          <div class="auth-tabs" role="tablist">
            <button type="button" role="tab" aria-selected="${!isReg}" class="pill${!isReg ? " on" : ""}" data-act="authmode" data-v="login">Sign In</button>
            <button type="button" role="tab" aria-selected="${isReg}" class="pill${isReg ? " on" : ""}" data-act="authmode" data-v="signup">Create Account</button>
          </div>
          <form id="authForm" class="auth-form" data-submit="authsubmit">
            ${isReg ? `<label>Full Name<input id="authName" type="text" required maxlength="50" autocomplete="name" placeholder="e.g. Juan Dela Cruz"></label>` : ""}
            <label>Email Address<input id="authEmail" type="email" required autocomplete="email" placeholder="you@example.com"></label>
            <label>Password
              <div class="pw-wrap">
                <input id="authPass" type="password" required minlength="6" autocomplete="${isReg ? "new-password" : "current-password"}" placeholder="${isReg ? "At least 6 characters" : "Enter your password"}">
                <button type="button" class="pw-eye" data-act="togglepw" aria-label="Show password">Show</button>
              </div>
            </label>
            <p id="authErr" class="auth-err" hidden></p>
            <button type="submit" id="authSubmitBtn" class="btn primary big">${isReg ? "Create Free Account" : "Sign In with Email"}</button>
            ${!isReg ? `<div class="auth-meta-row"><button type="button" class="auth-sublink" data-act="authreset">Forgot password?</button></div>` : ""}
          </form>
          ${firstOpen ? `<div class="auth-skip-row"><button type="button" class="auth-skiplink" data-act="mclose">Continue as Guest</button></div>` : ""}
        `;
      }
      A.authmode = (el) => {
        AUTH_UI.mode = el.dataset.v === "signup" ? "signup" : "login";
        if (AUTH_UI.firstOpen) A.signinmodal();
        else A.account();
      };
      A.togglepw = (el) => {
        const inp = $("#authPass");
        if (!inp) return;
        const show = inp.type === "password";
        inp.type = show ? "text" : "password";
        el.textContent = show ? "Hide" : "Show";
        el.setAttribute("aria-label", show ? "Hide password" : "Show password");
      };
      A.authsubmit = async () => {
        const email = ($("#authEmail")?.value || "").trim();
        const pass = $("#authPass")?.value || "";
        const name = ($("#authName")?.value || "").trim();
        const errEl = $("#authErr"), btn = $("#authSubmitBtn");
        if (errEl) { errEl.hidden = true; errEl.textContent = ""; }
        if (!email || pass.length < 6) {
          if (errEl) { errEl.textContent = "Enter a valid email and a password of at least 6 characters."; errEl.hidden = false; }
          return;
        }
        if (btn) { btn.disabled = true; btn.textContent = AUTH_UI.mode === "signup" ? "Creating account…" : "Signing in…"; }
        try {
          if (AUTH_UI.mode === "signup") await Cloud.signUpEmail(name, email, pass);
          else await Cloud.signInEmail(email, pass);
          closeModal();
          toast(AUTH_UI.mode === "signup" ? "Account created! Welcome to TARA-LETS!" : "Signed in!");
        } catch (e) {
          if (errEl) { errEl.textContent = Cloud.authErr(e); errEl.hidden = false; }
          if (btn) { btn.disabled = false; btn.textContent = AUTH_UI.mode === "signup" ? "Create Free Account" : "Sign In with Email"; }
        }
      };
      A.authreset = async () => {
        const email = ($("#authEmail")?.value || "").trim();
        const errEl = $("#authErr");
        if (!email) {
          if (errEl) { errEl.textContent = "Type your email address above first, then tap Forgot password."; errEl.hidden = false; }
          $("#authEmail")?.focus();
          return;
        }
        try {
          await Cloud.resetPassword(email);
          toast("Password reset link sent! Check your inbox or spam folder.");
        } catch (e) {
          if (errEl) { errEl.textContent = Cloud.authErr(e); errEl.hidden = false; }
        }
      };
      A.signinmodal = () => {
        AUTH_UI.firstOpen = true;
        modal("Sign In to TARA-LETS!", `<p class="muted" style="margin-top:0;font-size:13.5px">Sign in with Google or Email to sync your LET progress, streaks, study groups, and ranks across devices.</p>${authFormHtml(true)}`);
      };

      /* Sign-In / Account modal houses BOTH the English Majorship selling card AND Privacy Notice */
      A.account = () => {
        AUTH_UI.firstOpen = false;
        const u = Cloud.user;
        const privacyBox = `<div class="mt12">${privacyMarkup()}</div>`;
        const engPromo = !canEngMajor()
          ? `<div class="eng-promo">
              <div class="eng-promo-head">
                <b class="ic-inline">${ico("lock", "sm")} English Majorship (₱50)</b>
                <span class="home-utility-tag">One-time</span>
              </div>
              <p class="muted m0" style="font-size:13px">Unlock all 22 English Majorship topics (9,600+ items) for drills, flashcards, and 150-item mock exams.</p>
              <div class="row m0"><button type="button" class="btn sm primary" data-act="payqr">${ico("unlock", "sm")} View QR &amp; Unlock</button><button type="button" class="btn sm tonal" data-act="engpreview">${ico("drills", "sm")} Try 10 Free</button></div>
            </div>`
          : "";
        if (u) return modal(t("account"), `<div class="acct-head">${u.photo ? `<img class="acct-ava" src="${esc(u.photo)}" width="48" height="48" loading="lazy" decoding="async" alt="">` : `<div class="acct-ava">${esc((u.name || "?")[0].toUpperCase())}</div>`}<div><b>${esc(u.name)}</b><div class="muted">${esc(u.email)}</div></div></div>
          <div class="uid-box"><span style="flex:1"><b>UID:</b> ${esc(Cloud.uid)}</span><button type="button" class="btn sm" data-act="copyuid">${ico("copy", "sm")} Copy</button></div>
          ${u.emailVerified ? "" : `<div class="notice" role="status"><span>Please verify your email address so it can be attached to payment requests and reports.</span><button type="button" class="btn sm tonal" data-act="resendverify">Resend Verification Email</button></div>`}
          <p class="muted" style="font-size:13px">EngMajor status: <b>${canEngMajor() ? "Unlocked" : Cloud.accessReq?.status === "pending" ? "Pending approval" : Cloud.accessReq?.status === "rejected" ? "Not approved" : Cloud.accessReq?.status === "refunded" ? "Refunded" : "Locked"}</b></p>
          ${engPromo}
          <div class="row"><button class="btn primary" data-act="sync">${t("sync_now")}</button>${Cloud.admin ? `<a class="btn tonal" href="${routeHash("admin")}" data-act="mclose">${t("admin")}</a>` : ""}<button class="btn bad" data-act="signout">${t("signout")}</button>${Cloud.admin ? "" : `<button class="btn bad" data-act="delacct">Delete my account</button>`}</div>
          ${privacyBox}`);
        modal("Sign In", `<p class="muted">${t("guest_note")}</p>
          ${authFormHtml(false)}
          ${engPromo}
          ${privacyBox}`);
      };
      A.resendverify = async (el) => {
        const cur = Cloud.fb?.auth?.currentUser;
        if (!cur || typeof Cloud.fb?.Au?.sendEmailVerification !== "function") return toast("Please sign in first.");
        if (cur.emailVerified) { if (Cloud.user) Cloud.user.emailVerified = true; return toast("Your email is already verified."); }
        if (el) el.disabled = true;
        try {
          await Cloud.fb.Au.sendEmailVerification(cur);
          toast("Verification email sent! Check your inbox.");
        } catch (e) { toast("Could not send verification email: " + (e.code || e.message)); }
        finally { if (el) el.disabled = false; }
      };

      function accessStatusHtml() {
        const req = Cloud.accessReq, st = canEngMajor() ? "approved" : req?.status;
        const msg = st === "approved" ? "Approved. English Majorship is unlocked."
          : st === "pending" ? `Request submitted (Ref: ${esc(req.ref)}). Waiting for admin approval.`
          : st === "rejected" ? "Your request was not approved. Check your reference number, then submit it again."
          : st === "refunded" ? "This payment was refunded. Email john.sicad.dela.cruz@gmail.com if you need help re-enrolling."
          : "";
        return `${msg ? `<div class="notice" role="status">${ico(st === "approved" ? "unlock" : "clock", "sm")}<span>${msg}</span></div>` : ""}<div class="row m0"><button type="button" class="btn sm tonal" data-act="checkaccess">Check Approval Status</button></div>`;
      }
      A.checkaccess = async (el) => {
        if (!navigator.onLine) return toast(t("now_offline"));
        if (!Cloud.uid || !Cloud.fb) return toast("Please sign in first.");
        el.disabled = true;
        await Cloud.refreshAccess();
        el.disabled = false;
        if (!Cloud.uid) return; // blocked accounts are signed out by refreshAccess
        if (Cloud.accessCheckFailed) return toast("Could not check your status. Please try again.");
        refreshChrome();
        A.payqr();
        const st = Cloud.accessReq?.status;
        toast(canEngMajor() ? "Approved. English Majorship is unlocked." : st === "pending" ? "Still waiting for admin approval." : st === "rejected" ? "Your request was not approved." : st === "refunded" ? "This payment was marked refunded." : "No active approval found.");
      };
      A.payqr = () => {
        const reqHtml = Cloud.uid
          ? `<div class="uid-box"><span style="flex:1"><b>Your UID:</b> ${esc(Cloud.uid)}</span><button type="button" class="btn sm" data-act="copyuid">${ico("copy", "sm")} Copy</button></div>
             ${accessStatusHtml()}${canEngMajor() || Cloud.accessReq?.status === "pending" || Cloud.accessReq?.status === "refunded" ? "" : `<form class="acct-box" data-submit="submitpay"><h4>Submit Payment Reference</h4><div class="grid2"><label>Method<select id="payMethod"><option>GCash</option><option>Bank Transfer</option></select></label><label>Reference No.<input id="payRef" type="text" required maxlength="60" placeholder="e.g. 1234 5678 9012"></label></div><label class="check mt8"><input type="checkbox" required><span>I agree to the Terms of Service, Privacy Policy (RA 10173), and Refund Policy.</span></label><button class="btn primary sm mt8" type="submit">Submit for Approval</button></form>`}`
          : `<button class="acct-gbtn" data-act="signin">${GOOGLE_G}<span>Sign in with Google first</span></button>`;
        modal("Unlock EngMajor (₱50)", `<p class="muted">1. Sign in with Google · 2. Pay ₱50 via GCash/Bank QR · 3. Submit your reference number below (or email receipt + UID to <b>john.sicad.dela.cruz@gmail.com</b>).</p>
          <div class="row m0" style="justify-content:center;margin-bottom:8px"><button type="button" class="btn sm tonal" data-act="engpreview">${ico("drills", "sm")} Try 10-Item Free Preview First</button></div>
          <div class="payqr-qrgrid"><div class="acct-box payqr-qr"><h4>GCash</h4><img src="assets/qr-gcash.png.jpg" width="220" height="220" loading="lazy" decoding="async" alt="GCash QR code for ₱50 EngMajor unlock"></div><div class="acct-box payqr-qr"><h4>Bank</h4><img src="assets/qr-bank.png.jpg" width="220" height="220" loading="lazy" decoding="async" alt="Bank transfer QR code for ₱50 EngMajor unlock"></div></div>
          ${reqHtml}`);
      };
      A.submitpay = async () => {
        if (A._payBusy) return;
        if (!Cloud.uid || !Cloud.fb) return toast("Please sign in first.");
        const ref = ($("#payRef")?.value || "").trim().slice(0, 80), method = ($("#payMethod")?.value || "GCash").slice(0, 40);
        if (!ref) return;
        A._payBusy = true;
        try {
          await Cloud.fb.F.setDoc(Cloud.fb.F.doc(Cloud.fb.db, "accessRequests", Cloud.uid), {
            uid: Cloud.uid,
            name: String(Cloud.user?.name || "").slice(0, 100),
            email: Cloud.verifiedEmail(),
            method,
            ref,
            status: "pending",
            at: Date.now(),
          });
          Cloud.accessReq = { method, ref, status: "pending" };
          toast("Payment reference submitted!"); A.payqr();
        } catch (e) { toast("Could not submit: " + (e.code || e.message)); }
        finally { A._payBusy = false; }
      };

      function refreshChrome() { sanitizeSetupCats(); chrome(); if (["home", "progress", "admin", "practice", "drills", "mock", "cards", "chat", "saved"].includes(curRoute())) view(); }
      const EXAM_POP = { rating: 5 };
      function nextLetPresets(now = new Date()) {
        const cy = now.getFullYear(), todayUtc = Date.UTC(cy, now.getMonth(), now.getDate());
        const presets = [];
        for (let y = cy; y <= cy + 2 && presets.length < 2; y++) {
          for (const [m, d, lab] of [[3, 21, `Mar ${y}`], [9, 19, `Sep ${y}`]]) {
            if (Date.UTC(y, m - 1, d) >= todayUtc) presets.push([`${y}-${pad(m)}-${pad(d)}`, lab]);
            if (presets.length >= 2) break;
          }
        }
        return presets;
      }
      function formatExamDate(iso) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
        if (!m) return String(iso || "");
        return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" });
      }
      function daysUntilExam(now = new Date()) {
        const raw = Store.d?.examDate;
        const fallback = nextLetPresets(now)[0]?.[0] || "2027-03-21";
        const hasCustomDate = /^\d{4}-\d{2}-\d{2}$/.test(raw || "");
        const iso = hasCustomDate ? raw : fallback;
        const [y, m, d] = iso.split("-").map(Number);
        const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        const targetUtc = Date.UTC(y, m - 1, d);
        const days = Math.round((targetUtc - todayUtc) / 864e5);
        return { days, hasCustomDate, iso, label: formatExamDate(iso) };
      }
      A.examdate_modal = (el) => { Store.d.examDate = el.value || ""; Store.save(); A.examcheck(true); if (curRoute() === "progress") rerender(); };
      A.exampreset_modal = (el) => { Store.d.examDate = el.dataset.v || ""; Store.save(); A.examcheck(true); if (curRoute() === "progress") rerender(); };
      A.clearexamdate_modal = () => { Store.d.examDate = ""; Store.save(); A.examcheck(true); if (curRoute() === "progress") rerender(); };
      A.examcheck = (keepEditOpen = false) => {
        const info = daysUntilExam();
        const presets = nextLetPresets();
        const daysText = info.days > 0 ? `${info.days} day${info.days === 1 ? "" : "s"} left` : info.days === 0 ? "Exam day is today!" : `${Math.abs(info.days)} day${Math.abs(info.days) === 1 ? "" : "s"} past target`;
        modal("Board Exam Countdown", `
          <div class="ready-days-hero">
            <b>${esc(daysText)}</b>
            <p class="ready-days-target">Target: ${esc(info.label)}</p>
            <details class="ready-date-edit"${keepEditOpen ? " open" : ""}>
              <summary>${ico("calendar", "sm")} Change target date</summary>
              <div class="ready-date-edit-box">
                <div class="lx-date-row">
                  ${presets.map(([val, lab]) => `<button type="button" class="pill${info.iso === val ? " on" : ""}" style="padding:5px 10px;font-size:12px" data-act="exampreset_modal" data-v="${val}">${lab}</button>`).join("")}
                  ${info.hasCustomDate ? `<button type="button" class="pill" style="padding:5px 10px;font-size:12px" data-act="clearexamdate_modal">Reset</button>` : ""}
                </div>
                <input type="date" aria-label="Target LET exam date" value="${esc(info.iso)}" data-chg="examdate_modal">
              </div>
            </details>
          </div>
          <p style="font-size:15.5px;font-weight:700;margin:0">Are you ready for it?</p>
          <div class="ready-choice-grid">
            <button type="button" class="btn primary" data-act="examcheck_ready">I'm ready!</button>
            <button type="button" class="btn tonal" data-act="examcheck_rate">I kinda feel I'm ready?</button>
            <button type="button" class="btn" data-act="examcheck_notyet">Not yet!</button>
          </div>
        `);
      };
      A.examcheck_notyet = () => {
        modal("Let's Practice Now?", `
          <p style="font-size:15.5px;font-weight:700">Let's practice now — do you want to start with practice test now?</p>
          <div class="row" style="justify-content:center;margin-top:14px">
            <button type="button" class="btn primary" data-act="examcheck_go" data-dest="practice">Yes</button>
            <button type="button" class="btn" data-act="mclose">No</button>
          </div>
        `);
      };
      const readyRouteHint = (val) => val <= 5
        ? `Score <b>${val}/10</b> → We’ll route you to <b>Practice Test</b> to build confidence with instant rationales.`
        : `Score <b>${val}/10</b> → We’ll route you to <b>My Journey → Analytics</b> to review your weak spots.`;
      window.updateReadyPreview = (val) => {
        const n = Number(val) || 5;
        EXAM_POP.rating = n;
        const vEl = $("#readySliderVal"), hEl = $("#readyRoutePreview");
        if (vEl) vEl.textContent = `${n} / 10`;
        if (hEl) hEl.innerHTML = readyRouteHint(n);
      };
      A.examcheck_rate = () => {
        EXAM_POP.rating = 5;
        modal("Rate Your Readiness", `
          <p class="muted m0">Pick a number from 1 to 10 based on how confident you feel right now.</p>
          <div id="readySliderVal" class="ready-slider-val">5 / 10</div>
          <input id="readySlider" type="range" min="1" max="10" value="5" oninput="updateReadyPreview(this.value)">
          <div id="readyRoutePreview" class="acct-box" style="margin:10px 0 4px;font-size:13.5px">${readyRouteHint(5)}</div>
          <div class="row" style="justify-content:center;margin-top:12px">
            <button type="button" class="btn primary" data-act="examcheck_rate_go" autofocus>Continue</button>
            <button type="button" class="btn" data-act="examcheck">Back</button>
          </div>
        `);
      };
      A.examcheck_rate_go = () => {
        const val = Number($("#readySlider")?.value ?? EXAM_POP.rating ?? 5);
        EXAM_POP.rating = val;
        const destName = val <= 5 ? "Practice Test" : "My Journey → Analytics";
        modal("Confirm Your Next Step", `
          <div class="acct-box" style="margin:6px 0 12px;font-size:14px">${readyRouteHint(val)}</div>
          <p class="muted m0" style="font-size:13px">Proceed to <b>${destName}</b> now?</p>
          <div class="row" style="justify-content:center;margin-top:14px">
            <button type="button" class="btn primary" data-act="ready_go" autofocus>Proceed</button>
            <button type="button" class="btn" data-act="ready_cancel">Cancel</button>
          </div>
        `);
      };
      A.ready_cancel = () => closeModal();
      A.ready_go = () => {
        const val = EXAM_POP.rating;
        closeModal();
        if (val <= 5) {
          S.modeStep.practice = true;
          go("practice");
        } else {
          S.jtab = "analytics";
          go("progress");
        }
      };
      A.examcheck_ready = () => {
        modal("Great Energy!", `
          <p style="font-size:15.5px;font-weight:700">Where do you want to go next?</p>
          <div class="row" style="justify-content:center;margin-top:14px">
            <button type="button" class="btn" data-act="examcheck_go" data-dest="home">Homepage</button>
            <button type="button" class="btn primary" data-act="examcheck_go" data-dest="progress">Check Progress</button>
          </div>
        `);
      };
      A.examcheck_go = (el) => {
        const dest = el.dataset.dest;
        closeModal();
        if (dest === "practice") { S.modeStep.practice = true; go("practice"); }
        else if (dest === "home") { go("home"); }
        else if (dest === "progress") { S.jtab = "analytics"; go("progress"); }
      };
      const CHAT_SEEN_KEY = "let_chat_seen_at";
      let chatBadgeUnsub = null;
      function renderChatBadge(count) {
        const badge = $("#chatBadge");
        if (!badge) return;
        if (curRoute() === "chat" || !count) { badge.hidden = true; badge.textContent = ""; }
        else { badge.hidden = false; badge.textContent = count > 99 ? "99+" : String(count); }
      }
      function markChatSeen() { lsSet(CHAT_SEEN_KEY, Date.now()); renderChatBadge(0); }
      async function initChatBadgeWatcher() {
        if (!Cloud.uid || chatBadgeUnsub || !navigator.onLine) return;
        const fb = Cloud.fb || (CFG.firebase?.apiKey ? await Cloud.init() : null);
        if (!fb) return;
        const { F, db } = fb;
        const seenAt = Number(lsGet(CHAT_SEEN_KEY, 0)) || 0;
        const qRef = F.query(F.collection(db, "chat"), F.orderBy("atMs", "desc"), F.limit(30));
        chatBadgeUnsub = F.onSnapshot(qRef, (snap) => {
          if (curRoute() === "chat") return markChatSeen();
          const cutoff = Date.now() - CFG.chatTtlMs;
          const unread = snap.docs.filter((doc) => {
            const m = doc.data();
            const ts = m.at?.toMillis ? m.at.toMillis() : Number(m.atMs || m.at) || 0;
            return ts >= cutoff && ts > seenAt && m.uid !== Cloud.uid;
          }).length;
          renderChatBadge(unread);
        }, () => {});
      }

      /* Router & Listeners */
      function view() {
        TTS.stop();
        const r = curRoute(), app = $("#app");
        const isJoin = r === "join-now";
        document.documentElement.classList.toggle("is-join-now", isJoin);
        document.body.classList.toggle("join-now-mode", isJoin);
        if (isJoin) {
          stopChat();
          app.innerHTML = "";
          if (!$("#promoFrame")) {
            const f = document.createElement("iframe");
            f.id = "promoFrame";
            f.className = "promo-frame";
            f.src = "promo.html";
            f.title = "TARA-LETS! by Sir JC";
            document.body.appendChild(f);
          }
          return;
        }
        $("#promoFrame")?.remove();
        app.style.setProperty("--qs", lsGet("let_qs", 1));
        document.documentElement.classList.toggle("hc", !!lsGet("let_hc", false));
        document.documentElement.classList.toggle("dys", !!lsGet("let_dys", false));
        VIEWS.notfound = VIEWS.notfound || (() => `<section class="card center" style="padding:36px 20px;max-width:520px;margin:24px auto"><h2>Page not found</h2><p class="muted">The link you opened does not exist in TARA-LETS!.</p><div class="row mt12" style="justify-content:center"><a class="btn primary" href="#/home">Back to Home</a><a class="btn" href="#/fast-drills">Start Fast Drills</a></div></section>`);
        app.innerHTML = (VIEWS[r] || (r && r !== "home" ? VIEWS.notfound : VIEWS.home))();
        const onTab = app.querySelector(".modetabs .pill.on"); if (onTab) { const s = onTab.parentElement; s.scrollLeft += onTab.getBoundingClientRect().left - s.getBoundingClientRect().left - (s.clientWidth - onTab.offsetWidth) / 2; }
        document.body.classList.toggle("is-home", r === "home");
        document.body.classList.toggle("focus", r === "exam");
        document.body.classList.toggle("study-focus", S.focusMode && ["run", "exam", "tfrun", "cardrun"].includes(r));        if (["run", "exam", "tfrun", "cardrun"].includes(r)) {
          const extras = (r === "run" || r === "exam") ? `<button type="button" class="btn sm${XT.cross ? " on" : ""}" aria-pressed="${XT.cross}" data-act="xmode">${ico("scissors", "sm")} Cross out</button>` : "";
          app.insertAdjacentHTML("beforeend", `<details class="study-tools"${XT.open ? " open" : ""}><summary class="btn sm">Reading &amp; tools</summary><div class="row"><button type="button" class="btn sm" data-act="qsize" data-v="-0.1">A−</button><button type="button" class="btn sm" data-act="qsize" data-v="0.1">A+</button><button type="button" id="quizSpeakBtn" class="btn sm" aria-pressed="false" data-act="speak">${ico("volume", "sm")} Read aloud</button><button type="button" class="btn sm" data-act="ttsopts">${ico("sliders", "sm")} Voice (${TTS.rate()}×)</button>${extras}</div></details>`);
        }
        if (r === "run") startTimer();
        if (r === "exam") startClock();
        if (r === "chat") startChat(); else stopChat();
        if (Cloud.uid) {
          maybeShowSignedInPopups();
        } else if (!lsGet("let_signed", false)) {
          let prompted = false;
          try { prompted = sessionStorage.getItem("tara_signin_prompted") === "1"; } catch (_) { console.warn(_); }
          if (!prompted) {
            try { sessionStorage.setItem("tara_signin_prompted", "1"); } catch (_) { console.warn(_); }
            setTimeout(() => { if (!Cloud.uid && curRoute() !== "join-now" && !dlgEl()?.open) A.signinmodal(); }, 220);
          }
        }
      }
      function maybeShowSignedInPopups() {
        if (!Cloud.uid || curRoute() === "join-now") return;
        const todayStr = dayKey();
        if (lsGet("let_exam_popup_day", "") === todayStr) return;
        lsSet("let_exam_popup_day", todayStr);
        if (!lsGet("let_seen4", false)) {
          lsSet("let_seen4", true);
          A.welcome();
          const d = dlgEl();
          if (d) d.addEventListener("close", () => setTimeout(() => A.examcheck(), 180), { once: true });
        } else {
          setTimeout(() => { if (!dlgEl()?.open) A.examcheck(); }, 200);
        }
      }
      const ROUTE_META = {
        home: ["TARA-LETS! by Sir JC | Free LET Board Exam Reviewer", "Free offline-first LET board exam reviewer with Practice Tests, Fast Drills, 150-item Timed Mock Exams, LOTS Flashcards, and Smart Review."],
        "join-now": ["TARA-LETS! by Sir JC | Free LET Reviewer Web App", "20,431+ TOS-based LET questions with instant rationales. Free GenEd & ProfEd. ₱50 one-time English Majorship."],
        practice: ["Practice Test | TARA-LETS! by Sir JC", "Custom LET practice sessions with immediate rationales, keywords, and category filters."],
        drills: ["Fast Drills | TARA-LETS! by Sir JC", "Quick timed LET drills with optional survival mode to build recall speed."],
        mock: ["150-Item Mock Exam | TARA-LETS! by Sir JC", "Timed 150-item TOS-balanced LET mock exam with pause, flagging, review grid, and breakdown."],
        cards: ["LOTS Flashcards | TARA-LETS! by Sir JC", "LOTS-only active recall flashcards with spaced repetition for LET reviewees."],
        search: ["Search Questions | TARA-LETS! by Sir JC", "Search LET questions, answers, keywords, and rationales offline."],
        saved: ["Saved & Notes | TARA-LETS! by Sir JC", "Review your bookmarked LET questions and personal study notes."],
        progress: ["My Journey | TARA-LETS! by Sir JC", "Track LET accuracy, score trends, study calendar, weak topics, and mistakes bank."],
        chat: ["Communities | TARA-LETS! by Sir JC", "Connect with fellow LET reviewees in 24-hour study rooms and official announcements."],
        challenge: ["Group Challenge (2–10) | TARA-LETS! by Sir JC", "Challenge 2 to 10 friends on the exact same seeded LET questions and compare live standings."],
        admin: ["Admin Dashboard | TARA-LETS! by Sir JC", "Manage analytics, student access requests, question issue tickets, and Live Presentation Studio."],
      };
      function syncRouteMeta(r) {
        const [title, desc] = ROUTE_META[r] || ROUTE_META.home;
        document.title = title;
        const md = $('meta[name="description"]');
        if (md) md.content = desc;
      }
      function route() { TTS.stop(); stopTimer(); const r = curRoute(); if (r !== "exam") clearInterval(clockTimer); sanitizeSetupCats(); syncRouteMeta(r); chrome(); view(); window.scrollTo(0, 0); PH.init(); PH.track("route_view", { route: r }); }

      document.addEventListener("click", (e) => { const el = e.target.closest("[data-act]"); if (!el || !A[el.dataset.act]) return; if (el.tagName !== "A") e.preventDefault(); A[el.dataset.act](el, e); });
      document.addEventListener("change", (e) => { const el = e.target.closest("[data-chg]"); if (el && A[el.dataset.chg]) A[el.dataset.chg](el, e); });
      document.addEventListener("submit", (e) => { const form = e.target.closest("[data-submit]"); if (!form || !A[form.dataset.submit]) return; e.preventDefault(); A[form.dataset.submit](form, e); });

      const runTpFilter = debounce((mode) => {
        const res = renderTopicChips(mode);
        const listEl = $("#tpPickList"), cntEl = $("#tpCnt"), sl = $("#tpSlider");
        if (listEl) { listEl.innerHTML = res.html; listEl.scrollTop = 0; }
        if (cntEl) cntEl.textContent = `(${res.count} · A–Z)`;
        if (sl) sl.value = 0;
      }, 120);
      const runSubFilter = debounce((mode) => {
        const res = renderSubtopicChips(mode);
        const listEl = $("#subPickList"), cntEl = $("#subCnt"), sl = $("#subSlider");
        if (listEl) { listEl.innerHTML = res.html; listEl.scrollTop = 0; }
        if (cntEl) cntEl.textContent = `(${res.count} · A–Z)`;
        if (sl) sl.value = 0;
      }, 120);

      document.addEventListener("input", (e) => {
        const inp = e.target.closest("[data-inp]");
        if (inp) { const lab = $("#" + inp.dataset.inp); if (lab) lab.textContent = inp.value; if (inp.dataset.path) { const p = inp.dataset.path.split("."); S.setup[p[0]][p[1]] = Number(inp.value); savePrefs(); } }
        const tp = e.target.closest("[data-tpsearch]");
        if (tp) {
          const mode = tp.dataset.tpsearch;
          S.setup[mode].tpQuery = tp.value;
          runTpFilter(mode);
        }
        const sub = e.target.closest("[data-subsearch]");
        if (sub) {
          const mode = sub.dataset.subsearch;
          S.setup[mode].subQuery = sub.value;
          runSubFilter(mode);
        }
        const ps = e.target.closest("[data-pslider]");
        if (ps) {
          const box = $("#" + ps.dataset.pslider);
          if (box) { const max = Math.max(0, box.scrollHeight - box.clientHeight); box.scrollTop = (Number(ps.value) / 100) * max; }
        }
      });
      document.addEventListener("scroll", (e) => {
        const box = e.target;
        if (!box?.dataset?.pscroll) return;
        const sl = $("#" + box.dataset.pscroll);
        if (!sl) return;
        const max = box.scrollHeight - box.clientHeight;
        sl.value = max > 0 ? Math.round((box.scrollTop / max) * 100) : 0;
      }, true);
      document.addEventListener("toggle", (e) => { if (e.target.matches?.(".study-tools")) XT.open = e.target.open; }, true);
      document.addEventListener("keydown", (e) => {
        if (dlgEl()?.open) return;
        if (e.target.closest("input,select,textarea") || e.ctrlKey || e.metaKey) return;
        if (e.key === "?") return A.shortcuts();
        const r = curRoute(), k = e.key.toLowerCase(), i = "1234".indexOf(k) >= 0 ? "1234".indexOf(k) : "abcd".indexOf(k);
        if (r === "run" && S.run && !S.run.done) { if (!S.run.res[S.run.i] && i >= 0 && i < 4) A.pick({ dataset: { d: i } }); else if (S.run.res[S.run.i] && (e.key === "Enter" || e.key === " " || e.key === "ArrowRight")) { e.preventDefault(); A.next(); } }
        else if (r === "cardrun" && S.cards && S.cards.i < S.cards.qs.length) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); A.flip(); } else if (S.cards.flip && (e.key === "ArrowLeft" || e.key === "1")) A.cmark({ dataset: { v: "again" } }); else if (S.cards.flip && (e.key === "ArrowDown" || e.key === "2")) A.cmark({ dataset: { v: "hard" } }); else if (S.cards.flip && (e.key === "ArrowRight" || e.key === "3")) A.cmark({ dataset: { v: "1" } }); }
        else if (r === "exam" && S.mock && !S.mock.paused) { if (i >= 0 && i < 4) A.mpick({ dataset: { d: i } }); else if (k === "f") A.mflag(); else if (e.key === "[") A.mprev(); else if (e.key === "]") A.mnext(); }
      });

      document.addEventListener("touchstart", (e) => { X2.x = e.target.closest?.(".flipcard") ? e.touches[0].clientX : 0; X2.dx = 0; }, { passive: true });
      document.addEventListener("touchmove", (e) => {
        if (!X2.x) return;
        const card = $(".flipcard"); if (!card) return;
        X2.dx = e.touches[0].clientX - X2.x;
        const clamped = Math.max(-120, Math.min(120, X2.dx));
        card.style.transform = `translateX(${clamped * 0.35}px) rotate(${clamped * 0.05}deg)`;
        const bl = $(".swipe-badge.left", card), br = $(".swipe-badge.right", card);
        if (bl) bl.style.opacity = clamped < -25 ? Math.min(1, (-clamped - 25) / 60) : 0;
        if (br) br.style.opacity = clamped > 25 ? Math.min(1, (clamped - 25) / 60) : 0;
      }, { passive: true });
      document.addEventListener("touchend", () => {
        const card = $(".flipcard"), dx = X2.dx;
        X2.x = 0; X2.dx = 0;
        if (card) { card.style.transform = ""; $$(".swipe-badge", card).forEach((b) => (b.style.opacity = 0)); }
        if (Math.abs(dx) < 80) return;
        const marks = $$('[data-act="cmark"]');
        if (marks.length) marks[dx > 0 ? marks.length - 1 : 0].click();
      });

      window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; chrome(); });
      window.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { if (S.mock && !S.mock.paused) S.mock.left = mLeft(); Cloud.flush(); } });
      window.addEventListener("beforeunload", (e) => { if (S.mock && !S.mock.paused) { S.mock.left = mLeft(); e.preventDefault(); e.returnValue = ""; } });
      window.addEventListener("offline", () => { Cloud.setStatus("off"); toast(t("now_offline")); });
      window.addEventListener("online", () => {
        if (!Cloud.fb) return Cloud.autoInit();
        const u = Cloud.fb.auth.currentUser;
        if (u && Cloud.hydrateFailed) return Cloud.onUser(u);
        Cloud.setStatus(u ? "ok" : "idle"); Cloud.flush();
      });
      window.addEventListener("storage", (e) => { if (e.key === "let_theme") applyTheme(lsGet("let_theme", null)); });
      window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (!lsGet("let_theme", null)) applyTheme(null); });

      /* #7 FB Story (9:16 1080x1920) & Feed (1:1 1080x1080) Score Cards */
      const SC_STATE = { data: null, fmt: "story" };
      function buildScoreCardCanvas(info, fmt = "story") {
        const w = 1080, h = fmt === "story" ? 1920 : 1080;
        const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        const ctx = cv.getContext("2d"), cx = w / 2, isStory = fmt === "story";
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#0A1128"); bg.addColorStop(0.5, "#11224D"); bg.addColorStop(1, "#0B1633");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        // Subtle geometric border frame
        ctx.strokeStyle = "rgba(250,204,21,0.5)"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(38, 38, w - 76, h - 76, 38); ctx.stroke();
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        // Brand pill
        const topY = isStory ? 210 : 120;
        ctx.fillStyle = "#FACC15";
        ctx.beginPath(); ctx.roundRect(cx - 210, topY - 40, 420, 80, 40); ctx.fill();
        ctx.fillStyle = "#0F1B3D"; ctx.font = "900 40px Inter, system-ui, sans-serif";
        ctx.fillText("TARA-LETS!", cx, topY + 2);
        // Mode tag
        ctx.fillStyle = "#CBD5E1"; ctx.font = "800 32px Inter, system-ui, sans-serif";
        ctx.fillText((info.label || "LET REVIEW").toUpperCase(), cx, topY + 95);
        // Main score card box
        const boxY = isStory ? 440 : 280, boxH = isStory ? 840 : 540;
        ctx.fillStyle = "#162652"; ctx.strokeStyle = "rgba(250,204,21,0.35)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(88, boxY, w - 176, boxH, 34); ctx.fill(); ctx.stroke();
        // Big percentage
        const scorePct = pct(info.c, info.n);
        const passed = info.pass ?? (scorePct >= CFG.passingScore);
        ctx.fillStyle = passed ? "#FACC15" : "#FFFFFF";
        ctx.font = `900 ${isStory ? 250 : 210}px Inter, system-ui, sans-serif`;
        ctx.fillText(`${scorePct}%`, cx, boxY + (isStory ? 290 : 195));
        // Status pill
        const pillY = boxY + (isStory ? 470 : 335);
        ctx.fillStyle = passed ? "#16A34A" : "#2563EB";
        ctx.beginPath(); ctx.roundRect(cx - 200, pillY - 36, 400, 72, 36); ctx.fill();
        ctx.fillStyle = "#FFFFFF"; ctx.font = "900 32px Inter, system-ui, sans-serif";
        ctx.fillText(passed ? "LET READY PACE!" : "KEEP DRILLING!", cx, pillY + 2);
        // Details
        ctx.fillStyle = "#F1F5F9"; ctx.font = "800 44px Inter, system-ui, sans-serif";
        ctx.fillText(`${info.c} / ${info.n} Correct${info.dur ? `  •  ${info.dur}` : ""}`, cx, boxY + (isStory ? 620 : 440));
        if (info.sub) {
          ctx.fillStyle = "#94A3B8"; ctx.font = "700 30px Inter, system-ui, sans-serif";
          ctx.fillText(info.sub, cx, boxY + (isStory ? 710 : 495));
        }
        // Motivational footer & URL
        const footY = h - (isStory ? 280 : 155);
        if (isStory) {
          ctx.fillStyle = "#FACC15"; ctx.font = "800 38px Inter, system-ui, sans-serif";
          ctx.fillText("Future LPT in the making!", cx, footY - 90);
        }
        ctx.fillStyle = "#FFFFFF"; ctx.font = "800 34px Inter, system-ui, sans-serif";
        ctx.fillText("tara-lets.online", cx, footY);
        ctx.fillStyle = "#94A3B8"; ctx.font = "600 26px Inter, system-ui, sans-serif";
        ctx.fillText(`By Sir JC • Free LET Reviewer • ${dayKey()}`, cx, footY + 52);
        return cv;
      }
      function openScoreCardModal(info) {
        SC_STATE.data = info;
        const cv = buildScoreCardCanvas(info, SC_STATE.fmt);
        const url = cv.toDataURL("image/png");
        cv.width = cv.height = 0; // release canvas RAM immediately
        modal("Share Score Card", `
          <div class="pills" style="justify-content:center">
            <button type="button" class="pill${SC_STATE.fmt === "story" ? " on" : ""}" data-act="scfmt" data-v="story">Story 9:16 (1080×1920)</button>
            <button type="button" class="pill${SC_STATE.fmt === "feed" ? " on" : ""}" data-act="scfmt" data-v="feed">Feed 1:1 (1080×1080)</button>
          </div>
          <div class="sc-preview"><img src="${url}" alt="TARA-LETS Score Card"></div>
          <div class="row" style="justify-content:center">
            <button type="button" class="btn primary" data-act="scdl">${ico("download", "sm")} Download PNG</button>
            <button type="button" class="btn tonal" data-act="scshare">${ico("share", "sm")} Share</button>
          </div>`);
      }
      A.scfmt = (el) => { SC_STATE.fmt = el.dataset.v === "feed" ? "feed" : "story"; if (SC_STATE.data) openScoreCardModal(SC_STATE.data); };
      A.scdl = () => {
        if (!SC_STATE.data) return;
        const cv = buildScoreCardCanvas(SC_STATE.data, SC_STATE.fmt);
        downloadCanvasPng(cv, `tara-lets-score-${SC_STATE.fmt}-${dayKey()}.png`);
      };
      A.scshare = () => {
        if (!SC_STATE.data) return;
        const cv = buildScoreCardCanvas(SC_STATE.data, SC_STATE.fmt);
        cv.toBlob((b) => {
          cv.width = cv.height = 0;
          if (!b) return;
          const f = new File([b], `tara-lets-score-${SC_STATE.fmt}.png`, { type: "image/png" });
          if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], title: "TARA-LETS! Score Card" }).catch(console.warn);
          const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1200);
          toast("Downloaded score card PNG!");
        }, "image/png");
      };
      A.scorecard = () => {
        const R = S.mockRes; if (!R) return;
        openScoreCardModal({ label: "150-Item Mock Exam", c: R.c, n: R.n, pass: R.pass, dur: fmtDur(R.used), sub: (Cloud.user?.name || "").split(" ")[0] });
      };
      A.dailycard = () => {
        const r = S.run; if (!r) return;
        const done = r.res.filter(Boolean), c = done.filter((x) => x.ok).length, ms = done.reduce((s, x) => s + x.ms, 0);
        const lbl = r.mode === "challenge" ? `Group Challenge · ${r.chalRoom || ""}` : "Daily 5 Challenge";
        openScoreCardModal({ label: lbl, c, n: done.length || r.items.length, dur: fmtDur(ms / 1000), sub: (Cloud.user?.name || "").split(" ")[0] });
      };

      /* #8 Group Challenge (2–10 Persons, Deterministic Seeded Questions, 1 Firestore Doc) */
      const CHAL = { room: null, code: "", busy: false, unsub: null, cat: "GenEd", n: 10, maxPlayers: 5 };
      function mulberry32(a) {
        return function () {
          let t = (a += 0x6D2B79F5);
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      function seededShuffle(arr, seed) {
        const out = arr.slice(), rng = mulberry32(seed >>> 0);
        for (let i = out.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          [out[i], out[j]] = [out[j], out[i]];
        }
        return out;
      }
      function chalPlayerId() {
        if (Cloud.uid) return Cloud.uid;
        let gid = lsGet("let_chal_gid", "");
        if (!gid) { gid = "g_" + Math.random().toString(36).slice(2, 10); lsSet("let_chal_gid", gid); }
        return gid;
      }
      function chalPlayerName() {
        return (Cloud.user?.name || lsGet("let_chal_name", "") || "Reviewer").split(" ")[0].slice(0, 28);
      }
      function getSavedGroups() {
        const list = lsGet("let_my_groups", []);
        return Array.isArray(list) ? list : [];
      }
      function saveMyGroup(code, groupName, cat) {
        if (!code) return;
        const list = getSavedGroups().filter((g) => g.code !== code);
        list.unshift({ code, name: groupName || `Group ${code}`, cat: cat || "GenEd", at: Date.now() });
        lsSet("let_my_groups", list.slice(0, 8));
      }
      async function loadChallengeRoom(code) {
        code = String(code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
        if (!code) return;
        CHAL.code = code; CHAL.busy = true;
        if (curRoute() === "chat" || curRoute() === "challenge") rerender();
        try {
          const fb = Cloud.fb || (await Cloud.init());
          if (!fb) { CHAL.busy = false; toast("Study Groups need internet connection."); return rerender(); }
          if (!Cloud.uid) { CHAL.busy = false; toast("Please sign in first to open a study group."); return rerender(); }
          const snap = await fb.F.getDoc(fb.F.doc(fb.db, "challenges", code));
          if (!snap.exists()) {
            CHAL.room = null; toast(`Study group ${code} not found.`);
          } else {
            const data = snap.data();
            CHAL.room = { code, ...data };
            saveMyGroup(code, data.groupName || `Group ${code}`, data.cat);
          }
        } catch (err) { console.warn(err); toast("Could not load group. Check your connection."); }
        finally { CHAL.busy = false; if (curRoute() === "chat" || curRoute() === "challenge") rerender(); }
      }
      async function submitChallengeScore(code, c, n, ms) {
        try {
          const fb = Cloud.fb || (await Cloud.init());
          if (!fb || !code || !Cloud.uid) return;
          const pid = Cloud.uid;
          const ref = fb.F.doc(fb.db, "challenges", code);
          const snap = await fb.F.getDoc(ref);
          if (!snap.exists()) return;
          const room = snap.data(), players = Object.assign({}, room.players || {});
          const maxP = Math.max(2, Math.min(10, Number(room.maxPlayers) || 5));
          if (!players[pid] && Object.keys(players).length >= maxP) return toast(`Group is full (${maxP}/${maxP} members).`);
          const prev = players[pid] || {};
          const today = dayKey();
          const daysDone = prev.day === today ? (prev.days || 1) : ((prev.days || 0) + 1);
          const entry = { name: chalPlayerName(), photo: safeHttpsUrl(Cloud.user?.photo, 300), c, n, ms: Math.min(86400000, Math.round(Math.max(0, Number(ms) || 0))), day: today, days: daysDone, at: Date.now() };
          await fb.F.updateDoc(ref, new fb.F.FieldPath("players", pid), entry);
          players[pid] = entry;
          CHAL.room = { code, ...room, players };
        } catch (err) { console.warn(err); }
      }
      function renderStudyGroupsPanel() {
        const params = new URLSearchParams(location.hash.split("?")[1] || "");
        const urlCode = (params.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (urlCode && CHAL.code !== urlCode && !CHAL.busy) setTimeout(() => loadChallengeRoom(urlCode), 0);
        if (CHAL.busy) return `<div class="center"><div class="spin"></div><p role="status">Loading Study Group…</p></div>`;
        const today = dayKey();
        if (CHAL.room) {
          const rm = CHAL.room, players = Object.entries(rm.players || {}).map(([id, p]) => ({ id, ...p }));
          players.sort((a, b) => ((b.day === today ? 1 : 0) - (a.day === today ? 1 : 0)) || (b.c || 0) - (a.c || 0) || (a.ms || 0) - (b.ms || 0));
          const maxP = Math.max(2, Math.min(10, Number(rm.maxPlayers) || 5));
          const pid = chalPlayerId(), myRec = rm.players?.[pid], doneToday = myRec?.day === today;
          const alreadyIn = !!myRec, isFull = !alreadyIn && players.length >= maxP;
          const todayCount = players.filter((p) => p.day === today).length;
          const link = `${location.origin}${location.pathname}#/communities?room=${rm.code}`;
          return `<div class="chal-hero">
              <div class="chal-code-box">
                <div>
                  <small class="muted" style="display:block">${esc(rm.groupName || "STUDY GROUP")} · CODE</small>
                  <span class="chal-code">${esc(rm.code)}</span>
                </div>
                <div class="row m0">
                  <button type="button" class="btn sm tonal" data-act="chalcopy" data-url="${esc(link)}">${ico("copy", "sm")} Invite Link</button>
                  <button type="button" class="btn sm" data-act="chalrefresh">${ico("refresh", "sm")} Refresh</button>
                </div>
              </div>
              <div class="chips snap-x">
                <span class="chip sm">${esc(Bank.catName(rm.cat || "*"))}</span>
                <span class="chip sm">${rm.n || 10} items/day</span>
                <span class="chip sm ${isFull ? "bad" : "ok"}">${players.length}/${maxP} members</span>
                <span class="chip sm ok">${todayCount} studied today</span>
              </div>
              <div class="row mt8">
                ${isFull ? `<span class="chip bad">Group full (${maxP}/${maxP})</span>` : `<button type="button" class="btn primary" data-act="chalplay">${ico("drills", "sm")} ${doneToday ? "Replay Today's Drill" : "Start Today's Group Drill"}</button>`}
                <button type="button" class="btn" data-act="challeave">All Groups</button>
              </div>
            </div>
            <section class="card mt12">
              <div class="row-h"><h3 class="m0">Daily Study Standings (${today})</h3><small class="muted">Fresh shared set every day</small></div>
              <div class="chal-players snap-y">
                ${players.length ? players.map((p, i) => `<div class="chal-p${i === 0 && p.day === today ? " top1" : ""}">
                  <div class="chal-p-left">
                    ${rkAvatarHtml(p.photo, p.name || "R", "rk-ava sm")}
                    <div>
                      <b>#${i + 1} ${esc(p.name || "Reviewer")}${p.id === pid ? " (You)" : ""}</b>
                      <small class="muted" style="display:block">${p.day === today ? `Done today · ${fmtDur((p.ms || 0) / 1000)}` : `Last active: ${p.day || "earlier"}`}${p.days ? ` · ${p.days}d total` : ""}</small>
                    </div>
                  </div>
                  <span class="chip sm ${p.day === today ? "ok" : ""}"><b>${p.c}/${p.n}</b> (${pct(p.c, p.n)}%)</span>
                </div>`).join("") : `<p class="muted m0">No one has completed today's group drill yet. Tap <b>Start Today's Group Drill</b> to kick off today's study session!</p>`}
              </div>
            </section>`;
        }
        const saved = getSavedGroups();
        const savedHtml = saved.length ? `<section class="card mb12">
          <div class="row-h"><h3 class="m0">My Study Groups</h3><small class="muted">Tap to open</small></div>
          <div class="my-groups-strip snap-x">${saved.map((g) => `<button type="button" class="my-group-chip" data-act="chalopen" data-code="${esc(g.code)}"><b>${esc(g.name)}</b><span>${esc(g.code)} · ${esc(Bank.catName(g.cat || "*"))}</span></button>`).join("")}</div>
        </section>` : "";
        return `${savedHtml}
          <div class="chal-grid">
            <section class="card">
              <h3>Create Your Study Group</h3>
              <p class="muted" style="font-size:13px;margin-top:0">Study the exact same daily questions with 2 to 10 friends. Fresh shared set every day.</p>
              <form class="itsm-edit-grid" data-submit="chalcreate">
                <label>Group Name<input id="chalGroup" type="text" required maxlength="36" placeholder="e.g. March 2027 LPT Squad"></label>
                <label>Your Display Name<input id="chalName" type="text" maxlength="28" value="${esc(chalPlayerName())}" placeholder="e.g. Maria"></label>
                <label>Daily Focus
                  <select id="chalCat">
                    <option value="GenEd">General Education</option>
                    <option value="ProfEd">Professional Education</option>
                    <option value="*">Mixed (GenEd + ProfEd)</option>
                  </select>
                </label>
                <div class="grid2">
                  <label>Daily Items<select id="chalN"><option value="10" selected>10 items/day</option><option value="15">15 items/day</option><option value="20">20 items/day</option></select></label>
                  <label>Max Members<select id="chalMax">${[2, 3, 4, 5, 6, 8, 10].map((m) => `<option value="${m}"${m === 5 ? " selected" : ""}>Up to ${m}</option>`).join("")}</select></label>
                </div>
                <button type="submit" class="btn primary mt8">${ico("target", "sm")} Create Study Group</button>
              </form>
            </section>
            <section class="card">
              <h3>Join a Study Group</h3>
              <p class="muted" style="font-size:13px;margin-top:0">Enter a 6-character code from your classmate to join their daily drills.</p>
              <form class="itsm-edit-grid" data-submit="chaljoin">
                <label>Group Code<input id="chalJoinCode" type="text" required maxlength="8" placeholder="e.g. LET4K9" style="text-transform:uppercase;letter-spacing:.1em;font-weight:800"></label>
                <button type="submit" class="btn tonal mt8">${ico("arrowRight", "sm")} Join Group</button>
              </form>
            </section>
          </div>`;
      }
      VIEWS.challenge = () => {
        CHAT.tab = "groups";
        return VIEWS.chat();
      };
      A.chalopen = (el) => {
        const code = (el.dataset.code || "").toUpperCase();
        if (!code) return;
        CHAT.tab = "groups";
        location.hash = `#/communities?room=${code}`;
        loadChallengeRoom(code);
      };
      A.chalcreate = async () => {
        if (CHAL._creating) return;
        const groupName = ($("#chalGroup")?.value || "").trim().slice(0, 36) || "LET Study Squad";
        const nm = ($("#chalName")?.value || "").trim().slice(0, 28) || "Reviewer";
        lsSet("let_chal_name", nm);
        const cat = $("#chalCat")?.value || "GenEd";
        const n = Number($("#chalN")?.value) || 10;
        const maxPlayers = Math.max(2, Math.min(10, Number($("#chalMax")?.value) || 5));
        const pool = Bank.byCat(cat).filter((tp) => !isEngKey(tp.key));
        if (!pool.length) return toast("No topics available.");
        const seed = Math.floor(Math.random() * 1e9) + 1;
        const topicKeys = seededShuffle(pool.map((x) => x.key), seed).slice(0, Math.min(4, pool.length));
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
        CHAL._creating = true;
        try {
          const fb = Cloud.fb || (await Cloud.init());
          if (!fb) return toast("Creating a study group needs internet connection.");
          if (!Cloud.uid) return toast("Please sign in with Google first to create a study group.");
          const now = Date.now();
          const room = { groupName, cat, n, seed, topicKeys, maxPlayers, host: nm, hostUid: Cloud.uid, at: now, expiresAt: fb.F.Timestamp.fromMillis(now + 864e5), players: {} };
          await fb.F.setDoc(fb.F.doc(fb.db, "challenges", code), room);
          CHAL.code = code; CHAL.room = { code, ...room };
          saveMyGroup(code, groupName, cat);
          CHAT.tab = "groups";
          location.hash = `#/communities?room=${code}`;
          toast(`Study group "${groupName}" (${code}) created!`);
          rerender();
        } catch (e) { toast("Could not create group: " + (e.code || e.message)); }
        finally { CHAL._creating = false; }
      };
      A.chaljoin = () => {
        const code = ($("#chalJoinCode")?.value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (code.length < 4) return toast("Enter a valid group code.");
        CHAT.tab = "groups";
        location.hash = `#/communities?room=${code}`;
        loadChallengeRoom(code);
      };
      A.chalcopy = (el) => {
        navigator.clipboard?.writeText(el.dataset.url || location.href).then(() => toast("Group invite link copied!")).catch(() => toast("Copy the URL from your address bar."));
      };
      A.chalrefresh = () => { if (CHAL.code) loadChallengeRoom(CHAL.code); };
      A.challeave = () => { CHAL.room = null; CHAL.code = ""; CHAT.tab = "groups"; location.hash = "#/communities"; rerender(); };
      A.chalback = () => { const code = S.run?.chalRoom || CHAL.code; S.run = null; CHAT.tab = "groups"; location.hash = code ? `#/communities?room=${code}` : "#/communities"; if (code) loadChallengeRoom(code); };
      A.chalplay = async () => {
        const rm = CHAL.room; if (!rm) return;
        const keys = Array.isArray(rm.topicKeys) && rm.topicKeys.length ? rm.topicKeys : Bank.byCat(rm.cat || "GenEd").filter((tp) => !isEngKey(tp.key)).slice(0, 4).map((x) => x.key);
        const pools = await gather(keys); if (!pools) return;
        const dayOffset = Number(dayKey().replace(/-/g, "")) || 0;
        const seed = (Number(rm.seed) || 12345) + dayOffset;
        const all = pools.flat().sort((a, b) => String(a.id).localeCompare(String(b.id)));
        const picked = seededShuffle(all, seed).slice(0, rm.n || 10);
        if (!picked.length) return toast("No questions found for this group.");
        XT.cross = false;
        const items = picked.map((q, idx) => ({ q, ord: seededShuffle([0, 1, 2, 3], seed + idx * 97 + 13) }));
        S.run = { mode: "challenge", chalRoom: rm.code, items, shufOpts: true, i: 0, res: [], qStart: Date.now(), timer: 0, done: false, flags: {}, survival: false, lives: null };
        S.showReview = false; S.showFlag = false; go("run");
      };
(() => {
  /* 1. 17-column generator format */
  const oldParse = parseTsv, oldQs = toQuestions;
  parseTsv = (text) => {
    const s = text.replace(/^\uFEFF/, "");
    if (!/^[^\n]*Flashcard Front \(/.test(s)) return oldParse(s);
    // plain tab split, so a stem that starts with a quotation mark stays intact
    const cell = (c) => (/^"(?:[^"]|"")*"$/.test(c) && c.includes('""') ? c.slice(1, -1).replace(/""/g, '"') : c);
    return s.split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split("\t").map(cell));
  };
  toQuestions = (rows, f) => {
    const head = (rows[0] || []).map((h) => h.trim().replace(/^(flashcard (front|back))\s*\(.*$/i, "$1"));
    const res = oldQs(rows.length ? [head, ...rows.slice(1)] : rows, f);
    const fi = head.findIndex((h) => /^flashcard front$/i.test(h)), bi = head.findIndex((h) => /^flashcard back$/i.test(h));
    res.qs.forEach((q) => { q.card = fi < 0 || !!((rows[q.n][fi] || "").trim() && (rows[q.n][bi] || "").trim()); });
    return res;
  };

  /* Chapter titles come from the Subject column */
  const titles = lsGet("let_titles", {});
  const retitle = (k) => {
    const tp = Bank.topic(k), sub = Bank.cache[k]?.[0]?.sub;
    if (tp && sub) { tp.label = titles[k] = sub; lsSet("let_titles", titles); }
  };
  const init = Bank.init, load = Bank.load, many = Bank.loadMany;
  Bank.init = async function () {
    await init.call(this);
    this.version += "+f27+mask1"; // re-parse cached banks with answer-leak masker
    this.topics.forEach((tp) => { if (titles[tp.key]) tp.label = titles[tp.key]; });
  };
  Bank.load = async function (k, n) { const r = await load.call(this, k, n); retitle(k); return r; };
  Bank.loadMany = async function (keys, cb) { const r = await many.call(this, keys, cb); keys.forEach(retitle); return r; };

  /* Flashcards: only rows that have a front and a back */
  startCards = async function () {
    const s = S.setup.cards; let qs;
    if (s.pool === "mis") { loading(); qs = await Bank.byIds(Object.keys(Store.d.mis)).catch(() => []); }
    else {
      if (s.cat === "EngMajor" && !canEngMajor()) return toast(ENG_LOCK_MSG);
      const pool = Bank.byCat(s.cat).filter((tp) => canEngMajor() || !isEngKey(tp.key));
      const keys = s.pool === "sel" ? s.topics : shuffle(pool.map((x) => x.key)).slice(0, CFG.randomTopics);
      const pools = await gather(keys); if (!pools) return; qs = pools.flat();
    }
    qs = qs.filter((q) => q.lv === "LOTS" && q.card && (!s.unknown || Store.d.fc[q.id]));
    qs = (s.shuffleOpts !== false ? shuffle(qs) : qs.slice()).sort((a, b) => fcDue(b.id) - fcDue(a.id) || fcBox(a.id) - fcBox(b.id)).slice(0, s.n);
    if (!qs.length) { toast(t("none_yet")); return route(); }
    S.cards = { qs, i: 0, flip: false, knew: 0, didnt: 0, hard: 0, miss: [], repeated: {}, flags: {} };
    go("cardrun");
  };

  /* 2. Home: Daily 5 beside Question of the Day */
  const home = VIEWS.home;
  VIEWS.home = () => {
    const d = document.createElement("div"); d.innerHTML = home();
    const row = d.querySelector(".home-utility-row"), strip = d.querySelector(".daily-strip");
    if (row && strip) {
      strip.classList.remove("mt12"); row.prepend(strip);
    }
    return d.innerHTML;
  };

  const boot = document.querySelector("#app .spin");
  if (boot) boot.insertAdjacentHTML("afterend", '<p role="status">Preparing your reviewer…</p>');
})();
      /* BOOT */
      async function boot() {
        setLang(lang);
        applyTheme(lsGet("let_theme", null));
        Store.load();
        await Bank.init();
        const warm = async () => {
          const c = navigator.connection;
          if (c && (c.saveData || /2g/.test(c.effectiveType || ""))) return;
          const queue = Bank.topics.filter((tp) => !isEngKey(tp.key)).map((tp) => tp.key);
          const worker = async () => { while (queue.length) await Bank.load(queue.shift()).catch(console.warn); };
          await Promise.all([worker(), worker(), worker(), worker()]);
        };
        setTimeout(warm, 800);
        const saved = lsGet("let_prefs", {});
        for (const m of Object.keys(S.setup)) Object.assign(S.setup[m], saved[m] || {});
        sanitizeSetupCats();
        const topIn = $(".top-in"), burger = $("#btnBurger");
        const setMenu = (open) => {
          if (!topIn || !burger) return;
          topIn.classList.toggle("menu-open", open);
          burger.setAttribute("aria-expanded", String(open));
        };
        if (burger) burger.onclick = (e) => { e.stopPropagation(); setMenu(!topIn?.classList.contains("menu-open")); };
        document.addEventListener("click", (e) => {
          if (!topIn?.classList.contains("menu-open")) return;
          if (!e.target.closest(".top-in")) setMenu(false);
        });
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && topIn?.classList.contains("menu-open")) setMenu(false);
        });
        $("#btnLang").onclick = () => { A.lang(); setMenu(false); };
        $("#btnTheme").onclick = () => { A.theme(); setMenu(false); };
        $("#btnAcct").onclick = () => { A.account(); setMenu(false); };
        if ($("#btnDeskAcct")) $("#btnDeskAcct").onclick = () => { A.account(); setMenu(false); };
        $("#btnInstall").onclick = () => { A.install(); setMenu(false); };
        $("#btnShareTop").onclick = () => { A.share(); setMenu(false); };
        const progEl = $("#scrollProg"), topBtn = $("#btnTop");
        const onWinScroll = () => {
          const doc = document.documentElement;
          const max = Math.max(0, doc.scrollHeight - window.innerHeight);
          if (progEl) progEl.style.width = max > 20 ? `${Math.min(100, Math.round((window.scrollY / max) * 100))}%` : "0%";
          if (topBtn) topBtn.classList.toggle("show", window.scrollY > 360);
        };
        window.addEventListener("scroll", onWinScroll, { passive: true });
        document.addEventListener("scroll", (e) => {
          const track = e.target;
          if (!track || !track.matches?.(".home-modes-card .hcards")) return;
          const dots = [...track.parentElement.querySelectorAll(".carousel-dots button")];
          if (!dots.length) return;
          const max = Math.max(1, track.scrollWidth - track.clientWidth);
          const idx = Math.min(dots.length - 1, Math.round((track.scrollLeft / max) * (dots.length - 1)));
          dots.forEach((b, i) => { b.classList.toggle("active", i === idx); b.setAttribute("aria-current", i === idx ? "true" : "false"); });
        }, true);
        document.addEventListener("click", (e) => {
          const dot = e.target.closest?.(".carousel-dots button[data-slide]");
          if (!dot) return;
          const track = dot.closest(".hcards-wrap")?.querySelector(".hcards");
          if (!track) return;
          const dots = [...dot.parentElement.querySelectorAll("button")];
          const idx = Number(dot.dataset.slide) || 0;
          const max = Math.max(0, track.scrollWidth - track.clientWidth);
          track.scrollTo({ left: (max * idx) / Math.max(1, dots.length - 1), behavior: "smooth" });
          dots.forEach((b, i) => { b.classList.toggle("active", i === idx); b.setAttribute("aria-current", i === idx ? "true" : "false"); });
        });
        if (topBtn) topBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
        window.addEventListener("hashchange", () => { setMenu(false); route(); onWinScroll(); });
        window.addEventListener("error", (ev) => { if (!/-extension:/.test(ev?.filename || "")) Cloud.logError(ev?.message || "Script error"); });
        window.addEventListener("unhandledrejection", (ev) => { if (!/-extension:/.test(ev?.reason?.stack || "")) Cloud.logError(ev?.reason?.message || String(ev?.reason || "Unhandled promise rejection")); });
        const DRAFT_IDS = new Set(["chatInp", "repNote", "payRef", "chalGroup", "annInp"]);
        document.addEventListener("input", (ev) => {
          const el = ev.target;
          if (el && DRAFT_IDS.has(el.id)) lsSet("let_draft_" + el.id, el.value);
        });
        document.addEventListener("submit", (ev) => {
          ev.target?.querySelectorAll("input,textarea")?.forEach((el) => { if (DRAFT_IDS.has(el.id)) lsSet("let_draft_" + el.id, ""); });
        });
        const origView = view;
        view = function () {
          origView();
          DRAFT_IDS.forEach((id) => {
            const el = $("#" + id), val = lsGet("let_draft_" + id, "");
            if (el && !el.value && val) el.value = val;
          });
        };
        route();
        onWinScroll();
        Cloud.autoInit();
        if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(console.warn);
      }
      /* True or False mode (unified 3-step setup with Topics, Subtopics & Level + runner) */
      const tfTopics = (cat = "*") => Bank.topics.filter((x) => x.tf > 0 && (cat === "*" || x.cat === cat) && (canEngMajor() || !isEngKey(x.key)));
      S.tfSetup = S.tfSetup || { open: false, pg: 1, cat: "*", group: "*", sub: "*", lv: "ALL", n: 20, shuffle: true, find: "" };
      VIEWS["true-or-false"] = () => {
        const st = S.tfSetup;
        const catList = tfTopics(st.cat);
        const groups = [...new Set(catList.map((x) => x.group).filter(Boolean))].sort();
        const grpList = st.group && st.group !== "*" ? catList.filter((x) => x.group === st.group) : catList;
        const subList = st.sub && st.sub !== "*" ? grpList.filter((x) => x.key === st.sub) : grpList;
        const total = subList.reduce((n, x) => n + x.tf, 0);
        const catLbl = st.cat === "*" ? "All categories" : Bank.catName(st.cat);
        const cats = [["*", "All Categories"], ...Bank.cats().map((c) => [c.id, Bank.catName(c.id)])];
        const catPills = `<div class="pills snap-x">${cats.map(([id, lbl]) => {
          const dis = id === "EngMajor" && !canEngMajor();
          return `<button type="button" class="pill${st.cat === id ? " on" : ""}" data-act="tfcat" data-v="${id}"${dis ? " disabled" : ""}>${esc(lbl)}${dis ? " " + ico("lock", "sm") : ""}</button>`;
        }).join("")}</div>`;
        const lvPillsHtml = `<div class="pills snap-x">${["ALL", "LOTS", "HOTS"].map((v) => `<button type="button" class="pill${(st.lv || "ALL") === v ? " on" : ""}" data-act="tflv" data-v="${v}">${v === "ALL" ? "All levels" : v}</button>`).join("")}</div>`;
        const grpOpts = `<option value="*"${sel(st.group || "*", "*")}>All topics (${groups.length})</option>` + groups.map((g) => `<option value="${esc(g)}"${sel(st.group, g)}>${esc(g)}</option>`).join("");
        const subOpts = `<option value="*"${sel(st.sub || "*", "*")}>All subtopics (${grpList.length})</option>` + grpList.map((x) => `<option value="${esc(x.key)}"${sel(st.sub, x.key)}>${esc(x.label)} (${x.tf})</option>`).join("");
        const wiz = st.open ? `
          <div class="flow-steps prog-fade snap-x" aria-label="Setup steps">
            <button type="button" class="flow-step ${st.pg === 1 ? "cur" : "done"}" data-act="tfpg" data-v="1"><i>${st.pg > 1 ? "✓" : "1"}</i><span>Category &amp; Topics</span></button>
            <div class="flow-line${st.pg > 1 ? " done" : ""}" aria-hidden="true"></div>
            <button type="button" class="flow-step ${st.pg === 2 ? "cur" : ""}" data-act="tfpg" data-v="2"><i>2</i><span>Level &amp; Size</span></button>
          </div>
          ${st.pg === 1
            ? `${scopeDropdownsCard("tf", (tp) => tp.tf || 0)}
               <div class="wiz-nav prog-fade"><button type="button" class="btn primary big" data-act="tfpg" data-v="2">Choose Level ${ico("arrowRight", "sm")}</button></div>`
            : `<section class="card prog-fade">
                 <h3 class="step-h"><b>Step 2:</b> Cognitive Level &amp; Pace</h3>
                 <p class="muted m0" style="font-size:12.5px;margin-bottom:10px">Filter level and choose how many statements to practice from ${esc(catLbl)}.</p>
                 ${lvPillsHtml}
                 <div class="wiz-divider"></div>
                 ${itemPaceControl("tf", total || 300)}
                 <div class="wiz-divider"></div>
                 <label class="check"><input type="checkbox" data-chg="tfshuf"${st.shuffle ? " checked" : ""}><span class="chk-txt"><b>Shuffle Statements</b><small>(Random order)</small></span></label>
               </section>
               <div class="wiz-nav prog-fade"><button type="button" class="btn" data-act="tfpg" data-v="1">← Back</button><button type="button" class="btn primary big" data-act="tfstart"${total ? "" : " disabled"}>Start (${Math.min(st.n, total)} of ${total} items)</button></div>`
          }` : "";        return `${modeTabs("true-or-false")}
          <section class="card mode-head"><h1>${t("tf_t")}</h1><p class="muted">${t("tf_d")}</p>
            ${modeSteps([
              ["Pick Scope", "Choose category, topic, subtopic, and level."],
              ["Judge Fast", "Answer TRUE (T) or FALSE (F) quickly."],
              ["Master Traps", "Review instant rationales and memory tips."],
            ])}
          </section>
          ${!st.open ? `<div class="quick-row prog-fade"><button type="button" class="btn tonal big m0 quick-btn" data-act="tfopen"><span class="qb-main">${ico("sliders", "sm")} Customize</span><span class="qb-sub">Pick topic, subtopic &amp; level</span></button><button type="button" class="btn primary big m0 quick-btn" data-act="tfstart"${total ? "" : " disabled"}><span class="qb-main">Quick Start ${ico("arrowRight", "sm")}</span><span class="qb-sub">${esc(catLbl)} · ${Math.min(st.n, total)} items</span></button></div>` : ""}
          ${wiz}`;
      };
      A.tfopen = () => { S.tfSetup.open = true; S.tfSetup.pg = 1; view(); };
      A.tfpg = (el) => { S.tfSetup.pg = Number(el.dataset.v) || 1; view(); };
      A.tfcat = (el) => { S.tfSetup.cat = el.dataset.v || "*"; S.tfSetup.group = "*"; S.tfSetup.sub = "*"; view(); };
      A.tfgrp = (el) => { S.tfSetup.group = el.value || "*"; S.tfSetup.sub = "*"; view(); };
      A.tfsub = (el) => { S.tfSetup.sub = el.value || "*"; view(); };
      A.tflv = (el) => { S.tfSetup.lv = el.dataset.v || "ALL"; view(); };
      A.tfn = (el) => { S.tfSetup.n = Number(el.dataset.v) || 20; view(); };
      A.tfshuf = (el) => { S.tfSetup.shuffle = !!el.checked; };
      A.tfstart = async () => {
        const st = getScopeState("tf");
        let list = tfTopics("*");
        if (st.cats.length) list = list.filter((x) => st.cats.includes(x.cat));
        if (st.groups.length) list = list.filter((x) => st.groups.includes(x.group || x.label));
        if (st.subs.length) list = list.filter((x) => st.subs.includes(x.key));
        if (!list.length) return toast("No True or False statements in this selection yet.");
        const pools = await gather(list.map((x) => x.key)); if (!pools) return;
        let items = pools.flat().filter((q) => q.tf && (!st.lv || st.lv === "ALL" || q.lv === st.lv));
        if (!items.length) return toast("No statements match that level filter.");
        if (st.shuffle !== false) items = shuffle(items);
        S.tf = { items: items.slice(0, st.n || 20), i: 0, c: 0, ans: null, hinted: false, flags: {}, missed: [], started: Date.now() };
        if (curRoute() === "tfrun") view(); else go("tfrun");
      };
      VIEWS.tfrun = () => {
        const r = S.tf; if (!r || !r.items.length) { go("true-or-false"); return ""; }
        const q = r.items[r.i];
        if (!q) {
          const secs = Math.max(1, Math.round((Date.now() - (r.started || Date.now())) / 1000));
          const p = pct(r.c, r.items.length);
          return `<section class="card center"><h1>Session Complete</h1><h2>${p}% · ${r.c} / ${r.items.length}</h2>
            <div class="stat-strip"><div class="stat"><b>${secs}s</b><small>Time</small></div><div class="stat"><b>${Math.round(secs / r.items.length)}s</b><small>Avg/Item</small></div><div class="stat"><b>${r.missed.length}</b><small>Missed</small></div></div>
            <div class="row center"><button type="button" class="btn primary" data-act="tfstart">New Session</button><a class="btn" href="#/true-or-false">Back to Setup</a><a class="btn" href="#/home">Home</a></div></section>`;
        }
        const done = r.ans !== null;
        const pctBar = Math.round(((r.i + (done ? 1 : 0)) / r.items.length) * 100);
        const canHint = !done && Boolean(q.hint);
        const mnTip = q.mnemonic ? `<div class="kw-box" style="margin-top:8px"><b>Memory Tip:</b> ${esc(q.mnemonic.text || q.mnemonic.title || "")}${q.mnemonic.expansion ? ` — ${esc(q.mnemonic.expansion)}` : ""}</div>` : "";
        return `${playTop({ quitHref: "#/true-or-false", i: r.i + 1, n: r.items.length, qid: q.id, pctBar })}
          <section class="q-surface">
            ${qMeta(q)}
            <h2 class="qtext tf-stmt">${esc(q.tf.s)}</h2>
            <div class="tf-row">${[true, false].map((v) => `<button type="button" class="btn big tf-${v}" data-act="tfpick" data-v="${v}"${done ? " disabled" : ""}>[${v ? "T" : "F"}] ${v ? "TRUE" : "FALSE"}</button>`).join("")}</div>
          </section>
          ${canHint || done ? `<div class="run-action-row">${canHint ? `<button type="button" class="btn accent big m0" data-act="tfhint">${ico("bulb", "sm")} ${t(r.hinted ? "hide_hint" : "show_hint")}</button>` : ""}${done ? `<div class="sticky-next"><button type="button" class="btn primary big m0" data-act="tfnext">${r.i + 1 < r.items.length ? t("next") + " " + ico("arrowRight", "sm") : t("finish")}</button></div>` : ""}</div>${canHint && r.hinted ? `<div class="kw"><b>${t("hint")}:</b> ${esc(q.hint)}</div>` : ""}` : ""}
          ${done ? `<div class="rat ${r.ans === q.tf.a ? "ok" : "bad"}" role="status"><b>${r.ans === q.tf.a ? "Correct" : "Incorrect"}. The answer is ${q.tf.a ? "TRUE" : "FALSE"}.</b><p>${esc(q.tf.why)}</p>${q.kw ? `<p class="muted m0"><b>Keyword:</b> ${esc(q.kw)}</p>` : ""}${mnTip}</div>` : ""}
          ${navbar({ back: "tfback", skip: "tfskip", flag: "tfflag", noBack: !r.i, flagged: !!r.flags?.[q.id] })}`;
      };
      A.tfpick = (el) => { const r = S.tf; if (!r || r.ans !== null) return; const q = r.items[r.i]; if (!q) return; r.ans = el.dataset.v === "true"; const ok = r.ans === q.tf.a; if (ok) r.c++; else r.missed.push(q); Store.record(q, ok, 0); view(); };
      A.tfnext = () => { if (!S.tf) return; S.tf.i++; S.tf.ans = null; S.tf.hinted = false; view(); };
      A.tfhint = () => { if (!S.tf) return; S.tf.hinted = !S.tf.hinted; view(); };
      A.tfback = () => { if (S.tf && S.tf.i > 0) { S.tf.i--; S.tf.ans = null; S.tf.hinted = false; view(); } };
      A.tfskip = () => { if (!S.tf) return; S.tf.i++; S.tf.ans = null; S.tf.hinted = false; view(); };
      A.tfflag = () => { const r = S.tf, q = r?.items[r.i]; if (!q) return; r.flags = r.flags || {}; if (r.flags[q.id]) delete r.flags[q.id]; else r.flags[q.id] = 1; rerender(); };
      document.addEventListener("keydown", (e) => {
        if (curRoute() !== "tfrun" || e.ctrlKey || e.metaKey || e.target.closest("input,textarea,dialog")) return;
        const k = e.key.toLowerCase();
        if (k === "t" || k === "1") A.tfpick({ dataset: { v: "true" } });
        else if (k === "f" || k === "2") A.tfpick({ dataset: { v: "false" } });
        else if ((k === "enter" || k === " " || k === "arrowright") && S.tf && S.tf.ans !== null) { e.preventDefault(); A.tfnext(); }
      });

      /* Mnemonics mode (unified 3-step setup + viewer) */
      const mnTopics = (cat = "*") => Bank.topics.filter((x) => x.mn > 0 && (cat === "*" || x.cat === cat) && (canEngMajor() || !isEngKey(x.key)));
      S.mnSetup = S.mnSetup || { open: false, pg: 1, cat: "*", find: "" };
      VIEWS.mnemonics = () => {
        const st = S.mnSetup, list = mnTopics(st.cat);
        const total = list.reduce((n, x) => n + x.mn, 0);
        const catLbl = st.cat === "*" ? "All categories" : Bank.catName(st.cat);
        const cats = [["*", "All Categories"], ...Bank.cats().map((c) => [c.id, Bank.catName(c.id)])];
        const catPills = `<div class="pills snap-x">${cats.map(([id, lbl]) => {
          const dis = id === "EngMajor" && !canEngMajor();
          return `<button type="button" class="pill${st.cat === id ? " on" : ""}" data-act="mncat" data-v="${id}" aria-pressed="${st.cat === id}"${dis ? " disabled" : ""}>${esc(lbl)}${dis ? " " + ico("lock", "sm") : ""}</button>`;
        }).join("")}</div>`;
        const groups = [...new Set(list.map((x) => x.cat + "|" + x.group))];
        const q = (st.find || "").trim().toLowerCase();
        const groupLbl = (g) => g.split("|")[1] || g;        const hit = (g) => !q || groupLbl(g).toLowerCase().includes(q);
        const deckBtn = (v, label, n, show = true) => `<button type="button" class="btn mn-deck"${show ? "" : " hidden"} data-act="mnopen" data-v="${esc(v)}"><span>${esc(label)}</span><span>${n}</span></button>`;
        const wiz = st.open ? `
          <div class="flow-steps prog-fade snap-x" aria-label="Setup steps">
            <button type="button" class="flow-step ${st.pg === 1 ? "cur" : "done"}" data-act="mnpg" data-v="1"><i>${st.pg > 1 ? "✓" : "1"}</i><span>Category</span></button>
          </div>
          ${`${scopeDropdownsCard("mn", (tp) => tp.mn || 0)}
               <div class="wiz-nav prog-fade"><button type="button" class="btn primary big" data-act="mnopen" data-v="scope">Start ${ico("arrowRight", "sm")}</button></div>`
          }` : "";
        return `${modeTabs("mnemonics")}
          <section class="card mode-head"><h1>${t("mnem_t")}</h1><p class="muted">${t("mnem_d")}</p>
            ${modeSteps([
              ["Pick Scope", "Choose category and topic deck."],
              ["Study & Present", "Flip through cards or launch full-screen."],
              ["Print to PDF", "Switch to Print Grid for handouts."],
            ])}
          </section>
          ${!st.open ? `<div class="quick-row prog-fade"><button type="button" class="btn tonal big m0 quick-btn" data-act="mnsetupopen"><span class="qb-main">${ico("sliders", "sm")} Customize</span><span class="qb-sub">Pick category &amp; deck</span></button><button type="button" class="btn primary big m0 quick-btn" data-act="mnopen" data-v="${st.cat === "*" ? "*" : "cat|" + st.cat}"${total ? "" : " disabled"}><span class="qb-main">Quick Start ${ico("arrowRight", "sm")}</span><span class="qb-sub">${esc(catLbl)} · ${total} cards</span></button></div>` : ""}
          ${wiz}`;
      };
      A.mnsetupopen = () => { S.mnSetup.open = true; S.mnSetup.pg = 1; view(); };
      A.mnpg = (el) => { S.mnSetup.pg = Number(el.dataset.v) || 1; view(); };
      window.TARA_MN_OPTS = () => [["*", "All categories"], ...Bank.cats().filter((c) => c.id !== "EngMajor" || canEngMajor()).flatMap((c) => [["cat|" + c.id, Bank.catName(c.id)], ...[...new Set(mnTopics(c.id).map((x) => x.group))].map((g) => [c.id + "|" + g, "— " + g])])];
      const dropDeck = () => { $("#mnDeckFrame")?.remove(); document.body.style.overflow = ""; };
      window.TARA_MN_OPEN = (v) => { dropDeck(); A.mnopen({ dataset: { v } }); };
      window.TARA_MN_CLOSE = () => { dropDeck(); go("mnemonics"); };
      A.mncat = (el) => { S.mnSetup.cat = el.dataset.v || "*"; view(); };
      A.mnopen = async (el) => {
        const v = el.dataset.v || "*";
        let keys, title;
        if (v === "scope") {
          const st = getScopeState("mn");
          let list = mnTopics("*");
          if (st.cats.length) list = list.filter((x) => st.cats.includes(x.cat));
          if (st.groups.length) list = list.filter((x) => st.groups.includes(x.group || x.label));
          keys = list.map((x) => x.key);
          title = st.groups.length === 1 ? st.groups[0] : st.cats.length === 1 ? Bank.catName(st.cats[0]) : "Selected decks";
        } else {
          keys = v === "*"
            ? mnTopics("*").map((x) => x.key)
            : v.startsWith("cat|")
              ? mnTopics(v.slice(4)).map((x) => x.key)
              : mnTopics("*").filter((x) => x.cat + "|" + x.group === v).map((x) => x.key);
          title = v === "*" ? "All decks" : v.startsWith("cat|") ? Bank.catName(v.slice(4)) : v.split("|")[1];
        }
        if (!keys.length) return toast("No mnemonic cards found in this scope.");
        const pools = await gather(keys); if (!pools) return;
        S.mn = { title, items: pools.flat().filter((q) => q.mnemonic), i: 0, all: false, find: "" };
        openStudio();
      };
      window.TARA_CLOSE_MN = () => { $("#mnDeckFrame")?.remove(); document.body.style.overflow = ""; };
      window.addEventListener("hashchange", () => window.TARA_CLOSE_MN());
      function openStudio() {
        if (!S.mn.items.length) return toast("No mnemonic cards found in this scope.");
        window.TARA_CLOSE_MN();
        window.TARA_MN_DECK = { title: S.mn.title, cards: S.mn.items.map(({ mnemonic: m }) => ({ sub: m.sub || "", chapter: m.chapter || "", title: m.title || "", mnemonic: m.text || "", expansion: m.expansion || "", description: m.description || "", cue: m.cue || "" })) };
        const f = document.createElement("iframe");
        f.id = "mnDeckFrame"; f.title = "Mnemonic cards"; f.allow = "fullscreen; clipboard-write"; f.src = "tools/mnemonic-maker.html";
        document.body.appendChild(f); document.body.style.overflow = "hidden";
      }
      const mnText = (m) => [m.title, m.text, m.expansion, m.description].filter(Boolean).join(". ");
      const mnCard = (q) => { const m = q.mnemonic; return `<article class="card mn-card" data-find="${esc(mnText(m).toLowerCase())}"><p class="muted">${esc(m.title)}</p><h2>${esc(m.text)}</h2><ul>${(m.expansion || "").split(";").filter((x) => x.trim()).map((x) => `<li>${esc(x.trim())}</li>`).join("")}</ul><p>${esc(m.description)}</p></article>`; };
      VIEWS.mnemrun = () => {
        const r = S.mn; if (!r || !r.items.length) { go("mnemonics"); return ""; }
        const pctBar = r.all ? 100 : Math.round(((r.i + 1) / r.items.length) * 100);
        const nav = r.all ? "" : `<div class="row center mn-noprint"><button type="button" class="btn" data-act="mnstep" data-v="-1">← Back</button><b aria-live="polite">${r.i + 1} of ${r.items.length}</b><button type="button" class="btn primary" data-act="mnstep" data-v="1">Next →</button></div>`;
        return `<div class="row-h mn-noprint"><a class="btn sm" href="#/mnemonics">× Quit</a><span class="chip sm lv">${esc(r.title)}</span><b>${r.all ? r.items.length + " cards" : r.i + 1 + " / " + r.items.length}</b></div>
          <div class="progressbar mn-noprint"><i style="width:${pctBar}%"></i></div>
          <div class="mnem-toolbar mn-noprint"><button type="button" class="btn sm" data-act="mnall">${r.all ? "Single card" : `Cards (${r.items.length})`}</button><button type="button" class="btn sm primary" data-act="mnfull">Present</button><button type="button" class="btn sm" data-act="mnspeak">Read aloud</button>${r.all ? `<button type="button" class="btn sm" data-act="mnprint">Print PDF</button>` : ""}</div>
          ${r.all ? `<input type="search" class="subtopic-search mn-noprint" data-mnfind placeholder="Search cards…" aria-label="Search cards">` : ""}
          <div id="mnStage" class="${r.all ? "mn-grid" : "mn-single"}">${(r.all ? r.items : [r.items[r.i]]).map(mnCard).join("")}</div>${nav}`;
      };
      A.mnstep = (el) => { const r = S.mn; if (!r || !r.items.length) return; r.i = (r.i + Number(el.dataset.v) + r.items.length) % r.items.length; view(); };
      A.mnall = () => { if (!S.mn || !S.mn.items.length) return; S.mn.all = !S.mn.all; view(); };
      A.mnspeak = () => TTS.toggle($$("#mnStage .mn-card").filter((c) => !c.hidden).map((c) => c.innerText).join(". "));
      A.mnfull = () => { const el = $("#app"); if (el.requestFullscreen) el.requestFullscreen().catch(() => toast("Full screen is not available.")); else toast("Full screen is not available on this device."); };
      A.mnprint = () => window.print();
      document.addEventListener("input", (e) => {
        if (e.target.matches?.("[data-mnfind]")) {
          const q = e.target.value.trim().toLowerCase();
          $$("#mnStage .mn-card").forEach((c) => { c.hidden = !c.dataset.find.includes(q); });
        }
      });
      boot();
;
