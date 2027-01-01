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
          if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], title: "TARA-LETS! Score Card" }).catch(() => {});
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
          const snap = await fb.F.getDoc(fb.F.doc(fb.db, "challenges", code));
          if (!snap.exists()) {
            CHAL.room = null; toast(`Study group ${code} not found.`);
          } else {
            const data = snap.data();
            CHAL.room = { code, ...data };
            saveMyGroup(code, data.groupName || `Group ${code}`, data.cat);
          }
        } catch (_) { toast("Could not load group. Check your connection."); }
        finally { CHAL.busy = false; if (curRoute() === "chat" || curRoute() === "challenge") rerender(); }
      }
      async function submitChallengeScore(code, c, n, ms) {
        try {
          const fb = Cloud.fb || (await Cloud.init());
          if (!fb || !code) return;
          const pid = chalPlayerId();
          const ref = fb.F.doc(fb.db, "challenges", code);
          const snap = await fb.F.getDoc(ref);
          if (!snap.exists()) return;
          const room = snap.data(), players = Object.assign({}, room.players || {});
          const maxP = Math.max(2, Math.min(10, Number(room.maxPlayers) || 5));
          if (!players[pid] && Object.keys(players).length >= maxP) return toast(`Group is full (${maxP}/${maxP} members).`);
          const prev = players[pid] || {};
          const today = dayKey();
          const daysDone = prev.day === today ? (prev.days || 1) : ((prev.days || 0) + 1);
          players[pid] = { name: chalPlayerName(), photo: (Cloud.user?.photo || "").slice(0, 300), c, n, ms, day: today, days: daysDone, at: Date.now() };
          await fb.F.setDoc(ref, { players }, { merge: true });
          CHAL.room = { code, ...room, players };
        } catch (_) {}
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
        const fb = Cloud.fb || (await Cloud.init());
        if (!fb) return toast("Creating a study group needs internet connection.");
        if (!Cloud.uid) return toast("Please sign in with Google first to create a study group.");
        try {
          const room = { groupName, cat, n, seed, topicKeys, maxPlayers, host: nm, hostUid: Cloud.uid, at: Date.now(), players: {} };
          await fb.F.setDoc(fb.F.doc(fb.db, "challenges", code), room);
          CHAL.code = code; CHAL.room = { code, ...room };
          saveMyGroup(code, groupName, cat);
          CHAT.tab = "groups";
          location.hash = `#/communities?room=${code}`;
          toast(`Study group "${groupName}" (${code}) created!`);
          rerender();
        } catch (e) { toast("Could not create group: " + (e.code || e.message)); }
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
          const worker = async () => { while (queue.length) await Bank.load(queue.shift()).catch(() => {}); };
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
          dots.forEach((b, i) => b.classList.toggle("active", i === idx));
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
        if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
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
        const st = S.tfSetup;
        let list = tfTopics(st.cat);
        if (st.group && st.group !== "*") list = list.filter((x) => x.group === st.group);
        if (st.sub && st.sub !== "*") list = list.filter((x) => x.key === st.sub);
        if (!list.length) return toast("No True or False statements in this selection yet.");
        const pools = await gather(list.map((x) => x.key)); if (!pools) return;
        let items = pools.flat().filter((q) => q.tf && (!st.lv || st.lv === "ALL" || q.lv === st.lv));
        if (!items.length) return toast("No statements match that level filter.");
        if (st.shuffle !== false) items = shuffle(items);
        S.tf = { items: items.slice(0, st.n || 20), i: 0, c: 0, ans: null, hinted: false, flags: {}, missed: [], started: Date.now() };
        if (curRoute() === "tfrun") view(); else go("tfrun");
      };
