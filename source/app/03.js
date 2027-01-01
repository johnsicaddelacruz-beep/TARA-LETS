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
                    <button type="button" class="active" data-slide="0" aria-label="Slide 1"></button>
                    <button type="button" data-slide="1" aria-label="Slide 2"></button>
                    <button type="button" data-slide="2" aria-label="Slide 3"></button>
                  </div>
                </div>
              </section>              <div class="home-qotd-col">
                <div class="home-utility-row">
                  ${qotdHtml}
                </div>
              </div>
            </div>
            <details class="card faq-wrap"><summary class="faq-title"><h3 class="m0">Frequently Asked Questions</h3></summary>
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
