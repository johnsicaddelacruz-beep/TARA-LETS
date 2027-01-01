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
          <section class="card"><h3>${t("by_topic_r")}</h3><div class="scroll-box">${topicBars}</div></section>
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
      A.cback = () => { if (S.cards.i > 0) { S.cards.i--; S.cards.flip = false; view(); } };
      A.cskip = () => { S.cards.i++; S.cards.flip = false; view(); };
      A.cflag = () => { const id = S.cards.qs[S.cards.i].id; if (S.cards.flags[id]) delete S.cards.flags[id]; else S.cards.flags[id] = 1; rerender(); };
      A.cshuf = () => { const o = shufOrder(S.cards.i, S.cards.qs.length); S.cards.qs = reorder(S.cards.qs, o); S.cards.flip = false; rerender(); };
      A.cmark = (el) => {
        const C = S.cards, q = C.qs[C.i], g = el.dataset.v;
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
            try { await navigator.share({ files: [file], title: "My TARA-LETS! Study Streak", text: `Day ${sk.cur} streak on TARA-LETS! Review free at https://tara-lets.online/#/join-now` }); return; } catch (_) {}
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
