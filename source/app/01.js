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
            try { window.posthog?.init(cfg.key, { api_host: cfg.host || "https://us.i.posthog.com", capture_pageview: false, persistence: "localStorage" }); } catch (_) {}
          };
          document.head.appendChild(s);
        },
        track(ev, props = {}) {
          if (!CONFIG.posthog?.key || localStorage.getItem("let_optout_analytics") === "true") return;
          try { window.posthog?.capture(ev, props); } catch (_) {}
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
      const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
      const lsDel = (k) => { try { localStorage.removeItem(k); } catch (_) {} };
      const dloadText = (name, text, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
      const announce = (msg) => { const el = $("#srLive"); if (el) { el.textContent = ""; setTimeout(() => { el.textContent = msg; }, 20); } };
      const highlight = (text, needle) => {
        const safe = esc(text);
        if (!needle) return safe;
        const re = new RegExp("(" + needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
        return safe.replace(re, "<mark>$1</mark>");
      };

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
              req.onsuccess = () => { this.db = req.result; res(this.db); };
              req.onerror = () => res(null);
            } catch (_) { res(null); }
          });
        },
        async get(key) {
          const db = await this.open(); if (!db) return null;
          return new Promise((res) => { const req = db.transaction("topics", "readonly").objectStore("topics").get(key); req.onsuccess = () => res(req.result || null); req.onerror = () => res(null); });
        },
        async getMany(keys) {
          const db = await this.open(); if (!db || !keys.length) return {};
          return new Promise((res) => {
            const out = {}, tx = db.transaction("topics", "readonly"), st = tx.objectStore("topics");
            keys.forEach((k) => { const r = st.get(k); r.onsuccess = () => { if (r.result) out[k] = r.result; }; });
            tx.oncomplete = () => res(out);
            tx.onerror = () => res(out);
          });
        },
        async set(key, val) {
          const db = await this.open(); if (!db) return;
          return new Promise((res) => { const tx = db.transaction("topics", "readwrite"); tx.objectStore("topics").put(val, key); tx.oncomplete = () => res(); tx.onerror = () => res(); });
        },
        async keys() {
          const db = await this.open(); if (!db) return [];
          return new Promise((res) => { const req = db.transaction("topics", "readonly").objectStore("topics").getAllKeys(); req.onsuccess = () => res(req.result || []); req.onerror = () => res([]); });
        },
        async clear() {
          const db = await this.open(); if (!db) return;
          return new Promise((res) => { const tx = db.transaction("topics", "readwrite"); tx.objectStore("topics").clear(); tx.oncomplete = () => res(); tx.onerror = () => res(); });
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
