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
               <div class="wiz-nav prog-fade"><button type="button" class="btn primary big" data-act="mnopen" data-v="${st.cat === "*" ? "*" : "cat|" + st.cat}">Start ${ico("arrowRight", "sm")}</button></div>`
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
        const keys = v === "*"
          ? mnTopics("*").map((x) => x.key)
          : v.startsWith("cat|")
            ? mnTopics(v.slice(4)).map((x) => x.key)
            : mnTopics("*").filter((x) => x.cat + "|" + x.group === v).map((x) => x.key);
        if (!keys.length) return toast("No mnemonic cards found in this scope.");
        const pools = await gather(keys); if (!pools) return;
        const title = v === "*" ? "All decks" : v.startsWith("cat|") ? Bank.catName(v.slice(4)) : v.split("|")[1];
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
      A.mnstep = (el) => { const r = S.mn; r.i = (r.i + Number(el.dataset.v) + r.items.length) % r.items.length; view(); };
      A.mnall = () => { S.mn.all = !S.mn.all; view(); };
      A.mnspeak = () => TTS.toggle($$("#mnStage .mn-card").filter((c) => !c.hidden).map((c) => c.innerText).join(". "));
      A.mnfull = () => { const el = $("#app"); if (el.requestFullscreen) el.requestFullscreen().catch(() => toast("Full screen is not available.")); else toast("Full screen is not available on this device."); };
      A.mnprint = () => window.print();
      document.addEventListener("input", (e) => {
        if (e.target.matches?.("[data-mnfind]")) {
          const q = e.target.value.trim().toLowerCase();
          $$("#mnStage .mn-card").forEach((c) => { c.hidden = !c.dataset.find.includes(q); });
        }
      });
      new MutationObserver(() => requestAnimationFrame(() => document.querySelectorAll(".flipcard .face.back, .pr-face.back").forEach((f) => {
        if (f.dataset.fit === String(f.clientWidth) || !f.clientHeight) return;
        f.dataset.fit = f.clientWidth;
        let lo = 11, hi = 30;
        while (lo < hi) { const m = Math.ceil((lo + hi) / 2); f.style.fontSize = m + "px"; if (f.scrollHeight > f.clientHeight + 1 || f.scrollWidth > f.clientWidth + 1) hi = m - 1; else lo = m; }
        f.style.fontSize = lo + "px";
      }))).observe(document.body, { childList: true, subtree: true });
      boot();
;
