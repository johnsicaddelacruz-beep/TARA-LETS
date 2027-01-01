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
            ${jCard(`${t("daily_goal")} &amp; Countdown`, `Target: ${examInfo.label}`, goalBadge, `<div class="lx-simple"><div class="row-h"><span class="muted" style="font-size:13px">Daily target</span><select data-chg="goal">${[5, 10, 20, 30, 50].map((n) => `<option value="${n}"${sel(goal, n)}>${n} items/day</option>`).join("")}</select></div>${bar(t("daily_goal"), Math.min(100, pct(Math.min(todayN, goal), goal)), `${Math.min(todayN, goal)}/${goal}`)}<div class="lx-count-row"><div class="lx-count-num"><b>${dLeft < 0 ? "0" : dLeft}</b><span>${dLeft < 0 ? "Exam date passed" : dLeft === 0 ? "Exam day!" : `day${dLeft === 1 ? "" : "s"} until LET (${esc(examInfo.label)})`}</span></div></div>${examPicker()}</div>`)}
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
            try { speechSynthesis.cancel(); } catch (_) {}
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
          const d = JSON.parse(await file.text());
          if (!d || !Array.isArray(d.tot)) throw 0;
          if (!confirm("Replace progress with backup?")) return;
          Store.d = Object.assign(Store.blank(), d); Store.save(true); view(); toast("Backup imported.");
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
            await Bank.load(k).catch(() => {});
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
            const r = await fetch("data/" + tp.file.split("/").map(encodeURIComponent).join("/") + (tp.h ? `?v=${tp.h}` : ""));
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
        } catch (_) {}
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
        } catch (_) {}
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
