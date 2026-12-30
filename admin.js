/* TARA-LETS! Lazy-Loaded Admin Module (Admin Dashboard, Studio, Presentation, Sci Calc, QOTD Poster, FB Kit) */

"use strict";

window.__TARA_ADMIN_LOADED = true;

      function computeQotdLayout(ctx, qText, opts, cardW) {
        const H_BUDGET = 910;
        const qInnerW = cardW - 84;
        const optTextW = cardW - 146;
        let qFont = 66, optFont = 48, qPadV = 50, optPadV = 30, optGap = 26, secGap = 38;
        const measure = () => {
          ctx.font = `800 ${qFont}px Inter, system-ui, sans-serif`;
          const qLines = wrapCanvasLines(ctx, qText, qInnerW);
          const qLineH = Math.round(qFont * 1.26);
          const qBoxH = Math.max(168, qLines.length * qLineH + qPadV * 2);
          ctx.font = `700 ${optFont}px Inter, system-ui, sans-serif`;
          const optLineH = Math.round(optFont * 1.24);
          const optLayouts = opts.map((txt) => {
            const lines = wrapCanvasLines(ctx, txt, optTextW);
            const h = Math.max(Math.round(optFont * 2.2), lines.length * optLineH + optPadV * 2);
            return { lines, h };
          });
          const optSum = optLayouts.reduce((s, o) => s + o.h, 0);
          const totalH = qBoxH + secGap + optSum + Math.max(0, optLayouts.length - 1) * optGap;
          return { qLines, qLineH, qBoxH, optLineH, optLayouts, totalH, qFont, optFont, qPadV, optPadV, optGap, secGap };
        };
        let lay = measure();
        let guard = 0;
        while (lay.totalH > H_BUDGET && guard++ < 80) {
          const optTotal = lay.totalH - lay.qBoxH - secGap;
          if (lay.qBoxH > 360 && qFont > 22) qFont -= 2;
          else if (optTotal > 520 && optFont > 19) optFont -= 2;
          else if (qFont > optFont + 6 && qFont > 20) qFont -= 2;
          else if (optFont > 18) optFont -= 1.5;
          else if (qFont > 17) qFont -= 1.5;
          else if (qFont > 15 || optFont > 15) { qFont = Math.max(15, qFont - 1); optFont = Math.max(15, optFont - 1); }
          if (qPadV > 18) qPadV = Math.max(18, qPadV - 1.5);
          if (optPadV > 11) optPadV = Math.max(11, optPadV - 1);
          if (optGap > 12) optGap = Math.max(12, optGap - 0.8);
          if (secGap > 18) secGap = Math.max(18, secGap - 1);
          lay = measure();
          if (qFont <= 15 && optFont <= 15 && qPadV <= 18 && optPadV <= 11) break;
        }
        // Distribute remaining vertical slack cleanly so short questions never leave a huge empty gap
        const slack = Math.max(0, H_BUDGET - lay.totalH);
        if (slack > 20 && lay.optLayouts.length) {
          const addQ = Math.min(72, Math.round(slack * 0.34));
          const addOptEach = Math.min(28, Math.floor((slack * 0.46) / lay.optLayouts.length));
          const addGap = Math.min(12, Math.floor((slack * 0.2) / Math.max(1, lay.optLayouts.length)));
          lay.qBoxH += addQ;
          lay.secGap += addGap;
          lay.optGap += Math.min(8, addGap);
          lay.optLayouts = lay.optLayouts.map((ol) => ({ ...ol, h: ol.h + addOptEach }));
          const optSum = lay.optLayouts.reduce((s, o) => s + o.h, 0);
          lay.totalH = lay.qBoxH + lay.secGap + optSum + Math.max(0, lay.optLayouts.length - 1) * lay.optGap;
        }
        return lay;
      }
      function buildQotdPosterCanvas(q, theme = XT.posterTheme || "dark", ov = null) {
        const W = 1080, H = 1350, cv = document.createElement("canvas");
        cv.width = W; cv.height = H;
        const ctx = cv.getContext("2d");
        const isLight = theme === "light";
        const meta = qotdMetaParts(q);
        const cat = (ov?.cat ?? meta.cat) || "LET REVIEW";
        const topicLine = (ov?.topicLine ?? ([meta.topic, meta.sub].filter(Boolean).join(" | ") || cat)) || cat;
        const qText = ov?.q ?? (q.q || "");
        const opts = (ov?.o ?? (q.o || [])).slice(0, 4);
        const ctaText = (ov?.cta ?? "DROP YOUR ANSWER IN THE COMMENTS!") || "DROP YOUR ANSWER IN THE COMMENTS!";

        // Background
        const bg = ctx.createLinearGradient(0, 0, W, H);
        if (isLight) { bg.addColorStop(0, "#F4F7FC"); bg.addColorStop(1, "#E8EEF9"); }
        else { bg.addColorStop(0, "#0C1430"); bg.addColorStop(0.55, "#111E47"); bg.addColorStop(1, "#0B132B"); }
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        // Outer border frame
        ctx.strokeStyle = isLight ? "#0F1B3D" : "rgba(250, 204, 21, 0.42)";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(24, 24, W - 48, H - 48, 30); ctx.stroke();

        ctx.textBaseline = "middle";
        const padX = 54, innerW = W - padX * 2;

        // Top Header (SOCMED_FORMATS layout): Right navy bar + overlapping left Gold "QUESTION OF THE DAY" badge
        const hdrY = 58, hdrH = 132, badgeW = 286;
        const barX = padX + badgeW - 22, barW = W - padX - barX;
        ctx.fillStyle = isLight ? "#0F1B3D" : "#1B2E66";
        ctx.strokeStyle = isLight ? "#0F1B3D" : "#3553A6";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(barX, hdrY + 12, barW, hdrH - 24, 22); ctx.fill(); ctx.stroke();

        // Category & auto-sized Topic | Subtopic inside right header bar
        const metaX = barX + 40, metaW = barW - 60;
        ctx.textAlign = "left";
        ctx.fillStyle = "#FACC15";
        ctx.font = "800 20px Inter, system-ui, sans-serif";
        ctx.fillText(cat.toUpperCase(), metaX, hdrY + 42);

        let tFont = 25, tLines = [];
        for (; tFont >= 17; tFont -= 2) {
          ctx.font = `800 ${tFont}px Inter, system-ui, sans-serif`;
          tLines = wrapCanvasLines(ctx, topicLine, metaW);
          if (tLines.length <= 2) break;
        }
        tLines = tLines.slice(0, 2);
        ctx.fillStyle = "#FFFFFF";
        if (tLines.length === 1) {
          ctx.fillText(tLines[0], metaX, hdrY + 84);
        } else {
          ctx.fillText(tLines[0], metaX, hdrY + 72);
          ctx.fillText(tLines[1], metaX, hdrY + 98);
        }

        // Overlapping Gold Badge ("QUESTION / OF THE DAY")
        ctx.fillStyle = "#FACC15";
        ctx.beginPath(); ctx.roundRect(padX, hdrY, badgeW, hdrH, 24); ctx.fill();
        if (isLight) { ctx.strokeStyle = "#0F1B3D"; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.fillStyle = "#0F1B3D";
        ctx.textAlign = "center";
        ctx.font = "900 38px Inter, system-ui, sans-serif";
        ctx.fillText("QUESTION", padX + badgeW / 2, hdrY + 47);
        ctx.font = "900 26px Inter, system-ui, sans-serif";
        ctx.fillText("OF THE DAY", padX + badgeW / 2, hdrY + 89);

        // Dynamic Auto-Fit & Auto-Resize Question Box + Options A-D
        const lay = computeQotdLayout(ctx, qText, opts, innerW);
        const contentTop = 224, contentBottom = 1138, contentH = contentBottom - contentTop;
        const slack = Math.max(0, contentH - lay.totalH);
        let curY = contentTop + Math.min(34, Math.floor(slack * 0.35));

        // Question Card (lifted white card)
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = isLight ? "#CBD5E1" : "rgba(255,255,255,0.22)";
        ctx.lineWidth = isLight ? 2.5 : 2;
        ctx.beginPath(); ctx.roundRect(padX, curY, innerW, lay.qBoxH, 26); ctx.fill(); ctx.stroke();

        // Subtle gold left accent stripe inside question box
        ctx.fillStyle = "#FACC15";
        ctx.beginPath(); ctx.roundRect(padX + 16, curY + 22, 8, lay.qBoxH - 44, 4); ctx.fill();

        ctx.fillStyle = "#0F1B3D";
        ctx.font = `800 ${lay.qFont}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "left";
        const qTextBlockH = lay.qLines.length * lay.qLineH;
        let qy = curY + (lay.qBoxH - qTextBlockH) / 2 + lay.qLineH / 2;
        for (const ln of lay.qLines) { ctx.fillText(ln, padX + 46, qy); qy += lay.qLineH; }

        // Options A-D (auto-sized height per option so multi-line options never clip)
        curY += lay.qBoxH + lay.secGap;
        const letters = ["A", "B", "C", "D"];
        opts.forEach((_, idx) => {
          const ol = lay.optLayouts[idx];
          const boxH = ol.h;
          ctx.fillStyle = isLight ? "#FFFFFF" : "#1A2B5E";
          ctx.strokeStyle = isLight ? "#CBD5E1" : "#3553A6";
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.roundRect(padX, curY, innerW, boxH, 20); ctx.fill(); ctx.stroke();

          // Option letter pill
          const pillS = Math.min(54, Math.max(38, Math.round(lay.optFont * 1.45)));
          const pillX = padX + 22, pillY = curY + (boxH - pillS) / 2;
          ctx.fillStyle = isLight ? "#0F1B3D" : "#FACC15";
          ctx.beginPath(); ctx.roundRect(pillX, pillY, pillS, pillS, 12); ctx.fill();
          ctx.fillStyle = isLight ? "#FACC15" : "#0F1B3D";
          ctx.font = `900 ${Math.round(pillS * 0.56)}px Inter, system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText(letters[idx], pillX + pillS / 2, pillY + pillS / 2 + 1);

          // Option text (vertically centered across 1..N wrapped lines)
          ctx.fillStyle = isLight ? "#0F1B3D" : "#F8FAFC";
          ctx.font = `700 ${lay.optFont}px Inter, system-ui, sans-serif`;
          ctx.textAlign = "left";
          const oBlockH = ol.lines.length * lay.optLineH;
          let oy = curY + (boxH - oBlockH) / 2 + lay.optLineH / 2;
          for (const ln of ol.lines) { ctx.fillText(ln, pillX + pillS + 22, oy); oy += lay.optLineH; }
          curY += boxH + lay.optGap;
        });

        // Comment CTA line
        ctx.textAlign = "center";
        ctx.fillStyle = isLight ? "#0F1B3D" : "#FACC15";
        ctx.font = "900 30px Inter, system-ui, sans-serif";
        ctx.fillText(ctaText, W / 2, 1185);

        // Footer Divider
        ctx.strokeStyle = isLight ? "rgba(15,27,61,0.16)" : "rgba(255,255,255,0.16)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(padX, 1226); ctx.lineTo(W - padX, 1226); ctx.stroke();

        // Bottom Branding Bar
        const bPillW = 248, bPillH = 56, bPillY = 1248;
        ctx.fillStyle = isLight ? "#0F1B3D" : "#FACC15";
        ctx.beginPath(); ctx.roundRect(padX, bPillY, bPillW, bPillH, 28); ctx.fill();
        ctx.fillStyle = isLight ? "#FACC15" : "#0F1B3D";
        ctx.font = "900 28px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("TARA-LETS!", padX + bPillW / 2, bPillY + bPillH / 2 + 1);

        ctx.fillStyle = isLight ? "#334155" : "#CBD5E1";
        ctx.font = "700 24px Inter, system-ui, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText("By Sir JC  •  LET Board Exam Reviewer", W - padX, bPillY + bPillH / 2 + 1);
        return cv;
      }
      function buildQotdCaption(q) {
        const { cat, topic, sub } = qotdMetaParts(q);
        const headerMeta = [topic, cat, sub].filter(Boolean).join(" · ");
        return [
          `Tara, Daily Drills! ${headerMeta}`,
          "",
          `Question of the Day:\n${q.q}`,
          "Options:",
          ...(q.o || []).map((o, i) => `${"ABCD"[i]}. ${o}`),
          "",
          "-",
          "",
          "Try Tara-LETs! by Sir JC now! ",
          "✅ Free GenEd & ProfEd practice tests, drills, flashcards, at mock exam",
          "✅ Rationalization pagkatapos ng bawat sagot",
          "✅ ₱50 one-time access lang para sa English Majorship",
          "Huwag nang hintaying ma-pressure bago mag-drill — subukan mo na ngayon!",
          "👉 Try Tara-LETs! now using the link in the comments!",
          "#March2027LET #FutureLPT #LEPTReview #TaraLETs #SirJC",
        ].join("\n");
      }
      const QOTD_ED = { cat: "*", topic: "*", sub: "*", q: null, draft: null, unposted: 0, totalLots: 0, synced: false };
      async function syncQotdPostedCloud(pushList = null) {
        if (!Cloud.admin || !Cloud.fb) return;
        const { F, db } = Cloud.fb;
        const ref = F.doc(db, "config", "qotdPosted");
        try {
          if (Array.isArray(pushList)) {
            await F.setDoc(ref, { ids: pushList.slice(-2000), updatedAt: Date.now() }, { merge: true });
          } else if (!QOTD_ED.synced) {
            QOTD_ED.synced = true;
            const snap = await F.getDoc(ref);
            if (snap.exists() && Array.isArray(snap.data().ids)) {
              const merged = [...new Set([...qotdUsedGet(), ...snap.data().ids])];
              lsSet("let_qotd_used", merged);
            }
          }
        } catch (_) {}
      }
      function qotdTogglePosted(id) {
        if (!id) return false;
        const list = qotdUsedGet();
        const idx = list.indexOf(id);
        let posted = false;
        if (idx >= 0) list.splice(idx, 1);
        else { list.push(id); posted = true; }
        lsSet("let_qotd_used", list);
        syncQotdPostedCloud(list);
        return posted;
      }
      function qotdMakeDraft(q) {
        const m = qotdMetaParts(q);
        const topicLine = [m.topic, m.sub].filter(Boolean).join(" | ") || m.cat;
        const o = (q.o || ["", "", "", ""]).slice(0, 4);
        while (o.length < 4) o.push("");
        return { cat: m.cat, topicLine, q: q.q || "", o, cta: "DROP YOUR ANSWER IN THE COMMENTS!", caption: buildQotdCaption(q) };
      }
      function qotdRebuildCaptionFromDraft() {
        const d = QOTD_ED.draft; if (!d) return "";
        const headerMeta = [d.cat, d.topicLine].filter(Boolean).join(" · ");
        return [
          `Tara, Daily Drills! ${headerMeta}`,
          "",
          `Question of the Day:\n${d.q}`,
          "Options:",
          ...(d.o || []).map((o, i) => `${"ABCD"[i]}. ${o}`),
          "",
          "-",
          "",
          "Try Tara-LETs! by Sir JC now! ",
          "✅ Free GenEd & ProfEd practice tests, drills, flashcards, at mock exam",
          "✅ Rationalization pagkatapos ng bawat sagot",
          "✅ ₱50 one-time access lang para sa English Majorship",
          "Huwag nang hintaying ma-pressure bago mag-drill — subukan mo na ngayon!",
          "👉 Try Tara-LETs! now using the link in the comments!",
          "#March2027LET #FutureLPT #LEPTReview #TaraLETs #SirJC",
        ].join("\n");
      }
      function qotdMatchingTopics() {
        return Bank.topics.filter((tp) => {
          if (QOTD_ED.cat !== "*" && tp.cat !== QOTD_ED.cat) return false;
          const grp = tp.group || tp.label;
          if (QOTD_ED.topic !== "*" && grp !== QOTD_ED.topic) return false;
          if (QOTD_ED.sub !== "*" && tp.key !== QOTD_ED.sub) return false;
          return true;
        });
      }
      async function pickFilteredLotsQotd(forceNext = false) {
        await syncQotdPostedCloud();
        if (!forceNext && QOTD_ED.q && QOTD_ED.draft) return QOTD_ED.q;
        const used = new Set(qotdUsedGet());
        const tps = qotdMatchingTopics();
        if (!tps.length) return null;
        const toLoad = QOTD_ED.sub !== "*" ? tps : shuffle(tps).slice(0, QOTD_ED.topic !== "*" ? Math.min(6, tps.length) : 4);
        const pools = await Promise.all(toLoad.map((tp) => Bank.load(tp.key).catch(() => [])));
        const allLots = pools.flat().filter((q) => /^LOTS$/i.test(String(q.lv || "")));
        const fresh = allLots.filter((q) => !used.has(q.id));
        QOTD_ED.totalLots = allLots.length;
        QOTD_ED.unposted = fresh.length;
        const picked = fresh.length ? fresh[Math.floor(Math.random() * fresh.length)] : (allLots.length ? allLots[Math.floor(Math.random() * allLots.length)] : null);
        if (!picked) return null;
        QOTD_ED.q = picked;
        QOTD_ED.draft = qotdMakeDraft(picked);
        XT.qotd = picked;
        XT.qotdCaption = QOTD_ED.draft.caption;
        return picked;
      }
      window.qotdLiveEdit = debounce(() => {
        if (!QOTD_ED.q || !QOTD_ED.draft) return;
        const d = QOTD_ED.draft;
        d.cat = $("#qeCat")?.value ?? d.cat;
        d.topicLine = $("#qeTopic")?.value ?? d.topicLine;
        d.q = $("#qeQ")?.value ?? d.q;
        d.o = [$("#qeA")?.value ?? d.o[0], $("#qeB")?.value ?? d.o[1], $("#qeC")?.value ?? d.o[2], $("#qeD")?.value ?? d.o[3]];
        d.cta = $("#qeCta")?.value ?? d.cta;
        const cv = buildQotdPosterCanvas(QOTD_ED.q, XT.posterTheme || "dark", d);
        const img = $("#qotdPrevImg");
        if (img) img.src = cv.toDataURL("image/png");
        cv.width = cv.height = 0;
        if ($("#qeAutoCap")?.checked) {
          d.caption = qotdRebuildCaptionFromDraft();
          XT.qotdCaption = d.caption;
          const capEl = $("#qeCap");
          if (capEl) capEl.value = d.caption;
        }
      }, 180);
      window.qotdCapEdit = (el) => {
        if (!QOTD_ED.draft) return;
        QOTD_ED.draft.caption = el.value;
        XT.qotdCaption = el.value;
      };
      A.qotdposter = async (el, _ev, forceNext = false) => {
        if (!Cloud.admin) return toast("Admins only.");
        const q = await pickFilteredLotsQotd(forceNext);
        if (!q) return toast("No LOTS items found in that selection. Try another Category or Topic.");
        const d = QOTD_ED.draft;
        const theme = XT.posterTheme || "dark";
        const cv = buildQotdPosterCanvas(q, theme, d);
        const dataUrl = cv.toDataURL("image/png");
        cv.width = cv.height = 0;
        const usedList = qotdUsedGet(), isPosted = usedList.includes(q.id);
        const catTopics = Bank.topics.filter((tp) => QOTD_ED.cat === "*" || tp.cat === QOTD_ED.cat);
        const topicNames = [...new Set(catTopics.map((tp) => tp.group || tp.label))].sort(azSort);
        const subTopics = catTopics.filter((tp) => QOTD_ED.topic === "*" || (tp.group || tp.label) === QOTD_ED.topic).sort((a, b) => azSort(a.label, b.label));
        modal(
          `<span style="display:block;width:100%;text-align:center">QOTD Social Poster Studio (LOTS Only)</span>`,
          `<div class="qotd-filter-grid">
            <label>Category<select data-chg="qotdcat"><option value="*"${sel(QOTD_ED.cat, "*")}>All Categories</option>${Bank.cats().map((c) => `<option value="${esc(c.id)}"${sel(QOTD_ED.cat, c.id)}>${esc(Bank.catName(c.id))}</option>`).join("")}</select></label>
            <label>Topic<select data-chg="qotdtopic"><option value="*"${sel(QOTD_ED.topic, "*")}>All Topics (${topicNames.length})</option>${topicNames.map((g) => `<option value="${esc(g)}"${sel(QOTD_ED.topic, g)}>${esc(g)}</option>`).join("")}</select></label>
            <label>Subtopic<select data-chg="qotdsub"><option value="*"${sel(QOTD_ED.sub, "*")}>All Subtopics (${subTopics.length})</option>${subTopics.map((tp) => `<option value="${esc(tp.key)}"${sel(QOTD_ED.sub, tp.key)}>${esc(tp.label)} (${tp.n || 0})</option>`).join("")}</select></label>
          </div>
          <div class="row-h" style="margin:6px 0 8px;font-size:12px">
            <span class="chip sm ok">LOTS Only · ${QOTD_ED.unposted}/${QOTD_ED.totalLots} unposted</span>
            <span class="chip sm ${isPosted ? "ok" : ""}">${isPosted ? "✓ Marked Posted" : "Not Posted Yet"} · ${usedList.length} saved</span>
          </div>
          <div class="poster-preview${theme === "light" ? " light" : ""}"><img id="qotdPrevImg" src="${dataUrl}" alt="Tara-Lets QOTD Poster"></div>
          <details class="qotd-edit-box">
            <summary><b>Edit Poster Text</b> <small class="muted">(Live preview)</small></summary>
            <div class="itsm-edit-grid mt8">
              <div class="grid2">
                <label>Category Label<input id="qeCat" type="text" value="${esc(d.cat)}" oninput="qotdLiveEdit()"></label>
                <label>Topic | Subtopic<input id="qeTopic" type="text" value="${esc(d.topicLine)}" oninput="qotdLiveEdit()"></label>
              </div>
              <label>Question<textarea id="qeQ" rows="3" oninput="qotdLiveEdit()">${esc(d.q)}</textarea></label>
              <div class="grid2">
                <label>Option A<input id="qeA" type="text" value="${esc(d.o[0])}" oninput="qotdLiveEdit()"></label>
                <label>Option B<input id="qeB" type="text" value="${esc(d.o[1])}" oninput="qotdLiveEdit()"></label>
                <label>Option C<input id="qeC" type="text" value="${esc(d.o[2])}" oninput="qotdLiveEdit()"></label>
                <label>Option D<input id="qeD" type="text" value="${esc(d.o[3])}" oninput="qotdLiveEdit()"></label>
              </div>
              <label>Bottom CTA Line<input id="qeCta" type="text" value="${esc(d.cta)}" oninput="qotdLiveEdit()"></label>
              <div class="row-h">
                <label class="check m0"><input id="qeAutoCap" type="checkbox" checked><span>Auto-sync caption when editing</span></label>
                <button type="button" class="btn sm" data-act="qotdreseted">Reset Text</button>
              </div>
            </div>
          </details>
          <label class="qotd-cap-lbl"><span>Editable Facebook Caption</span><textarea id="qeCap" rows="7" oninput="qotdCapEdit(this)">${esc(d.caption)}</textarea></label>
          <div class="poster-actions">
            <button type="button" class="btn primary" data-act="dlqotdposter">${ico("download", "sm")} Download PNG</button>
            <button type="button" class="btn" data-act="qotdcopy">${ico("copy", "sm")} Copy Caption</button>
            <button type="button" class="btn ${isPosted ? "ok" : "tonal"}" data-act="qotdmark">${isPosted ? "✓ Posted (Undo)" : "Mark as Posted ✓"}</button>
            <button type="button" class="btn" data-act="qotdnext">Next Fresh LOTS</button>
            <button type="button" class="btn" data-act="qotdtheme">${theme === "light" ? "Dark Theme" : "Light Theme"}</button>
          </div>
          <div class="row mt8" style="justify-content:center;flex-wrap:wrap">
            <button type="button" class="btn sm tonal" data-act="qotdbatch" data-n="5">${ico("download", "sm")} 5-Day Batch</button>
            <button type="button" class="btn sm tonal" data-act="qotdbatch" data-n="7">${ico("download", "sm")} 7-Day Batch</button>
            ${usedList.length ? `<button type="button" class="btn sm bad" data-act="qotdclearused">Reset Posted (${usedList.length})</button>` : ""}
          </div>`
        );
      };
      A.qotdcat = (el) => { QOTD_ED.cat = el.value; QOTD_ED.topic = "*"; QOTD_ED.sub = "*"; A.qotdposter(null, null, true); };
      A.qotdtopic = (el) => { QOTD_ED.topic = el.value; QOTD_ED.sub = "*"; A.qotdposter(null, null, true); };
      A.qotdsub = (el) => { QOTD_ED.sub = el.value; A.qotdposter(null, null, true); };
      A.qotdreseted = () => { if (!QOTD_ED.q) return; QOTD_ED.draft = qotdMakeDraft(QOTD_ED.q); XT.qotdCaption = QOTD_ED.draft.caption; A.qotdposter(null, null, false); };
      A.qotdmark = () => {
        if (!Cloud.admin || !QOTD_ED.q?.id) return;
        const posted = qotdTogglePosted(QOTD_ED.q.id);
        toast(posted ? "Marked as Posted & saved! It won't repeat." : "Unmarked from Posted list.");
        A.qotdposter(null, null, false);
      };
      A.qotdclearused = () => {
        if (!Cloud.admin || !confirm("Reset all saved Posted QOTD history? Previously posted questions may appear again.")) return;
        lsSet("let_qotd_used", []);
        syncQotdPostedCloud([]);
        toast("Posted QOTD history reset.");
        A.qotdposter(null, null, true);
      };
      A.qotdnext = async () => {
        if (!Cloud.admin) return toast("Admins only.");
        await A.qotdposter(null, null, true);
      };
      A.qotdtheme = () => {
        if (!Cloud.admin) return toast("Admins only.");
        XT.posterTheme = XT.posterTheme === "light" ? "dark" : "light";
        A.qotdposter(null, null, false);
      };
      A.dlqotdposter = async () => {
        if (!Cloud.admin) return toast("Admins only.");
        const q = QOTD_ED.q || (await pickFilteredLotsQotd(false)); if (!q) return;
        const theme = XT.posterTheme || "dark";
        const cv = buildQotdPosterCanvas(q, theme, QOTD_ED.draft);
        downloadCanvasPng(cv, `tara-lets-qotd-${theme}-${dayKey()}.png`);
        if (!qotdUsedGet().includes(q.id)) {
          qotdMarkUsed(q.id);
          syncQotdPostedCloud(qotdUsedGet());
        }
        toast("Poster downloaded & saved as Posted!");
        A.qotdposter(null, null, false);
      };
      A.qotdcopy = () => {
        if (!Cloud.admin) return toast("Admins only.");
        const txt = $("#qeCap")?.value || QOTD_ED.draft?.caption || XT.qotdCaption || "";
        if (!txt) return;
        navigator.clipboard?.writeText(txt).then(() => toast("Edited caption copied!"));
      };
      /* #14 Weekly Batch QOTD Export (5 or 7 fresh LOTS posters sequentially, freeing each canvas immediately) */
      A.qotdbatch = async (el) => {
        if (!Cloud.admin) return toast("Admins only.");
        const count = Math.max(1, Math.min(7, Number(el.dataset.n) || 5));
        const theme = XT.posterTheme || "dark";
        toast(`Generating ${count} fresh LOTS posters (${theme})…`);
        const captions = [];
        for (let i = 0; i < count; i++) {
          const q = await pickFilteredLotsQotd(true);
          if (!q) break;
          qotdMarkUsed(q.id);
          const cv = buildQotdPosterCanvas(q, theme);
          await new Promise((res) => {
            cv.toBlob((b) => {
              cv.width = cv.height = 0;
              if (b) {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(b);
                a.download = `tara-lets-qotd-${theme}-day${i + 1}-${dayKey()}.png`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1500);
              }
              setTimeout(res, 260);
            }, "image/png");
          });
          captions.push(`=== DAY ${i + 1} ===\n${buildQotdCaption(q)}`);
        }
        syncQotdPostedCloud(qotdUsedGet());
        if (captions.length) {
          const allTxt = captions.join("\n\n----------------------------------------\n\n");
          dloadText(`tara-lets-qotd-captions-${count}days-${dayKey()}.txt`, allTxt, "text/plain");
          navigator.clipboard?.writeText(allTxt).catch(() => {});
          toast(`Exported ${captions.length} QOTD posters + captions .txt!`);
        }
      };

      function buildFbLogoCanvas() {
        const s = 1200, cv = document.createElement("canvas");
        cv.width = cv.height = s;
        const ctx = cv.getContext("2d");
        const cx = s / 2;

        const bg = ctx.createLinearGradient(0, 0, s, s);
        bg.addColorStop(0, "#0A1128"); bg.addColorStop(0.55, "#0F1B3D"); bg.addColorStop(1, "#121C3A");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, s, s);

        ctx.strokeStyle = "#FACC15"; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.roundRect(44, 44, s - 88, s - 88, 96); ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#FACC15";
        ctx.beginPath(); ctx.roundRect(cx - 370, 340, 740, 190, 44); ctx.fill();
        ctx.fillStyle = "#101B3D"; ctx.font = "900 108px Inter, system-ui, sans-serif";
        ctx.fillText("TARA-LETS!", cx, 437);

        ctx.fillStyle = "#F1F4FF"; ctx.font = "800 66px Inter, system-ui, sans-serif";
        ctx.fillText("By Sir JC", cx, 635);

        ctx.fillStyle = "#A5B1D2"; ctx.font = "700 44px Inter, system-ui, sans-serif";
        ctx.fillText("A LET Board Exam Reviewer", cx, 745);
        return cv;
      }
      function buildFbCoverCanvas() {
        const w = 1640, h = 624, cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const ctx = cv.getContext("2d");
        const cx = w / 2;

        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#0A1128"); bg.addColorStop(0.55, "#0F1B3D"); bg.addColorStop(1, "#17275A");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(250,204,21,0.5)"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(24, 24, w - 48, h - 48, 28); ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#FACC15";
        ctx.beginPath(); ctx.roundRect(cx - 220, 68, 440, 76, 18); ctx.fill();
        ctx.fillStyle = "#101B3D"; ctx.font = "900 46px Inter, system-ui, sans-serif";
        ctx.fillText("TARA LETS!", cx, 108);

        ctx.fillStyle = "#FFFFFF"; ctx.font = "800 58px Inter, system-ui, sans-serif";
        ctx.fillText("From “LPT Cutie!” to", cx, 224);
        ctx.fillStyle = "#FACC15"; ctx.font = "900 62px Inter, system-ui, sans-serif";
        ctx.fillText("Licensed Professional Teacher.", cx, 294);

        ctx.fillStyle = "#A5B1D2"; ctx.font = "600 28px Inter, system-ui, sans-serif";
        ctx.fillText("TOS-based drills, rationalized practice tests, flashcards & 150-item mock exams.", cx, 382);

        ctx.fillStyle = "#1A2750"; ctx.strokeStyle = "#FACC15"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(cx - 560, 448, 1120, 74, 37); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FACC15"; ctx.font = "800 30px Inter, system-ui, sans-serif";
        ctx.fillText("General Education - Professional Education - English Majorship", cx, 486);
        return cv;
      }
      A.fbkit = () => {
        if (!Cloud.admin) return toast("Admins only.");
        const logoUrl = buildFbLogoCanvas().toDataURL("image/png");
        const coverUrl = buildFbCoverCanvas().toDataURL("image/png");
        modal(
          `<span style="display:block;width:100%;text-align:center">Facebook Branding Kit (Admin)</span>`,
          `<div class="fb-kit-grid">
            <div class="fb-kit-card">
              <b>Logo (1200×1200)</b>
              <img class="logo-img" src="${logoUrl}" alt="Tara-Lets Facebook Logo 1200x1200">
              <button type="button" class="btn sm primary" data-act="dlfblogo">${ico("download", "sm")} Download Logo</button>
            </div>
            <div class="fb-kit-card">
              <b>Cover Photo (1640×624)</b>
              <img class="cover-img" src="${coverUrl}" alt="Tara-Lets Facebook Cover">
              <button type="button" class="btn sm primary" data-act="dlfbcover">${ico("download", "sm")} Download Cover</button>
            </div>
          </div>`
        );
      };
      A.dlfblogo = () => { if (!Cloud.admin) return toast("Admins only."); downloadCanvasPng(buildFbLogoCanvas(), `tara-lets-fb-logo-1200x1200-${dayKey()}.png`); };
      A.dlfbcover = () => { if (!Cloud.admin) return toast("Admins only."); downloadCanvasPng(buildFbCoverCanvas(), `tara-lets-fb-cover-1640x624-${dayKey()}.png`); };

      /* SECTION 7: ADMIN DASHBOARD (ElaAdmin Shell + Frappe CRM) */
      const AD = { payments: [], muted: [], blocked: {}, errors: [], logs: [], premium: {}, rows: null, access: {}, crmMeta: {}, requests: [], reports: [], tab: "overview", q: "", sort: "last", page: 0, busy: false, tsvRes: null, crmStage: "all", crmQ: "", crmSel: "", sideOpen: false };
      async function logAdmin(action, target, detail = "") {
        if (!Cloud.admin || !Cloud.fb) return;
        const entry = { by: Cloud.uid, byEmail: Cloud.user?.email || "", action, target: String(target || "").slice(0, 80), detail: String(detail || "").slice(0, 200), at: Date.now() };
        AD.logs = [entry, ...(AD.logs || [])].slice(0, 100);
        try { await Cloud.fb.F.addDoc(Cloud.fb.F.collection(Cloud.fb.db, "adminLogs"), entry); } catch (_) {}
      }
      VIEWS.admin = () => {
        if (!Cloud.admin) return `<div class="card center"><h2>Admin</h2><p class="muted">Admins only.</p></div>`;
        const openReq = AD.requests.filter((r) => !AD.access[r.uid || r.id] && (r.status || "pending") === "pending").length;
        const openRep = AD.reports.filter((r) => r.status !== "resolved").length;
        const stuCnt = AD.rows ? AD.rows.length : 0;
        const errCnt = (AD.errors || []).length;
        const navGroups = [
          ["Core", [
            ["overview", "Overview", "home", ""],
            ["crm", "CRM Pipeline", "target", stuCnt ? String(stuCnt) : ""],
            ["students", "Students", "study", stuCnt ? String(stuCnt) : ""],
            ["access", "Majorship Access", "lock", openReq ? String(openReq) : ""],
          ]],
          ["Operations", [
            ["reports", "Reports", "flag", openRep ? String(openRep) : ""],
            ["errors", "Errors", "alert", errCnt ? String(errCnt) : ""],
            ["logs", "Audit Log", "clock", ""],
            ["revenue", "Revenue", "trophy", ""],
            ["inactive", "Inactive", "hourglass", ""],
            ["muted", "Muted", "mute", ""],
          ]],
          ["Studio & Config", [
            ["ppt", "Studio & Builders", "sparkles", ""],
            ["validator", "TSV Validator", "check", ""],
            ["settings", "Settings", "gear", ""],
          ]],
        ];
        const curLbl = navGroups.flatMap((g) => g[1]).find(([k]) => k === AD.tab)?.[1] || "Overview";
        const sideNav = navGroups.map(([grp, items]) => `<div class="ela-grp"><div class="ela-grp-t">${grp}</div>${items.map(([k, l, ic, bdg]) => `<button type="button" class="ela-nav-item${AD.tab === k ? " on" : ""}" data-act="adtab" data-v="${k}">${ico(ic, "sm")}<span>${l}</span>${bdg ? `<b class="ela-bdg${(k === "access" && openReq) || (k === "errors" && errCnt) ? " bad" : ""}">${bdg}</b>` : ""}</button>`).join("")}</div>`).join("");
        if (!AD.rows && !AD.busy && !AD.tried && Cloud.fb) { AD.tried = true; setTimeout(() => A.adload(), 0); }
        const body = AD.tab === "crm" ? adCrm() : AD.tab === "ppt" ? adPpt() : AD.tab === "revenue" ? adRevenue() : AD.tab === "inactive" ? adInactive() : AD.tab === "muted" ? adMuted() : AD.tab === "students" ? adStudents() : AD.tab === "access" ? adAccess() : AD.tab === "reports" ? adReports() : AD.tab === "errors" ? adErrors() : AD.tab === "logs" ? adLogs() : AD.tab === "validator" ? adValidator() : AD.tab === "settings" ? adSettings() : adOverview();
        const syncedLbl = AD.lastSync ? `Synced ${new Date(AD.lastSync).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Not synced yet";
        return `<div class="ela-shell${AD.sideOpen ? " side-open" : ""}">
          <aside class="ela-side" aria-label="Admin navigation">
            <div class="ela-brand"><b>TARA-LETS!</b><span>Founder Console</span><button type="button" class="icbtn ela-close" data-act="adside" aria-label="Close sidebar">${ico("x", "sm")}</button></div>
            <nav class="ela-nav">${sideNav}</nav>
          </aside>
          <div class="ela-main">
            <header class="ela-top">
              <div class="ela-top-l">
                <button type="button" class="btn sm ela-menu-btn" data-act="adside" aria-label="Toggle admin menu">${ico("sliders", "sm")} Menu</button>
                <div><h1 class="ela-title">${esc(curLbl)}</h1><small class="muted">${syncedLbl}</small></div>
              </div>
              <div class="row m0">
                ${openReq ? `<button type="button" class="btn sm bad" data-act="adtab" data-v="access">${openReq} Pending</button>` : ""}
                <button type="button" class="btn sm primary" data-act="adload" data-force="1"${AD.busy ? " disabled" : ""}>${ico("refresh", "sm")} ${AD.busy ? "Syncing…" : "Refresh"}</button>
              </div>
            </header>
            <div class="ela-body">${body}</div>
          </div>
        </div>`;
      };
      const adPpt = () => `<div class="ad-studio-grid">
        <section class="card ad-ppt"><h3>PPT &amp; Video Drills</h3><p class="muted">Build clean drill slides and timed videos directly from the TARA-LETS question bank. Export as PPTX, PDF, PNG ZIP, or video.</p><button class="btn primary" data-act="pptopen" data-tool="ppt">Open PPT Drills</button></section>
        <section class="card ad-ppt"><h3>Live Class Presentation</h3><p class="muted">Run interactive full-screen questions, True or False, Mnemonics, and flashcards with answer reveal, cross-out, and timers.</p><button class="btn primary" data-act="present">Setup Presentation</button></section>
        <section class="card ad-ppt"><h3>Mnemonics Builder</h3><p class="muted">Admin-only studio: paste 7-col or 27-col TSVs, configure brand &amp; print options, or launch the full Mnemonic Maker.</p><div class="row m0"><button class="btn primary sm" data-act="mntsv">+ Paste TSV</button><button class="btn sm" data-act="mnopts">Brand &amp; Print Options</button><a class="btn sm" href="tools/mnemonic-maker.html" target="_blank" rel="noopener">Open Mnemonic Maker ↗</a></div></section>
        <section class="card ad-ppt"><h3>Question of the Day</h3><p class="muted">Generate today’s LOTS QOTD poster PNG with an editable Facebook caption and anti-repeat tracker.</p><button class="btn primary" data-act="qotdposter">${ico("share", "sm")} Open QOTD Maker</button></section>
        <section class="card ad-ppt"><h3>FB Logo &amp; Cover Photo</h3><p class="muted">Create and download the official TARA-LETS! Facebook profile logo and 1640×624 cover photo.</p><button class="btn primary" data-act="fbkit">${ico("download", "sm")} Open Logo &amp; Cover Maker</button></section>
      </div>`;
      window.TARA_ADMIN = () => !!Cloud.admin;
      /* Question database bridge for Studio (admins only) */
      window.TARA_BANK = {
        cats: () => Bank.cats().map((c) => ({ id: c.id, name: Bank.catName(c.id) })),
        groups: (cat) => [...new Set(Bank.byCat(cat).map((x) => x.group || x.label))].sort(azSort),
        topics: (cat) => Bank.byCat(cat).map((x) => ({ key: x.key, label: x.label, group: x.group || x.label, n: x.n || 0 })).sort((a, b) => azSort(a.label, b.label)),
        async tsv({ mode, cat, grp, grps, key, keys, lv, n }) {
          if (!Cloud.admin) throw new Error("Admins only.");
          const pick = (list) => shuffle(list.map((x) => x.key)).slice(0, Math.max(CFG.randomTopics, Math.ceil(n / 5)));
          const level = mode === "cards" ? "LOTS" : lv;
          const fetchQs = async (ks) => { await Bank.loadMany(ks); return shuffle(ks.flatMap((k) => Bank.cache[k] || []).filter((q) => level === "ALL" || q.lv === level)); };
          const selKeys = Array.isArray(keys) && keys.length ? keys : key ? [key] : [];
          const selGrps = Array.isArray(grps) && grps.length ? grps : grp ? [grp] : [];
          let qs;
          if (mode === "mock" && cat === "*" && !selGrps.length && !selKeys.length) {
            const mix = Object.entries(TRACKS.secondary).filter(([c]) => Bank.byCat(c).length), sum = mix.reduce((s, m) => s + m[1], 0);
            qs = shuffle((await Promise.all(mix.map(async ([c, w]) => (await fetchQs(pick(Bank.byCat(c)))).slice(0, Math.round(n * w / sum))))).flat());
          } else if (selKeys.length) {
            qs = await fetchQs(selKeys);
          } else if (selGrps.length) {
            const grpFiles = Bank.byCat(cat).filter((x) => selGrps.includes(x.group || x.label));
            qs = await fetchQs(grpFiles.map((x) => x.key));
          } else {
            qs = await fetchQs(pick(Bank.byCat(cat)));
          }
          const clean = (v) => String(v ?? "").replace(/[\t\r\n]+/g, " ");
          const L = ["A", "B", "C", "D"];
          const head = ["Item No.", "Cognitive Level", "Question", "Keyword", ...L.map((l) => "Option " + l), "Correct Answer", ...L.map((l) => "Rationale: Option " + l)];
          const rows = qs.slice(0, n).map((q, i) => [i + 1, q.lv, q.q, q.kw, ...q.o, L[q.a], ...L.map((_, k) => (k === q.a ? q.r?.[k] : ""))].map(clean).join("\t"));
          return { count: rows.length, text: [head.join("\t"), ...rows].join("\n") };
        }
      };
      window.TARA_TOGGLE_THEME = () => A.theme();
      window.TARA_CLOSE_PPT = () => { const f = $("#pptFrame"); if (f) f.hidden = true; document.body.style.overflow = ""; };
      A.pptopen = (el) => {
        if (!Cloud.admin) return toast("Admins only.");
        window.TARA_TOOL = el.dataset.tool;
        let f = $("#pptFrame");
        if (!f) {
          f = document.createElement("iframe"); f.id = "pptFrame"; f.title = "PPT Drills Maker";
          f.allow = "fullscreen; clipboard-write"; f.src = "tools/ppt-maker.html";
          document.body.appendChild(f);
        } else { f.hidden = false; f.contentWindow.dispatchEvent(new Event("tara-open")); }
        document.body.style.overflow = "hidden";
      };
      window.addEventListener("hashchange", () => { window.TARA_CLOSE_PPT(); closePresent(); });
      /* Presentation screen (admins only) */
      const PR = {
        mode: "practice", cat: "*", grps: [], keys: [], q: {}, n: 20, lv: "ALL", sec: 30, scale: 1,
        shuffleOpts: true, survival: true, lives: 5, streak: 0, crossMode: false, hideDone: true, showPad: false, showCalc: false,
        pen: "hl", brush: null, marks: {},
        calc: { expr: "", ans: 0, deg: true, hist: [], dock: true, min: false, max: false, dockW: 348, x: null, y: null, w: 364, h: null },
        pad: "", items: [], i: 0, show: false, pick: null, x: {}, ans: {}, flag: {}, left: 0, timer: 0, paused: false, usedKeys: [],
      };
      const PR_SVG = {
        sun: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
        moon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
        full: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',
        x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
        undo: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>',
        scissors: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/></svg>',
        check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
        note: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
        calc: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="8" x2="8.01" y1="10" y2="10"/><line x1="12" x2="12.01" y1="10" y2="10"/><line x1="16" x2="16.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="14" y2="14"/><line x1="12" x2="12.01" y1="14" y2="14"/><line x1="16" x2="16.01" y1="14" y2="14"/><line x1="8" x2="16" y1="18" y2="18"/></svg>',
        shuffle: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>',
        hl: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>',
        ul: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" x2="20" y1="20" y2="20"/></svg>',
        eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
        dock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/></svg>',
        pop: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
        grip: '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M11 5 5 11M11 9 9 11"/></svg>',
        flag: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>',
        play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
        pause: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
      };
      const PR_MATH_SCI_RE = /\b(math|maths|mathematics|mathmajor|genmath|science|sciences|sciencemajor|scimajor|biosci|physci|physics|chemistry|biology|algebra|geometry|trigonometry|calculus|statistics|earth science|astronomy|natural science|physical science)\b/i;
      const prIsMathSci = (q) => {
        if (!q) return false;
        const tp = Bank.topic(q.f) || {};
        const scope = [tp.cat, tp.group || tp.label].filter(Boolean).join(" ").replace(/[-_/]+/g, " ");
        return PR_MATH_SCI_RE.test(scope);
      };
      /* Insect-inspired offline Scientific Calculator & Unit Conversion engine (Math & Science) */
      const PR_UNITS = {
        mm: ["len", 1e-3], cm: ["len", 1e-2], m: ["len", 1], meter: ["len", 1], meters: ["len", 1], km: ["len", 1e3], in: ["len", 0.0254], inch: ["len", 0.0254], ft: ["len", 0.3048], yd: ["len", 0.9144], mi: ["len", 1609.344],
        mg: ["mass", 1e-6], g: ["mass", 1e-3], gram: ["mass", 1e-3], grams: ["mass", 1e-3], kg: ["mass", 1], kgs: ["mass", 1], oz: ["mass", 0.028349523125], lb: ["mass", 0.45359237], lbs: ["mass", 0.45359237], ton: ["mass", 1000],
        ml: ["vol", 1e-3], cc: ["vol", 1e-3], l: ["vol", 1], liter: ["vol", 1], liters: ["vol", 1], cup: ["vol", 0.2365882365], floz: ["vol", 0.02957352956], gal: ["vol", 3.785411784],
        ms: ["time", 1e-3], s: ["time", 1], sec: ["time", 1], min: ["time", 60], mins: ["time", 60], h: ["time", 3600], hr: ["time", 3600], hrs: ["time", 3600], day: ["time", 86400], days: ["time", 86400],
        "m/s": ["spd", 1], "m/sec": ["spd", 1], "km/h": ["spd", 1 / 3.6], "km/hr": ["spd", 1 / 3.6], kph: ["spd", 1 / 3.6], mph: ["spd", 0.44704],
        deg: ["ang", Math.PI / 180], "°": ["ang", Math.PI / 180], rad: ["ang", 1],
        j: ["eng", 1], kj: ["eng", 1000], cal: ["eng", 4.184], kcal: ["eng", 4184],
        pa: ["prs", 1], kpa: ["prs", 1000], atm: ["prs", 101325],
        cm2: ["area", 1e-4], "cm^2": ["area", 1e-4], m2: ["area", 1], "m^2": ["area", 1], sqm: ["area", 1], km2: ["area", 1e6], "km^2": ["area", 1e6], ha: ["area", 1e4],
        c: ["temp", 1], "°c": ["temp", 1], celsius: ["temp", 1], f: ["temp", 2], "°f": ["temp", 2], fahrenheit: ["temp", 2], k: ["temp", 3], kelvin: ["temp", 3],
      };
      const prFmtNum = (v) => {
        if (!Number.isFinite(v)) return null;
        if (v === 0) return "0";
        const a = Math.abs(v);
        if (a >= 1e12 || (a > 0 && a < 1e-6)) return v.toExponential(6).replace(/\.?0+e/, "e");
        return String(Number(v.toPrecision(12)));
      };
      function prSciEval(raw, degMode = true, ansVal = 0) {
        const s = String(raw || "").trim();
        if (!s) return { ok: true, text: "", num: ansVal };
        const convM = s.match(/^(.+?)\s*(?:->|→|➞|\bto\b)\s*([°a-zA-Z][a-zA-Z0-9/^°]*)$/i);
        if (convM) {
          const left = convM[1].trim(), toRaw = convM[2].trim(), toK = toRaw.toLowerCase();
          const uM = left.match(/^(.+?)\s*([°a-zA-Z][a-zA-Z0-9/^°]*)$/);
          if (!uM) return { err: "Use format: 100 C -> F or 72 km/h -> m/s" };
          const fromRaw = uM[2].trim(), fromK = fromRaw.toLowerCase();
          const uFrom = PR_UNITS[fromK], uTo = PR_UNITS[toK];
          if (!uFrom || !uTo) return { err: `Unknown unit: ${!uFrom ? fromRaw : toRaw}` };
          if (uFrom[0] !== uTo[0]) return { err: `Cannot convert ${fromRaw} to ${toRaw}` };
          const base = prSciEval(uM[1], degMode, ansVal);
          if (base.err) return base;
          let out;
          if (uFrom[0] === "temp") {
            const cVal = uFrom[1] === 1 ? base.num : uFrom[1] === 2 ? (base.num - 32) * 5 / 9 : base.num - 273.15;
            out = uTo[1] === 1 ? cVal : uTo[1] === 2 ? cVal * 9 / 5 + 32 : cVal + 273.15;
          } else out = (base.num * uFrom[1]) / uTo[1];
          const lbl = uTo[0] === "temp" ? (uTo[1] === 1 ? "°C" : uTo[1] === 2 ? "°F" : "K") : toRaw;
          const f = prFmtNum(out);
          return f === null ? { err: "Math error" } : { ok: true, num: out, text: `${f} ${lbl}` };
        }
        try {
          let e = s.replace(/×|·/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi").replace(/²/g, "^2").replace(/³/g, "^3");
          e = e.replace(/(\d+(?:\.\d+)?)\s*%\s*of\s*([+\-]?(?:\d+(?:\.\d+)?|\([^()]+\)))/gi, "(($1/100)*($2))");
          e = e.replace(/√\s*\(/g, "sqrt(").replace(/√\s*(\d+(?:\.\d+)?)/g, "sqrt($1)");
          e = e.replace(/(\d+(?:\.\d+)?)\s*(?:°|\bdeg\b)/gi, degMode ? "($1)" : "(($1)*pi/180)");
          e = e.replace(/(\d+(?:\.\d+)?)\s*%/g, "($1/100)");
          e = e.replace(/(\d+|\([^()]+\))!/g, "fact($1)");
          e = e.replace(/(\d)(?=\s*(?:\(|pi\b|e(?![+\-]?\d)\b|ans\b|sqrt|cbrt|sin|cos|tan|asin|acos|atan|csc|sec|cot|log|ln|abs|exp|fact|gcd|gcf|lcm|mean|avg|median|nCr|nPr))/gi, "$1*");
          e = e.replace(/\)(?=\s*(?:\(|\d|pi\b|sqrt|sin|cos|tan|log|ln))/gi, ")*");
          e = e.replace(/\^/g, "**");
          const allow = new Set(["sin", "cos", "tan", "asin", "acos", "atan", "csc", "sec", "cot", "sinh", "cosh", "tanh", "sqrt", "cbrt", "abs", "log", "log10", "ln", "exp", "floor", "ceil", "round", "pow", "gcd", "gcf", "lcm", "mean", "avg", "median", "min", "max", "fact", "ncr", "npr", "tocelsius", "tofahrenheit", "pi", "e", "g", "c", "ans", "infinity", "nan"]);
          const ids = e.replace(/\b\d+(?:\.\d+)?e[+\-]?\d+\b/gi, "").match(/[a-zA-Z_]\w*/g) || [];
          for (const id of ids) {
            if (!allow.has(id.toLowerCase())) return { err: `Unknown: ${id}` };
          }
          if (/[^0-9a-zA-Z_+\-*/%.,()\s]/.test(e)) return { err: "Invalid character" };
          const toR = (x) => (degMode ? (x * Math.PI) / 180 : x);
          const fromR = (x) => (degMode ? (x * 180) / Math.PI : x);
          const fact = (n) => { const k = Math.round(n); if (k < 0 || k > 170) return NaN; let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
          const gcd2 = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = b; b = a % b; a = t; } return a; };
          const nCrFn = (n, r) => (r < 0 || r > n ? 0 : fact(n) / (fact(r) * fact(n - r)));
          const nPrFn = (n, r) => (r < 0 || r > n ? 0 : fact(n) / fact(n - r));
          const env = {
            pi: Math.PI, e: Math.E, g: 9.80665, c: 299792458, ans: Number(ansVal) || 0,
            sin: (x) => Math.sin(toR(x)), cos: (x) => Math.cos(toR(x)), tan: (x) => Math.tan(toR(x)),
            asin: (x) => fromR(Math.asin(x)), acos: (x) => fromR(Math.acos(x)), atan: (x) => fromR(Math.atan(x)),
            csc: (x) => 1 / Math.sin(toR(x)), sec: (x) => 1 / Math.cos(toR(x)), cot: (x) => 1 / Math.tan(toR(x)),
            sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
            sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, pow: Math.pow,
            log: Math.log10, log10: Math.log10, ln: Math.log,
            floor: Math.floor, ceil: Math.ceil, round: (x, d = 0) => { const f = 10 ** d; return Math.round(x * f) / f; },
            fact, min: Math.min, max: Math.max,
            gcd: (...a) => a.reduce((x, y) => gcd2(x, y)), gcf: (...a) => a.reduce((x, y) => gcd2(x, y)),
            lcm: (...a) => a.reduce((x, y) => Math.abs(Math.round(x) * Math.round(y)) / (gcd2(x, y) || 1)),
            mean: (...a) => a.reduce((x, y) => x + y, 0) / a.length, avg: (...a) => a.reduce((x, y) => x + y, 0) / a.length,
            median: (...a) => { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; },
            ncr: nCrFn, npr: nPrFn,
            tocelsius: (f) => ((f - 32) * 5) / 9, tofahrenheit: (c) => (c * 9) / 5 + 32,
          };
          e = e.replace(/\b\d+(?:\.\d+)?e[+\-]?\d+\b|\b([a-zA-Z_]\w*)\b/gi, (m, id) => (id && env[id.toLowerCase()] !== undefined ? id.toLowerCase() : m));
          const ks = Object.keys(env), vs = Object.values(env);
          const val = Function(...ks, `"use strict"; return (${e});`)(...vs);
          const text = prFmtNum(val);
          if (text === null) return { err: "Undefined / Division by 0" };
          return { ok: true, num: val, text };
        } catch (_) {
          return { err: "Incomplete or invalid formula" };
        }
      }
      const PR_CALC_TPLS = [
        ["Percentage: 15% of 800", "15% of 800"],
        ["Percent Change: (New−Old)/Old×100", "((90 - 75) / 75) * 100"],
        ["Simple Interest (I = P·r·t)", "10000 * 0.05 * 2"],
        ["Compound Amount P(1+r)^t", "10000 * (1 + 0.05)^2"],
        ["Pythagorean c = √(a² + b²)", "sqrt(3^2 + 4^2)"],
        ["Circle Area (π·r²)", "pi * 5^2"],
        ["Triangle Area (0.5·b·h)", "0.5 * 10 * 6"],
        ["Mean / Average", "mean(80, 85, 90)"],
        ["GCF / GCD", "gcd(24, 36)"],
        ["LCM", "lcm(12, 18)"],
        ["Combinations nCr(n, r)", "nCr(10, 3)"],
        ["Permutations nPr(n, r)", "nPr(10, 3)"],
        ["Temp: °C → °F (Insect)", "37 C -> F"],
        ["Temp: °F → °C (Insect)", "98.6 F -> C"],
        ["Speed: km/h → m/s (Insect)", "72 km/h -> m/s"],
        ["Length: ft → cm (Insect)", "5 ft -> cm"],
        ["Mass: lb → kg (Insect)", "10 lb -> kg"],
        ["Force (F = m·g)", "10 * 9.8"],
      ];
      function prCalcHTML(isDocked = false) {
        const c = PR.calc, ev = prSciEval(c.expr, c.deg, c.ans);
        const modeCls = c.max ? "maximized" : (isDocked ? "docked" : "floating");
        const minCls = c.min && !c.max ? " minimized" : "";
        let styleStr = "";
        if (modeCls === "floating") {
          const parts = [];
          if (c.x !== null && c.y !== null) parts.push(`left:${c.x}px;top:${c.y}px;right:auto;bottom:auto`);
          if (c.w && !c.min) parts.push(`width:${c.w}px`);
          if (c.h && !c.min) parts.push(`height:${c.h}px`);
          if (parts.length) styleStr = ` style="${parts.join(";")}"`;
        }
        const sciKeys = [
          ["sin(", "sin"], ["cos(", "cos"], ["tan(", "tan"], ["sqrt(", "√"], ["^2", "x²"], ["^", "xʸ"],
          ["log(", "log"], ["ln(", "ln"], ["pi", "π"], ["e", "e"], ["(", "("], [")", ")"],
          ["% of ", "% of"], ["!", "n!"], [" -> ", "→ unit"], ["ans", "Ans"], ["gcd(", "GCF"], ["lcm(", "LCM"],
        ];
        const numKeys = [
          ["7", "7", ""], ["8", "8", ""], ["9", "9", ""], [" / ", "÷", "op"], ["BS", "⌫", "clr"],
          ["4", "4", ""], ["5", "5", ""], ["6", "6", ""], [" * ", "×", "op"], ["AC", "C", "clr"],
          ["1", "1", ""], ["2", "2", ""], ["3", "3", ""], [" - ", "−", "op"], [", ", ",", "op"],
          ["0", "0", ""], [".", ".", ""], [" * 10^", "×10ⁿ", "op"], [" + ", "+", "op"], ["EQ", "=", "eq"],
        ];
        const resDisp = c.expr ? (ev.ok ? ev.text : ev.err) : (prFmtNum(c.ans) || "0");
        return `<aside id="prCalcPop" class="pr-calc ${modeCls}${minCls}" aria-label="Scientific Calculator"${styleStr}>
          ${isDocked && !c.max ? `<div id="prDockResize" class="pr-dock-resizer" title="Drag to resize calculator"></div>` : ""}
          <div class="pr-calc-head" data-cdrag>
            <span class="pr-calc-title">
              ${PR_SVG.calc} Sci Calc
              ${c.min && !c.max ? `<span id="prCalcMinAns" class="pr-calc-min-ans">= ${esc(resDisp)}</span>` : ""}
            </span>
            <div class="pr-calc-hbtns">
              ${!c.min || c.max ? `<button type="button" class="pr-calc-hbtn${c.deg ? " on" : ""}" data-cact="deg" title="Toggle Degrees / Radians">${c.deg ? "DEG" : "RAD"}</button><button type="button" class="pr-calc-hbtn" data-cact="topad" title="Insert formula &amp; answer into Scratchpad">↘ Pad</button>` : ""}
              <button type="button" class="pr-calc-hbtn${isDocked && !c.max ? " on" : ""}" data-cact="dock" title="${isDocked ? "Pop out as floating window" : "Attach beside question card"}" aria-label="${isDocked ? "Pop out calculator" : "Dock calculator right"}">${isDocked ? PR_SVG.pop : PR_SVG.dock}</button>
              <button type="button" class="pr-calc-hbtn${c.min && !c.max ? " on" : ""}" data-cact="min" title="${c.min ? "Restore" : "Minimize"}" aria-label="${c.min ? "Restore calculator" : "Minimize calculator"}">${c.min ? "▢" : "−"}</button>
              <button type="button" class="pr-calc-hbtn${c.max ? " on" : ""}" data-cact="max" title="${c.max ? "Restore size" : "Maximize"}" aria-label="${c.max ? "Restore calculator size" : "Maximize calculator"}">${c.max ? "❐" : "⤢"}</button>
              <button type="button" class="pr-calc-hbtn" data-pr="calc" aria-label="Close calculator">✕</button>
            </div>
          </div>
          <div class="pr-calc-body">
            <div class="pr-calc-scr">
              <div id="prCalcHist" class="pr-calc-hist">${c.hist.slice(-3).map((h) => `<button type="button" data-chist="${esc(h.e)}" title="Reuse">${esc(h.e)} = <b>${esc(h.r)}</b></button>`).join("")}</div>
              <input id="prCalcInp" class="pr-calc-inp" type="text" value="${esc(c.expr)}" placeholder="sqrt(3^2+4^2), 15% of 800, 37 C -> F" autocomplete="off" spellcheck="false" aria-label="Formula expression">
              <div id="prCalcRes" class="pr-calc-res${ev.err && c.expr ? " err" : ""}">${c.expr ? (ev.ok ? "= " + esc(ev.text) : esc(ev.err)) : "= " + esc(prFmtNum(c.ans) || "0")}</div>
            </div>
            <select id="prCalcTpl" class="pr-calc-tpl" aria-label="Quick LET formula template">
              <option value="">Quick LET Formula / Unit Conversion…</option>
              ${PR_CALC_TPLS.map(([lbl, ex]) => `<option value="${esc(ex)}">${esc(lbl)}</option>`).join("")}
            </select>
            <div class="pr-calc-sci">${sciKeys.map(([ins, lbl]) => `<button type="button" class="pr-ck" data-ck="${esc(ins)}">${lbl}</button>`).join("")}</div>
            <div class="pr-calc-grid">${numKeys.map(([ins, lbl, cls]) => `<button type="button" class="pr-ck ${cls}" data-ck="${esc(ins)}">${lbl}</button>`).join("")}</div>
            <p class="pr-calc-tip">${isDocked ? "Drag left edge to resize" : "Drag header to move · corner to resize"} · Units: <code>72 km/h -&gt; m/s</code>, <code>100 C -&gt; F</code></p>
          </div>
          ${modeCls === "floating" && !c.min ? `<div id="prCalcGrip" class="pr-calc-grip" title="Drag corner to resize">${PR_SVG.grip}</div>` : ""}
        </aside>`;
      }
      function prCalcSync() {
        const inp = $("#prCalcInp"), resEl = $("#prCalcRes"), histEl = $("#prCalcHist"), minEl = $("#prCalcMinAns");
        if (!inp || !resEl) return;
        const c = PR.calc, ev = prSciEval(c.expr, c.deg, c.ans);
        if (inp.value !== c.expr) inp.value = c.expr;
        resEl.classList.toggle("err", !!(ev.err && c.expr));
        const txt = c.expr ? (ev.ok ? "= " + ev.text : ev.err) : "= " + (prFmtNum(c.ans) || "0");
        resEl.textContent = txt;
        if (minEl) minEl.textContent = txt;
        if (histEl) histEl.innerHTML = c.hist.slice(-3).map((h) => `<button type="button" data-chist="${esc(h.e)}" title="Reuse">${esc(h.e)} = <b>${esc(h.r)}</b></button>`).join("");
      }
      function prCalcWire(root) {
        const pop = root?.querySelector("#prCalcPop"); if (!pop) return;
        const inp = pop.querySelector("#prCalcInp"), tpl = pop.querySelector("#prCalcTpl"), head = pop.querySelector("[data-cdrag]");
        const commit = () => {
          const c = PR.calc, ev = prSciEval(c.expr, c.deg, c.ans);
          if (!ev.ok || !c.expr.trim()) return prCalcSync();
          c.ans = ev.num;
          c.hist.push({ e: c.expr.trim(), r: ev.text });
          if (c.hist.length > 20) c.hist = c.hist.slice(-20);
          c.expr = ev.text.split(" ")[0];
          prCalcSync();
        };
        if (inp) {
          inp.oninput = () => { PR.calc.expr = inp.value; prCalcSync(); };
          inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } else if (e.key === "Escape") { e.preventDefault(); PR.showCalc = false; prDraw(); } };
        }
        if (tpl) {
          tpl.onchange = () => {
            if (!tpl.value) return;
            PR.calc.expr = tpl.value;
            tpl.value = "";
            prCalcSync();
            inp?.focus();
          };
        }
        pop.onclick = (e) => {
          const bPr = e.target.closest("[data-pr]"); if (bPr) return;
          e.stopPropagation();
          const hBtn = e.target.closest("[data-chist]");
          if (hBtn) { PR.calc.expr = hBtn.dataset.chist; prCalcSync(); inp?.focus(); return; }
          const actBtn = e.target.closest("[data-cact]");
          if (actBtn) {
            const act = actBtn.dataset.cact;
            if (act === "deg") { PR.calc.deg = !PR.calc.deg; actBtn.textContent = PR.calc.deg ? "DEG" : "RAD"; actBtn.classList.toggle("on", PR.calc.deg); prCalcSync(); return; }
            if (act === "dock") { PR.calc.dock = !PR.calc.dock; PR.calc.max = false; PR.calc.min = false; return prDraw(); }
            if (act === "min") { PR.calc.min = !PR.calc.min; if (PR.calc.min) PR.calc.max = false; return prDraw(); }
            if (act === "max") { PR.calc.max = !PR.calc.max; if (PR.calc.max) PR.calc.min = false; return prDraw(); }
            if (act === "topad") {
              const c = PR.calc, ev = prSciEval(c.expr, c.deg, c.ans);
              const line = c.expr.trim() && ev.ok ? `${c.expr.trim()} = ${ev.text}` : c.hist.length ? `${c.hist.at(-1).e} = ${c.hist.at(-1).r}` : "";
              if (!line) return toast("Solve a formula first.");
              PR.pad = PR.pad ? `${PR.pad}\n${line}` : line;
              const padEl = $("#prPad");
              if (padEl) padEl.value = PR.pad;
              else { PR.showPad = true; prDraw(); }
              toast("Added to Scratchpad!");
              return;
            }
          }
          const kBtn = e.target.closest("[data-ck]");
          if (!kBtn) return;
          const k = kBtn.dataset.ck;
          if (k === "AC") PR.calc.expr = "";
          else if (k === "BS") PR.calc.expr = PR.calc.expr.slice(0, -1);
          else if (k === "EQ") { commit(); return; }
          else PR.calc.expr += k;
          prCalcSync();
          inp?.focus();
        };
        const dockR = pop.querySelector("#prDockResize");
        const split = root.querySelector(".pr-stage-split");
        if (dockR && split) {
          dockR.onpointerdown = (e) => {
            e.preventDefault();
            const startX = e.clientX, startW = PR.calc.dockW || 348;
            const mv = (ev) => {
              PR.calc.dockW = Math.max(260, Math.min(540, Math.round(startW + (startX - ev.clientX))));
              split.style.setProperty("--pr-dock-w", PR.calc.dockW + "px");
            };
            const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
            window.addEventListener("pointermove", mv);
            window.addEventListener("pointerup", up);
          };
        }
        if (head && pop.classList.contains("floating")) {
          head.onpointerdown = (e) => {
            if (e.target.closest("button")) return;
            const r = pop.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
            head.setPointerCapture?.(e.pointerId);
            const move = (ev) => {
              const x = Math.max(8, Math.min(window.innerWidth - r.width - 8, ev.clientX - dx));
              const y = Math.max(54, Math.min(window.innerHeight - 64, ev.clientY - dy));
              PR.calc.x = Math.round(x); PR.calc.y = Math.round(y);
              pop.style.left = PR.calc.x + "px"; pop.style.top = PR.calc.y + "px";
              pop.style.right = "auto"; pop.style.bottom = "auto";
            };
            const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
          };
        }
        const grip = pop.querySelector("#prCalcGrip");
        if (grip && pop.classList.contains("floating")) {
          grip.onpointerdown = (e) => {
            e.preventDefault();
            const r = pop.getBoundingClientRect();
            const sx = e.clientX, sy = e.clientY, sw = r.width, sh = r.height;
            const mv = (ev) => {
              PR.calc.w = Math.max(280, Math.min(Math.min(640, window.innerWidth - 20), Math.round(sw + (ev.clientX - sx))));
              PR.calc.h = Math.max(280, Math.min(window.innerHeight - 110, Math.round(sh + (ev.clientY - sy))));
              pop.style.width = PR.calc.w + "px";
              pop.style.height = PR.calc.h + "px";
            };
            const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
            window.addEventListener("pointermove", mv);
            window.addEventListener("pointerup", up);
          };
        }
      }
      function prRenderWords(text, qid) {
        const map = PR.marks[qid] || {};
        let wi = 0;
        return String(text || "").split(/(\s+)/).map((tok) => {
          if (!tok || /^\s+$/.test(tok)) return tok;
          const m = map[wi] || 0;
          const cls = "pr-w" + (m & 1 ? " hl" : "") + (m & 2 ? " ul" : "");
          return `<span class="${cls}" data-wi="${wi++}">${esc(tok)}</span>`;
        }).join("");
      }
      function prWireQMark(qEl, qid) {
        if (!qEl || !qid) return;
        qEl.oncontextmenu = (e) => e.preventDefault();
        let drag = null;
        const getMap = () => PR.marks[qid] || (PR.marks[qid] = {});
        const syncWords = () => {
          const map = getMap();
          qEl.querySelectorAll(".pr-w").forEach((sp) => {
            const m = map[sp.dataset.wi] || 0;
            sp.classList.toggle("hl", !!(m & 1));
            sp.classList.toggle("ul", !!(m & 2));
          });
        };
        const applyRange = (toIdx) => {
          if (!drag) return;
          const lo = Math.min(drag.start, toIdx), hi = Math.max(drag.start, toIdx);
          const nextMap = { ...drag.snap };
          for (let i = lo; i <= hi; i++) {
            const cur = nextMap[i] || 0;
            const next = drag.add ? (cur | drag.bit) : (cur & ~drag.bit);
            if (next) nextMap[i] = next; else delete nextMap[i];
          }
          PR.marks[qid] = nextMap;
          syncWords();
        };
        qEl.onpointerdown = (e) => {
          const isRight = e.button === 2, isBrush = e.button === 0 && !!PR.brush;
          if (!isRight && !isBrush) return;
          const sp = e.target.closest(".pr-w"); if (!sp) return;
          e.preventDefault();
          const style = isRight ? PR.pen : PR.brush;
          const bit = style === "ul" ? 2 : 1;
          const start = Number(sp.dataset.wi);
          const curMap = getMap();
          drag = { start, bit, add: !((curMap[start] || 0) & bit), snap: { ...curMap } };
          applyRange(start);
          const onMove = (ev) => {
            const hit = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.(".pr-w");
            if (hit && qEl.contains(hit)) applyRange(Number(hit.dataset.wi));
          };
          const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onUp);
            drag = null;
            const clr = prEl()?.querySelector('[data-pr="pen:clear"]');
            if (clr) clr.hidden = Object.keys(PR.marks[qid] || {}).length === 0;
          };
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
          window.addEventListener("pointercancel", onUp);
        };
      }
      const prDoneGet = () => lsGet("let_pr_done", { cat: [], grp: [], key: [] });
      const prDoneSave = (d) => lsSet("let_pr_done", d);
      const prAnsGet = () => lsGet("let_pr_ans", []);
      const prAnsSave = (a) => lsSet("let_pr_ans", a);
      const prNotesGet = () => lsGet("let_pr_qnotes", {});
      const prNotesSave = (o) => lsSet("let_pr_qnotes", o);
      window.prSaveNote = (qid, val) => { const o = prNotesGet(); if (val.trim()) o[qid] = val; else delete o[qid]; prNotesSave(o); };
      window.prSavePad = (val) => { PR.pad = val; };
      const prEl = () => $("#present");
      function closePresent() { TTS.stop(); clearInterval(PR.timer); const el = prEl(); if (!el) return; el.remove(); document.removeEventListener("keydown", prKey); document.body.style.overflow = ""; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
      const prBtn = (v, label, cls = "", extra = "") => `<button type="button" class="pr-btn ${cls}" data-pr="${v}"${extra}>${label}</button>`;
      const prTopics = () => Bank.byCat(PR.cat);
      const prGroup = (x) => x.group || x.label;
      const prPick = (f, title, list, multi = false, doneSet = new Set()) => {
        const selArr = multi ? PR[f] : null;
        const selCount = multi ? selArr.length : 0;
        const isOn = (v) => multi ? (v === "" ? selCount === 0 : selArr.includes(v)) : PR[f] === v;
        const cmd = multi ? "tog" : "set";
        const meta = multi && selCount ? `${selCount} selected · multi-select` : multi ? `Multi-select · ${list.length - 1} available` : `${list.length} options`;
        return `<fieldset class="pr-pick"><legend>${title} <small class="muted">(${meta})</small></legend><input type="search" data-q="${f}" placeholder="Search ${title.toLowerCase()}…" aria-label="Search ${title.toLowerCase()}" value="${esc(PR.q[f] || "")}" autocomplete="off"><div id="prList_${f}" class="pr-list" data-pscroll="prSl_${f}">${list.map(([v, l]) => {
          const isD = v && v !== "*" && doneSet.has(v);
          return prBtn(`${cmd}:${f}:${esc(v)}`, esc(l), `${isOn(v) ? "on" : ""}${isD ? " done-mark" : ""}`);
        }).join("")}</div><div class="slider-bar"><span>A</span><input id="prSl_${f}" type="range" data-scroll min="0" max="100" value="0" aria-label="Scroll ${title.toLowerCase()}"><span>Z</span></div></fieldset>`;
      };
      const prFilter = (el) => {
        const q = el.value.trim().toLowerCase(), box = el.nextElementSibling;
        if (!box) return;
        box.querySelectorAll("button").forEach((b) => { b.hidden = !!q && !b.textContent.toLowerCase().includes(q); });
        box.scrollTop = 0;
        const sl = box.nextElementSibling?.querySelector("input[type=range]");
        if (sl) sl.value = 0;
      };
      const prClock = () => `${PR.mode === "mock" ? `${Math.floor(PR.left / 60)}:${String(PR.left % 60).padStart(2, "0")}` : `${PR.left}s`}`;
      const prScore = () => PR.items.filter((x, i) => PR.ans[i] !== undefined && (PR.mode === "tf" ? PR.ans[i] === (x.tf?.ans ? 1 : 0) : x.ord[PR.ans[i]] === x.q.a)).length;
      const prModeName = { practice: "Practice", drills: "Fast Drills", mock: "Mock Exam", tf: "True or False", mnemonics: "Mnemonics", cards: "Flashcards" };
      function prMetaHTML(q, curMarkedAns, badgeText, idx, total) {
        const tp = Bank.topic(q.f) || {};
        const catLbl = tp.group || Bank.catName(tp.cat || "") || "";
        const subLbl = Bank.label(q.f) || "";
        return `<div class="pr-stage-meta">
          <div class="pr-meta-left">
            ${catLbl ? `<span class="pr-meta-cat">${esc(catLbl)}</span>` : ""}
            ${catLbl && subLbl && subLbl !== catLbl ? `<span class="pr-meta-sep" aria-hidden="true">›</span>` : ""}
            ${subLbl && subLbl !== catLbl ? `<span class="pr-meta-sub">${esc(subLbl)}</span>` : ""}
            ${q.lv ? `<span class="pr-meta-tag">${esc(q.lv)}</span>` : ""}
            ${curMarkedAns ? `<span class="pr-meta-tag ok">Done</span>` : ""}
          </div>
          <div class="pr-meta-count"><em>${esc(badgeText)}</em><span>${idx + 1} / ${total}</span></div>
        </div>`;
      }
      function prDraw() {
        const el = prEl(); if (!el) return;
        el.style.setProperty("--pr-scale", PR.scale || 1);
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const answeredN = Object.keys(PR.ans).length;
        const drills = PR.mode === "drills", isTf = PR.mode === "tf", isMnem = PR.mode === "mnemonics";
        const heartsInline = PR.items.length && drills ? `<span class="pr-hearts-inline" title="5/5 Hearts: -1 on wrong, +1 after 3 correct">${"♥".repeat(PR.lives)}${"♡".repeat(Math.max(0, 5 - PR.lives))} ${PR.lives}/5${PR.left ? ` · <em id="prTime" style="font-style:normal">${prClock()}</em>` : ""}${PR.streak ? ` <span class="pr-streak-tag">Streak ${PR.streak}/3</span>` : ""}</span>` : "";
        const statHtml = PR.items.length ? `<span class="pr-vdiv" aria-hidden="true"></span><span class="pr-session-stat"><b>${prModeName[PR.mode] || "Live"}</b>${PR.mode !== "cards" && !isMnem ? ` · ${prScore()}/${answeredN}` : ""}${heartsInline}</span>` : "";
        const top = `<header class="pr-top">
          <div class="pr-top-left">
            <div class="pr-brand"><span class="pr-brand-mark">TARA-LETS!</span><span class="pr-brand-by">by Sir JC</span></div>
            ${statHtml}
          </div>
          <div class="pr-top-right">
            <div class="pr-seg" role="group" aria-label="Display options">
              ${PR.items.length ? `<button type="button" data-pr="zoom:-0.1" aria-label="Smaller text">A−</button><button type="button" data-pr="zoom:0.1" aria-label="Larger text">A+</button><button type="button" data-pr="kbhelp" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">?</button>` : ""}
              <button type="button" data-pr="theme" aria-label="Switch theme">${isDark ? PR_SVG.sun : PR_SVG.moon}<span class="pr-top-lbl">${isDark ? "Light" : "Dark"}</span></button>
              <button type="button" data-pr="full" aria-label="Toggle fullscreen">${PR_SVG.full}<span class="pr-top-lbl">${document.fullscreenElement ? "Exit Full" : "Full"}</span></button>
            </div>
            <button type="button" class="pr-exit-btn" data-pr="exit" aria-label="Exit presentation">${PR_SVG.x}<span class="pr-top-lbl">Exit</span></button>
          </div>
        </header>`;
        if (!PR.items.length) {
          const modeRow = `<div class="pr-modes" role="group" aria-label="Study mode">${[["practice", "Practice"], ["drills", "Fast drills"], ["mock", "Mock exam"], ["tf", "True or False"], ["mnemonics", "Mnemonics"], ["cards", "Flashcards"]].map(([v, l]) => prBtn("set:mode:" + v, l, PR.mode === v ? "on" : "")).join("")}</div>`;
          if (isMnem) {
            if (window.MnemBank && !window.MnemBank.loaded && !window.MnemBank.loading) { window.MnemBank.init().then(() => prDraw()); }
            const decks = window.MnemBank ? [...window.MnemBank.decks, ...(window.MnemBank.custom?.length ? [{ id: "custom", cat: "GenEd", label: "Custom Pasted Deck", count: window.MnemBank.custom.length }] : [])] : [];
            PR.mnemDeck = PR.mnemDeck || "*";
            PR.mnemTheme = PR.mnemTheme || "navy";
            el.innerHTML = `${top}<div class="pr-body pr-setup"><h1>Setup Live Presentation</h1>
              ${modeRow}
              <label>Deck / Topic<select data-prsel="mnemDeck"><option value="*"${PR.mnemDeck === "*" ? " selected" : ""}>All decks (${decks.length})</option>${decks.map((d) => `<option value="${esc(d.id)}"${PR.mnemDeck === d.id ? " selected" : ""}>${esc(d.label)} (${d.count || 0})</option>`).join("")}</select></label>
              <div class="pr-modes" role="group" aria-label="Slide theme">${[["navy", "Navy Gold"], ["minimal", "Minimal"], ["bw", "B&W"]].map(([v, l]) => prBtn("mnemtheme:" + v, l, PR.mnemTheme === v ? "on" : "")).join("")}</div>
              <div class="pr-modes">
                ${prBtn("mnemquiz", PR.mnemQuiz ? "Quiz Me: On" : "Quiz Me: Off", PR.mnemQuiz ? "on" : "")}
                ${prBtn("togshufopts", PR.shuffleOpts ? "Shuffle Cards: On" : "Shuffle Cards: Off", PR.shuffleOpts ? "on" : "")}
              </div>
              ${prBtn("gen", "Start Presentation →", "main pr-start")}</div>`;
            el.querySelector("[data-prsel='mnemDeck']")?.addEventListener("change", (ev) => { PR.mnemDeck = ev.target.value; });
            return;
          }
          const done = prDoneGet(), doneCat = new Set(done.cat || []), doneGrp = new Set(done.grp || []), doneKey = new Set(done.key || []);
          const ansList = prAnsGet();
          const tps = prTopics(), groups = [...new Set(tps.map(prGroup))].sort(azSort);
          const grpCnt = (g) => tps.filter((x) => prGroup(x) === g).reduce((s, x) => s + (x.n || 0), 0);
          const subs = PR.grps.length ? tps.filter((x) => x.group && PR.grps.includes(x.group)).sort((a, b) => azSort(a.label, b.label)).map((x) => [x.key, `${x.label} (${x.n || 0})`]) : [];
          const catList = [["*", `All categories (${Bank.count(Bank.topics)})`], ...Bank.cats().map((c) => [c.id, `${Bank.catName(c.id)} (${Bank.count(Bank.byCat(c.id))})`])];
          const grpList = [["", `Random topics (${Bank.count(tps)})`], ...groups.map((g) => [g, `${g} (${grpCnt(g)})`])];
          const itemOpts = [[10, "10"], [20, "20"], [30, "30"], [50, "50"], [100, "100"], [200, "200"], [300, "300"], [0, "All"]];
          el.innerHTML = `${top}<div class="pr-body pr-setup"><h1>Setup Live Presentation</h1>
            ${modeRow}
            ${prPick("cat", "Category", catList, false, doneCat)}
            ${prPick("grps", "Topics", grpList, true, doneGrp)}
            ${subs.length ? prPick("keys", "Subtopics", [["", "All subtopics"], ...subs], true, doneKey) : ""}
            ${isTf ? "" : `<div class="pr-modes">${PR.mode === "cards" ? `<span class="chip sm lv">LOTS flashcards only</span>` : ["ALL", "LOTS", "HOTS"].map((v) => prBtn("set:lv:" + v, v === "ALL" ? "All levels" : v, PR.lv === v ? "on" : "")).join("")}</div>`}
            <div class="pr-setup-row">
              <label>Items <select data-prsel="n">${itemOpts.map(([v, l]) => `<option value="${v}"${PR.n === v ? " selected" : ""}>${l} items</option>`).join("")}</select></label>
              ${PR.mode === "drills" ? `<label>Seconds per item <input type="number" data-num="sec" min="5" max="180" value="${PR.sec}"><div class="pr-preset-row">${[15, 30, 45, 60].map((s) => prBtn("sec:" + s, s + "s", PR.sec === s ? "on" : "")).join("")}</div></label>` : ""}
            </div>
            <div class="pr-modes">
              ${prBtn("togshufopts", isTf ? (PR.shuffleOpts ? "Shuffle Statements: On" : "Shuffle Statements: Off") : PR.mode === "cards" ? (PR.shuffleOpts ? "Shuffle Cards: On" : "Shuffle Cards: Off") : (PR.shuffleOpts ? "Shuffle Options: On" : "Shuffle Options: Off"), PR.shuffleOpts ? "on" : "")}
              ${prBtn("markdone", "Mark Selected Done")}
              ${prBtn("toghidedone", PR.hideDone ? "Skip Done: On" : "Skip Done: Off", PR.hideDone ? "on" : "")}
              ${prBtn("resetdone", `Reset Done (${doneCat.size + doneGrp.size + doneKey.size})`)}
              ${ansList.length ? prBtn("resetans", `Reset Answered Qs (${ansList.length})`) : ""}
            </div>
            ${PR.mode === "drills" ? `<p class="muted m0" style="font-size:12.5px">Fast Drills Hearts: 5/5 ♥ (wrong answer loses 1 ♥; 3 correct in a row restores +1 ♥).</p>` : ""}
            ${prBtn("gen", "Start Presentation →", "main pr-start")}</div>`;
          el.querySelectorAll("[data-q]").forEach(prFilter);
          el.querySelector("[data-prsel='n']")?.addEventListener("change", (ev) => { PR.n = Number(ev.target.value); });
          return;
        }
        const end = PR.i >= PR.items.length, it = PR.items[PR.i], cards = PR.mode === "cards", mock = PR.mode === "mock";
        const ansSet = new Set(prAnsGet()), curMarkedAns = !!(it && it.q && ansSet.has(it.q.id));
        const isMathSci = !end && !isMnem && !!it?.q && prIsMathSci(it.q);
        const isDocked = isMathSci && PR.showCalc && PR.calc.dock && !PR.calc.max && window.innerWidth > 820;
        const hasMarks = !!(it?.q && Object.keys(PR.marks[it.q.id] || {}).length > 0);

        const navFooter = end
          ? `<nav class="pr-stage-nav" aria-label="Summary navigation"><div class="pr-nav-row1 two"><button type="button" class="pr-nav-btn pr-back" data-pr="prev">← Review Last</button><button type="button" class="pr-nav-btn pr-next" data-pr="new">New Set →</button></div></nav>`
          : `<nav class="pr-stage-nav" aria-label="Slide navigation">
              <div class="pr-nav-row1">
                <button type="button" class="pr-nav-btn pr-back" data-pr="prev"${PR.i <= 0 ? " disabled" : ""}>← Back</button>
                <button type="button" class="pr-nav-btn pr-skip" data-pr="skip">Skip</button>
                <button type="button" class="pr-nav-btn pr-next" data-pr="next">${PR.i === PR.items.length - 1 ? "Finish →" : "Next →"}</button>
              </div>
              ${mock || (isMnem && !PR.mnemQuiz) ? "" : `<button type="button" class="pr-nav-btn pr-reveal" data-pr="show">${PR_SVG.eye} ${isMnem ? (PR.show ? "Hide Meaning" : "Reveal Meaning") : cards ? (PR.show ? "Show Front" : "Flip Card") : (PR.show ? "Hide Answer" : "Reveal Answer")}</button>`}
            </nav>`;

        let stageHtml;
        if (end) {
          const finalPct = pct(prScore(), PR.items.length);
          stageHtml = `<section class="pr-stage pr-summary-stage"><div class="pr-stage-content">
            <span class="pr-meta-tag${finalPct >= CFG.passingScore ? " ok" : ""}">${cards || isMnem ? "Deck Complete" : finalPct >= CFG.passingScore ? "Passed" : "Session Summary"}</span>
            <h1>${isMnem ? "All Mnemonic Slides Reviewed!" : cards ? "All Flashcards Reviewed!" : drills && PR.lives === 0 ? `Out of Lives · ${prScore()} / ${PR.items.length} (${finalPct}%)` : `Final Score: ${prScore()} / ${PR.items.length} (${finalPct}%)`}</h1>
            <div class="pr-note-box"><b style="font-size:13.5px">Session Recap &amp; Progress</b><div class="pr-modes">${isMnem ? "" : prBtn("recappng", "Download Recap PNG", "main")}${isMnem ? prBtn("new", "Change Deck", "main") : `${prBtn("marksetdone", "Mark Set as Done")}${prBtn("resetdone", "Reset All Done")}`}</div></div>
            ${cards || isMnem ? "" : `<p class="pr-why">Green = correct pick · Red = missed. Tap any item number to review on screen.</p><div class="pr-key">${PR.items.map((x, i) => prBtn("go:" + i, isTf ? `${i + 1}. ${x.tf?.ans ? "T" : "F"}` : `${i + 1}. ${"ABCD"[x.ord.indexOf(x.q.a)]}`, PR.ans[i] === undefined ? "" : (isTf ? PR.ans[i] === (x.tf?.ans ? 1 : 0) : x.ord[PR.ans[i]] === x.q.a) ? "ok" : "bad")).join("")}</div>`}
          </div>${navFooter}</section>`;
        } else if (isMnem) {
          stageHtml = `<section class="pr-stage"><div class="pr-stage-content">
            <div class="pr-stage-meta"><div class="pr-meta-left"><span class="pr-meta-cat">${esc(it.deckLabel || "Mnemonics")}</span>${it.chapter ? `<span class="pr-meta-sep" aria-hidden="true">›</span><span class="pr-meta-sub">${esc(it.chapter)}</span>` : ""}</div><div class="pr-meta-count"><em>Slide ${PR.i + 1}</em><span>${PR.i + 1} / ${PR.items.length}</span></div></div>
            <div class="mnem-canvas-wrap"><canvas id="prMnemCanvas" class="mnem-canvas"></canvas></div>
          </div>${navFooter}</section>`;
        } else if (isTf) {
          const tf = it.tf, mn = it.q.mnemonic;
          const memTip = mn && (mn.mnemonic || mn.expansion) ? `<p class="pr-why"><b>Memory Tip (${esc(mn.mnemonic || "")}):</b> ${esc(mn.expansion || "").replace(/\*\*/g, "")}${mn.cue ? ` — ${esc(mn.cue)}` : ""}</p>` : "";
          const tCls = ["pr-opt-unit", PR.pick === 1 ? "pick" : "", PR.show && tf.ans === true ? "ok" : PR.show && PR.pick === 1 ? "bad" : ""].filter(Boolean).join(" ");
          const fCls = ["pr-opt-unit", PR.pick === 0 ? "pick" : "", PR.show && tf.ans === false ? "ok" : PR.show && PR.pick === 0 ? "bad" : ""].filter(Boolean).join(" ");
          stageHtml = `<section class="pr-stage"><div class="pr-stage-content">
            ${prMetaHTML(it.q, curMarkedAns, "TF " + (PR.i + 1), PR.i, PR.items.length)}
            <h1 id="prQHead" class="pr-qhead${PR.brush ? " brush-on" : ""}" title="Right-click &amp; drag words to ${PR.pen === "ul" ? "underline" : "highlight"}">${prRenderWords(tf.stmt, it.q.id)}</h1>
            <div class="pr-opts pr-tf-opts">
              <div class="${tCls}"><button type="button" class="pr-opt-main" data-pr="p:1"><span class="pr-opt-ltr">T</span><span class="pr-opt-txt">TRUE</span></button></div>
              <div class="${fCls}"><button type="button" class="pr-opt-main" data-pr="p:0"><span class="pr-opt-ltr">F</span><span class="pr-opt-txt">FALSE</span></button></div>
            </div>
            ${PR.show ? `<div class="pr-why-box"><div class="pr-why-head">${PR_SVG.check} <b>Correct Answer: ${tf.ans ? "TRUE" : "FALSE"}</b></div>${tf.rat ? `<p class="pr-why">${esc(tf.rat)}</p>` : ""}${it.q.kw ? `<p class="pr-why"><b>Keyword:</b> ${esc(it.q.kw)}</p>` : ""}${memTip}</div>` : ""}
          </div>${navFooter}</section>`;
        } else if (mock && PR.grid) {
          stageHtml = `<section class="pr-stage"><div class="pr-stage-content">
            <div class="pr-stage-meta"><div class="pr-meta-left"><span class="pr-meta-cat">Item Grid</span><span class="pr-meta-sep">›</span><span class="pr-meta-sub">Tap any number to jump</span></div><div class="pr-meta-count"><em>Q${PR.i + 1}</em><span>${PR.i + 1} / ${PR.items.length}</span></div></div>
            <div class="pr-key">${PR.items.map((_, i) => prBtn("go:" + i, (PR.flag[i] ? `${PR_SVG.flag} ` : "") + (i + 1), PR.ans[i] === undefined ? "" : "on")).join("")}</div>
          </div>${navFooter}</section>`;
        } else if (cards) {
          const cardRat = (it.q.r?.[it.q.a] || "").replace(/^\s*(correct|tama|tumpak)\s*[.:!-]\s*/i, "").trim();
          stageHtml = `<section class="pr-stage"><div class="pr-stage-content">
            <div class="pr-flip-wrap">
              <div class="pr-flipcard${PR.show ? " flipped" : ""}" data-pr="show" role="button" tabindex="0" aria-pressed="${PR.show}" aria-label="Flip flashcard">
                <div class="pr-face front">
                  ${prMetaHTML(it.q, curMarkedAns, "Card " + (PR.i + 1), PR.i, PR.items.length)}
                  <h1 class="pr-qhead">${esc(it.q.cardFront || it.q.q)}</h1>
                  <span class="pr-flip-cue">Tap card or press Space to flip</span>
                </div>
                <div class="pr-face back">
                  ${prMetaHTML(it.q, curMarkedAns, "Answer", PR.i, PR.items.length)}
                  <h2 class="pr-qhead">${esc(it.q.cardBack || it.q.o[it.q.a])}</h2>
                  ${it.q.kw ? `<p class="pr-why"><b>Keyword:</b> ${esc(it.q.kw)}</p>` : ""}
                  ${cardRat ? `<p class="pr-why">${esc(cardRat)}</p>` : ""}
                  <span class="pr-flip-cue">Tap card to flip back</span>
                </div>
              </div>
            </div>
          </div>${navFooter}</section>`;
        } else {
          const cleanRat = (it.q.r[it.q.a] || "").replace(/^\s*(correct|tama|tumpak)\s*[.:!-]\s*/i, "").trim();
          stageHtml = `<section class="pr-stage"><div class="pr-stage-content">
            ${prMetaHTML(it.q, curMarkedAns, "Q" + (PR.i + 1), PR.i, PR.items.length)}
            <h1 id="prQHead" class="pr-qhead${PR.brush ? " brush-on" : ""}" title="Right-click &amp; drag words to ${PR.pen === "ul" ? "underline" : "highlight"}">${prRenderWords(it.q.q, it.q.id)}</h1>
            <div class="pr-opts">${it.ord.map((o, k) => {
              const cls = [
                "pr-opt-unit",
                PR.pick === k ? "pick" : "",
                PR.x[k] ? "x" : "",
                PR.show && o === it.q.a ? "ok" : PR.show && PR.pick === k ? "bad" : "",
              ].filter(Boolean).join(" ");
              return `<div class="${cls}"><button type="button" class="pr-opt-main" data-pr="p:${k}"><span class="pr-opt-ltr">${"ABCD"[k]}</span><span class="pr-opt-txt">${esc(it.q.o[o])}</span></button><button type="button" class="pr-opt-x" data-pr="x:${k}" title="${PR.x[k] ? "Restore option" : "Cross out option"}" aria-label="${PR.x[k] ? "Restore option" : "Cross out option"}">${PR.x[k] ? PR_SVG.undo : PR_SVG.x}</button></div>`;
            }).join("")}</div>
            ${PR.show ? `<div class="pr-why-box"><div class="pr-why-head">${PR_SVG.check} <b>Correct Answer: ${"ABCD"[it.ord.indexOf(it.q.a)]}. ${esc(it.q.o[it.q.a])}</b></div>${it.q.kw ? `<p class="pr-why"><b>Keyword:</b> ${esc(it.q.kw)}</p>` : ""}${cleanRat ? `<p class="pr-why">${esc(cleanRat)}</p>` : ""}</div>` : ""}
          </div>${navFooter}</section>`;
        }

        const savedQNote = !end && it?.q ? (prNotesGet()[it.q.id] || "") : "";
        const padHtml = !end && PR.showPad && it ? `<div class="pr-note-box">
          <div class="pr-note-head">
            <b>Notes &amp; Formula Scratchpad</b>
            ${isMathSci ? `<button type="button" class="pr-tool-btn" data-pr="calc" aria-pressed="${PR.showCalc}">${PR_SVG.calc} ${PR.showCalc ? "Hide Sci Calc" : "Scientific Calculator"}</button>` : ""}
          </div>
          <div class="grid2">
            ${it.q ? `<label>Question Note (saved for this item)<textarea id="prQNote" placeholder="Add presenter note or explanation…" oninput="prSaveNote('${esc(it.q.id)}',this.value)">${esc(savedQNote)}</textarea></label>` : ""}
            <label>Formula / Scratchpad Notepad<textarea id="prPad" placeholder="Write formulas, steps, or solutions live on screen…" oninput="prSavePad(this.value)">${esc(PR.pad)}</textarea></label>
          </div>
        </div>` : "";

        const drillsMobStrip = !end && drills ? `<div class="pr-drills-strip"><span>${"♥".repeat(PR.lives)}${"♡".repeat(Math.max(0, 5 - PR.lives))} ${PR.lives}/5 Lives${PR.streak ? ` · Streak ${PR.streak}/3` : ""}</span><button type="button" class="pr-tool-btn" data-pr="pause" style="min-height:28px;padding:2px 9px;font-size:12px">${PR.paused ? PR_SVG.play : PR_SVG.pause} <em id="prTimeMob" style="font-style:normal">${prClock()}</em></button></div>` : "";
        const mockTimerCard = !end && mock ? `<div class="pr-mock-timer"><div><span>Mock Exam Time Remaining</span><br><b id="prTime">${prClock()}</b></div><button type="button" class="pr-exit-btn" data-pr="pause" style="border-color:rgba(255,255,255,0.24);background:rgba(255,255,255,0.1);color:#fff">${PR.paused ? PR_SVG.play : PR_SVG.pause} ${PR.paused ? "Resume" : "Pause"}</button></div>` : "";

        const footerDock = end ? "" : isMnem
          ? `<footer class="pr-bottom"><div class="pr-tools" role="toolbar" aria-label="Mnemonics presenter tools">
              <div class="pr-tool-grp" role="group" aria-label="Theme">
                ${[["navy", "Navy Gold"], ["minimal", "Minimal"], ["bw", "B&W"]].map(([v, l]) => `<button type="button" class="pr-tool-btn" data-pr="mnemtheme:${v}" aria-pressed="${PR.mnemTheme === v}">${l}</button>`).join("")}
              </div>
              <span class="pr-tool-sep" role="separator" aria-orientation="vertical"></span>
              <div class="pr-tool-grp" role="group" aria-label="Controls">
                <button type="button" class="pr-tool-btn" data-pr="mnemquiz" aria-pressed="${!!PR.mnemQuiz}">Quiz Me</button>
                <button type="button" class="pr-tool-btn" data-pr="pad" aria-pressed="${PR.showPad}">${PR_SVG.note} Notepad</button>
                <button type="button" class="pr-tool-btn" data-pr="new">Change Deck</button>
              </div>
            </div></footer>`
          : `<footer class="pr-bottom"><div class="pr-tools" role="toolbar" aria-label="Presenter tools">
          ${!cards ? `<div class="pr-tool-grp" role="group" aria-label="Annotate">
            <button type="button" class="pr-tool-btn pen-hl${!PR.brush && PR.pen === "hl" ? " pen-ready" : ""}" data-pr="pen:hl" aria-pressed="${PR.brush === "hl"}" title="Click to toggle Highlight brush · Right-click &amp; drag question anytime">${PR_SVG.hl} Highlight</button>
            <button type="button" class="pr-tool-btn pen-ul${!PR.brush && PR.pen === "ul" ? " pen-ready" : ""}" data-pr="pen:ul" aria-pressed="${PR.brush === "ul"}" title="Click to toggle Underline brush · Right-click &amp; drag question anytime">${PR_SVG.ul} Underline</button>
            <button type="button" class="pr-tool-btn pen-clr" data-pr="pen:clear" title="Clear question marks"${hasMarks ? "" : " hidden"}>${PR_SVG.x}</button>
            ${isTf ? "" : `<button type="button" class="pr-tool-btn" data-pr="xmode" aria-pressed="${PR.crossMode}" title="Toggle option cross-out mode">${PR_SVG.scissors} Cross-out</button>`}
          </div><span class="pr-tool-sep" role="separator" aria-orientation="vertical"></span>` : ""}
          <div class="pr-tool-grp" role="group" aria-label="Solve">
            <button type="button" class="pr-tool-btn" data-pr="pad" aria-pressed="${PR.showPad}">${PR_SVG.note} Notepad</button>
            ${isMathSci ? `<button type="button" class="pr-tool-btn" data-pr="calc" aria-pressed="${PR.showCalc}">${PR_SVG.calc} Sci Calc</button>` : ""}
          </div>
          <span class="pr-tool-sep" role="separator" aria-orientation="vertical"></span>
          <div class="pr-tool-grp" role="group" aria-label="Session">
            <button type="button" class="pr-tool-btn" data-pr="markq" aria-pressed="${curMarkedAns}">${PR_SVG.check} ${curMarkedAns ? "Done" : "Mark Done"}</button>
            ${mock ? `<button type="button" class="pr-tool-btn" data-pr="flag" aria-pressed="${!!PR.flag[PR.i]}">${PR_SVG.flag} Flag</button><button type="button" class="pr-tool-btn" data-pr="grid" aria-pressed="${!!PR.grid}">Grid</button><button type="button" class="pr-tool-btn" data-pr="submit">Submit</button>` : ""}
            ${cards ? `<button type="button" class="pr-tool-btn" data-pr="again">Again later</button>` : ""}
          </div>
        </div></footer>`;

        const pctDone = PR.items.length ? Math.round((Math.min(PR.i + 1, PR.items.length) / PR.items.length) * 100) : 0;
        el.innerHTML = `${top}<div class="progressbar pr-prog"><i style="width:${end ? 100 : pctDone}%"></i></div>
          <div class="pr-body${isDocked ? " has-dock" : ""}">
            ${drillsMobStrip}${mockTimerCard}
            <div class="pr-stage-split${isDocked ? " docked" : ""}${isDocked && PR.calc.min ? " dock-min" : ""}" style="--pr-dock-w:${PR.calc.dockW || 348}px">
              <div class="pr-stage-col">${stageHtml}${padHtml}</div>
              ${isDocked ? prCalcHTML(true) : ""}
            </div>
          </div>
          ${footerDock}
          ${isMathSci && PR.showCalc && !isDocked ? prCalcHTML(false) : ""}`;
        if (!end && isMnem && window.renderMnemCanvas) {
          const cv = el.querySelector("#prMnemCanvas");
          if (cv) window.renderMnemCanvas(cv, PR.items, PR.i, { view: "single", theme: PR.mnemTheme || "navy", quizMe: !!PR.mnemQuiz, revealed: !!PR.show, ratio: "card" });
        }
        if (!end && !cards && !isMnem && !(mock && PR.grid) && it?.q) prWireQMark(el.querySelector("#prQHead"), it.q.id);
        if (isMathSci && PR.showCalc) prCalcWire(el);
      }
      function prRun() {
        clearInterval(PR.timer);
        PR.timer = setInterval(() => {
          if (PR.paused || PR.i >= PR.items.length) return;
          if (--PR.left <= 0) { clearInterval(PR.timer); PR.left = 0; if (PR.mode === "mock") return prGo(PR.items.length); PR.show = true; return prDraw(); }
          const t = prClock();
          const e = $("#prTime"); if (e) e.textContent = t;
          const m = $("#prTimeMob"); if (m) m.textContent = t;
        }, 1000);
      }
      function prGo(i) {
        TTS.stop();
        PR.i = Math.max(0, Math.min(PR.items.length, i)); PR.show = false; PR.grid = false; PR.x = {}; PR.pick = PR.ans[PR.i] ?? null;
        if (PR.mode === "drills" && PR.i < PR.items.length) { PR.left = PR.sec; PR.paused = false; prRun(); }
        else if (PR.i >= PR.items.length) clearInterval(PR.timer);
        prDraw();
      }
      async function prGenerate() {
        if (PR.mode === "mnemonics") {
          prEl().querySelector(".pr-body").innerHTML = skelHTML("Loading mnemonics…");
          const cards = window.MnemBank ? await window.MnemBank.loadFiltered("*", PR.mnemDeck || "*", "*", "") : [];
          if (!cards.length) { toast("No mnemonic cards found."); return prDraw(); }
          PR.items = PR.shuffleOpts ? shuffle(cards) : cards.slice();
          PR.ans = {}; PR.flag = {}; PR.marks = {}; PR.show = false; PR.showPad = false; PR.showCalc = false;
          return prGo(0);
        }
        const done = prDoneGet(), doneCat = new Set(done.cat || []), doneGrp = new Set(done.grp || []), doneKey = new Set(done.key || []);
        const ansSet = new Set(prAnsGet());
        let tps = prTopics().filter((x) => !PR.grps.length || PR.grps.includes(prGroup(x)));
        if (PR.hideDone) {
          const fresh = tps.filter((x) => !doneCat.has(x.cat) && !doneGrp.has(prGroup(x)) && !doneKey.has(x.key));
          if (fresh.length) tps = fresh;
        }
        const needN = PR.n === 0 ? 99999 : PR.n;
        const keys = PR.keys.length ? PR.keys : PR.grps.length ? tps.map((x) => x.key) : PR.n === 0 ? tps.map((x) => x.key) : shuffle(tps.map((x) => x.key)).slice(0, Math.max(CFG.randomTopics, Math.ceil(needN / 5)));
        prEl().querySelector(".pr-body").innerHTML = skelHTML("Loading questions…");
        try {
          await Bank.loadMany(keys);
          const lv = PR.mode === "cards" ? "LOTS" : PR.mode === "tf" ? "ALL" : PR.lv;
          let pool = keys.flatMap((k) => Bank.cache[k] || []).filter((q) => lv === "ALL" || q.lv === lv);
          if (PR.mode === "tf") {
            const nativeTf = pool.filter((q) => q.tf && q.tf.stmt);
            if (nativeTf.length) pool = nativeTf;
          }
          if (PR.hideDone) {
            const unans = pool.filter((q) => !ansSet.has(q.id));
            if (unans.length) pool = unans;
          }
          const qs = ((PR.mode === "cards" || PR.mode === "tf") && !PR.shuffleOpts ? pool.slice() : shuffle(pool)).slice(0, needN);
          if (!qs.length) { toast("No questions match. Change the topic or reset Done."); return prDraw(); }
          PR.items = PR.mode === "tf" ? qs.map((q) => ({ q, tf: getTfObj(q), ord: [0, 1] })) : qs.map((q) => makeItem(q, PR.shuffleOpts));
          PR.usedKeys = keys; PR.ans = {}; PR.flag = {}; PR.marks = {}; PR.brush = null; PR.paused = false; PR.left = 0; PR.lives = 5; PR.streak = 0; PR.crossMode = false; PR.showPad = false; PR.showCalc = false; PR.calc.min = false; PR.calc.max = false;
          if (PR.mode === "mock") { PR.left = Math.round(CFG.mock.minutes * 60 * qs.length / CFG.mock.items); prRun(); }
          prGo(0);
        } catch (_) { toast("Couldn't load questions. Check your connection and try again."); prDraw(); }
      }
      function prAct(v) {
        const [cmd, a, ...rest] = v.split(":");
        if (cmd === "mnemtheme") { PR.mnemTheme = a || "navy"; return prDraw(); }
        if (cmd === "mnemquiz") { PR.mnemQuiz = !PR.mnemQuiz; PR.show = false; return prDraw(); }
        if (cmd === "pen") {
          const it = PR.items[PR.i];
          if (a === "clear") { if (it?.q) delete PR.marks[it.q.id]; return prDraw(); }
          PR.pen = a;
          PR.brush = PR.brush === a ? null : a;
          return prDraw();
        }
        if (cmd === "set") {
          PR[a] = rest.join(":");
          if (a === "cat") { PR.grps = []; PR.keys = []; PR.q.grps = ""; PR.q.keys = ""; }
          if (a === "mode") PR.n = { practice: 20, drills: 10, mock: 150, tf: 20, mnemonics: 20, cards: 20 }[PR.mode] || 20;
          const top = prEl().querySelector(".pr-body").scrollTop; prDraw(); prEl().querySelector(".pr-body").scrollTop = top; return;
        }
        if (cmd === "tog") {
          const val = rest.join(":");
          if (val === "") { PR[a] = []; if (a === "grps") { PR.keys = []; PR.q.keys = ""; } }
          else {
            const arr = PR[a];
            const idx = arr.indexOf(val);
            if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
            if (a === "grps") {
              const validKeys = new Set(prTopics().filter((x) => PR.grps.includes(prGroup(x))).map((x) => x.key));
              PR.keys = PR.keys.filter((k) => validKeys.has(k));
            }
          }
          const top = prEl().querySelector(".pr-body").scrollTop; prDraw(); prEl().querySelector(".pr-body").scrollTop = top; return;
        }
        if (cmd === "togshufopts") { PR.shuffleOpts = !PR.shuffleOpts; return prDraw(); }
        if (cmd === "toghidedone") { PR.hideDone = !PR.hideDone; return prDraw(); }
        if (cmd === "markdone") {
          const d = prDoneGet();
          if (PR.keys.length) d.key = [...new Set([...(d.key || []), ...PR.keys])];
          else if (PR.grps.length) d.grp = [...new Set([...(d.grp || []), ...PR.grps])];
          else if (PR.cat && PR.cat !== "*") d.cat = [...new Set([...(d.cat || []), PR.cat])];
          else return toast("Select a category, topic, or subtopic first.");
          prDoneSave(d); toast("Marked as Done!"); return prDraw();
        }
        if (cmd === "marksetdone") {
          const d = prDoneGet();
          if (PR.keys.length) d.key = [...new Set([...(d.key || []), ...PR.keys])];
          else if (PR.grps.length) d.grp = [...new Set([...(d.grp || []), ...PR.grps])];
          else if (PR.usedKeys.length) d.key = [...new Set([...(d.key || []), ...PR.usedKeys])];
          else if (PR.cat && PR.cat !== "*") d.cat = [...new Set([...(d.cat || []), PR.cat])];
          prDoneSave(d); toast("Set marked as Done and will not repeat."); return prDraw();
        }
        if (cmd === "resetdone") { prDoneSave({ cat: [], grp: [], key: [] }); toast("Done markers reset!"); return prDraw(); }
        if (cmd === "resetans") { prAnsSave([]); toast("Answered question history reset!"); return prDraw(); }
        if (cmd === "markq") {
          const it = PR.items[PR.i]; if (!it) return;
          const arr = prAnsGet(), idx = arr.indexOf(it.q.id);
          if (idx >= 0) { arr.splice(idx, 1); toast("Removed answered mark."); }
          else { arr.push(it.q.id); toast("Marked as answered (won't repeat)."); }
          prAnsSave(arr); return prDraw();
        }
        if (cmd === "pad") { PR.showPad = !PR.showPad; return prDraw(); }
        if (cmd === "calc") { PR.showCalc = !PR.showCalc; if (PR.showCalc) PR.calc.min = false; return prDraw(); }
        if (cmd === "skip") return prGo(PR.i + 1);
        if (cmd === "zoom") { PR.scale = Math.max(0.8, Math.min(1.4, Math.round(((PR.scale || 1) + Number(a)) * 10) / 10)); return prDraw(); }
        if (cmd === "exit") return closePresent();
        if (cmd === "theme") { A.theme(); return prDraw(); }
        if (cmd === "full") { const el = prEl(); if (document.fullscreenElement) return document.exitFullscreen(); return el.requestFullscreen ? el.requestFullscreen().catch(() => toast("Full screen was blocked.")) : toast("This browser can't go full screen. Try adding the app to your Home Screen."); }
        if (cmd === "gen") return prGenerate();
        if (cmd === "new") { TTS.stop(); clearInterval(PR.timer); PR.items = []; return prDraw(); }
        if (cmd === "xmode") { PR.crossMode = !PR.crossMode; return prDraw(); }
        if (cmd === "hint") {
          const it = PR.items[PR.i]; if (!it) return;
          const wrong = [0, 1, 2, 3].filter((k) => it.ord[k] !== it.q.a && !PR.x[k]);
          if (wrong.length) { PR.x[wrong[Math.floor(Math.random() * wrong.length)]] = true; prDraw(); }
          return;
        }
        if (cmd === "shuf") {
          if (PR.items.length <= 1 || PR.i >= PR.items.length) return;
          const o = shufOrder(PR.i, PR.items.length);
          PR.items = reorder(PR.items, o);
          toast("Remaining items shuffled.");
          return prDraw();
        }
        if (cmd === "p") {
          const k = Number(a);
          if (PR.mode === "tf") { PR.pick = k; PR.ans[PR.i] = k; PR.show = true; return prDraw(); }
          if (PR.crossMode) { PR.x[k] = !PR.x[k]; if (PR.pick === k) { PR.pick = null; delete PR.ans[PR.i]; } return prDraw(); }
          const firstTry = PR.ans[PR.i] === undefined;
          PR.pick = k; PR.ans[PR.i] = k; delete PR.x[k];
          const it = PR.items[PR.i], ok = it && it.ord[k] === it.q.a;
          if (PR.mode === "practice" || PR.mode === "drills") {
            PR.show = true;
            if (PR.mode === "drills" && firstTry) {
              if (ok) {
                PR.streak = (PR.streak || 0) + 1;
                if (PR.streak >= 3) {
                  PR.streak = 0;
                  if (PR.lives < 5) { PR.lives++; toast("3-streak! +1 ♥ restored!"); }
                }
              } else {
                PR.streak = 0;
                PR.lives = Math.max(0, PR.lives - 1);
                if (PR.lives === 0) return prGo(PR.items.length);
              }
            }
          }
          return prDraw();
        }
        if (cmd === "x") { const k = Number(a); PR.x[k] = !PR.x[k]; if (PR.pick === k) { PR.pick = null; delete PR.ans[PR.i]; } return prDraw(); }
        if (cmd === "show") {
          if (PR.mode === "mock") return;
          PR.show = !PR.show;
          if (PR.mode === "cards") {
            const fc = prEl()?.querySelector(".pr-flipcard");
            if (fc) { fc.classList.toggle("flipped", PR.show); fc.setAttribute("aria-pressed", String(PR.show)); const sb = prEl()?.querySelector('[data-pr="show"].pr-reveal'); if (sb) sb.innerHTML = `${PR_SVG.eye} ${PR.show ? "Show Front" : "Flip Card"}`; return; }
          }
          prDraw(); return;
        }
        if (cmd === "sec") { PR.sec = Math.max(5, Math.min(180, Number(a) || 30)); return prDraw(); }
        if (cmd === "kbhelp") {
          return modal("Presentation Shortcuts", `<div class="pr-kb-grid">
            <div class="pr-kb-item"><span>Select Option A–D</span><span><kbd>A</kbd>–<kbd>D</kbd> / <kbd>1</kbd>–<kbd>4</kbd></span></div>
            <div class="pr-kb-item"><span>Reveal Answer / Flip Card</span><kbd>Space</kbd></div>
            <div class="pr-kb-item"><span>Next / Previous Item</span><span><kbd>→</kbd> / <kbd>←</kbd></span></div>
            <div class="pr-kb-item"><span>Toggle Cross-Out Mode</span><kbd>X</kbd></div>
            <div class="pr-kb-item"><span>Show This Shortcuts Guide</span><kbd>?</kbd></div>
            <div class="pr-kb-item"><span>Close Calc / Exit Slide</span><kbd>Esc</kbd></div>
          </div><button type="button" class="btn primary" data-act="mclose">Close</button>`);
        }
        if (cmd === "recappng") {
          const total = PR.items.length || 1, sc = prScore(), p = pct(sc, total);
          const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1080;
          const ctx = cv.getContext("2d"), cx = 540;
          const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
          bg.addColorStop(0, "#0A1128"); bg.addColorStop(1, "#142454");
          ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1080);
          ctx.strokeStyle = "rgba(250,204,21,0.5)"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.roundRect(36, 36, 1008, 1008, 36); ctx.stroke();
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = "#FACC15"; ctx.beginPath(); ctx.roundRect(cx - 210, 88, 420, 74, 37); ctx.fill();
          ctx.fillStyle = "#0F1B3D"; ctx.font = "900 36px Inter, system-ui, sans-serif";
          ctx.fillText("TARA-LETS! LIVE RECAP", cx, 126);
          ctx.fillStyle = "#CBD5E1"; ctx.font = "700 30px Inter, system-ui, sans-serif";
          const catLbl = PR.cat === "*" ? "All Categories" : Bank.catName(PR.cat);
          ctx.fillText(`${prModeName[PR.mode] || "Live Drill"}  •  ${catLbl}  •  ${dayKey()}`, cx, 214);
          ctx.fillStyle = "#17295C"; ctx.strokeStyle = "#3553A6"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(92, 274, 896, 520, 32); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#FACC15"; ctx.font = "900 220px Inter, system-ui, sans-serif";
          ctx.fillText(`${p}%`, cx, 470);
          ctx.fillStyle = "#FFFFFF"; ctx.font = "800 46px Inter, system-ui, sans-serif";
          ctx.fillText(`Class Score: ${sc} / ${total} Correct`, cx, 636);
          const missedN = Math.max(0, Object.keys(PR.ans).length - sc);
          ctx.fillStyle = "#94A3B8"; ctx.font = "700 30px Inter, system-ui, sans-serif";
          ctx.fillText(`${Object.keys(PR.ans).length} Answered  •  ${missedN} Missed`, cx, 718);
          ctx.fillStyle = "#FACC15"; ctx.font = "800 34px Inter, system-ui, sans-serif";
          ctx.fillText("Review again anytime at tara-lets.online", cx, 888);
          ctx.fillStyle = "#94A3B8"; ctx.font = "700 26px Inter, system-ui, sans-serif";
          ctx.fillText("By Sir JC • LET Board Exam Reviewer", cx, 948);
          downloadCanvasPng(cv, `tara-lets-live-recap-${dayKey()}.png`);
          return;
        }
        if (cmd === "pause") { PR.paused = !PR.paused; return prDraw(); }
        if (cmd === "flag") { PR.flag[PR.i] = !PR.flag[PR.i]; return prDraw(); }
        if (cmd === "grid") { PR.grid = !PR.grid; return prDraw(); }
        if (cmd === "submit") { if (confirm("Submit and show the score?")) prGo(PR.items.length); return; }
        if (cmd === "again") { PR.items.push(PR.items[PR.i]); return prGo(PR.i + 1); }
        if (cmd === "go") return prGo(Number(a));
        prGo(PR.i + (cmd === "next" ? 1 : -1));
      }
      function prKey(e) {
        if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
        if (e.key === "Escape") { if (PR.showCalc) { PR.showCalc = false; return prDraw(); } return closePresent(); }
        if (e.key === "?") { e.preventDefault(); return prAct("kbhelp"); }
        if (!PR.items.length) return;
        const k = e.key.toLowerCase();
        if (PR.mode === "tf" && PR.i < PR.items.length) {
          if (k === "t" || k === "1") { e.preventDefault(); return prAct("p:1"); }
          if (k === "f" || k === "2") { e.preventDefault(); return prAct("p:0"); }
        }
        if (k === "x" && PR.mode !== "cards" && PR.mode !== "tf" && PR.mode !== "mnemonics" && PR.i < PR.items.length) { e.preventDefault(); return prAct("xmode"); }
        const optIdx = "1234".indexOf(k) >= 0 ? "1234".indexOf(k) : "abcd".indexOf(k);
        if (optIdx >= 0 && PR.mode !== "cards" && PR.mode !== "tf" && PR.mode !== "mnemonics" && PR.i < PR.items.length) { e.preventDefault(); return prAct("p:" + optIdx); }
        const v = { ArrowRight: "next", PageDown: "next", ArrowLeft: "prev", PageUp: "prev", " ": "show" }[e.key];
        if (v) { e.preventDefault(); prAct(v); }
      }
      A.present = () => {
        if (!Cloud.admin) return toast("Admins only.");
        closePresent();
        const el = document.createElement("div"); el.id = "present";
        el.onclick = (e) => { const b = e.target.closest("[data-pr]"); if (b) { e.stopPropagation(); b.blur(); prAct(b.dataset.pr); } };
        el.onchange = (e) => { const c = e.target.closest("[data-prchk]"); if (c) PR[c.dataset.prchk] = !!c.checked; };
        el.oninput = (e) => {
          const t = e.target, d = t.dataset;
          if (d.q) { PR.q[d.q] = t.value; prFilter(t); }
          else if (d.num) PR[d.num] = Math.max(1, Math.min(300, Number(t.value) || 1));
          else if ("scroll" in d) { const bar = t.closest(".slider-bar"); const l = bar ? bar.previousElementSibling : t.previousElementSibling; if (l) l.scrollTop = (l.scrollHeight - l.clientHeight) * t.value / 100; }
        };
        el.onfullscreenchange = prDraw;
        document.body.appendChild(el); document.body.style.overflow = "hidden"; document.addEventListener("keydown", prKey);
        PR.items = []; prDraw();
      };
      A.adside = () => { AD.sideOpen = !AD.sideOpen; rerender(); };
      A.adtab = (el) => { AD.tab = el.dataset.v; AD.sideOpen = false; rerender(); if ((AD.tab === "access" || AD.tab === "crm") && AD.rows && !AD.accBusy) A.adcheckreq(); };
      /* Reads a whole collection in pages, so nothing is cut off */
      async function fetchAll(name, ...filters) {
        const { F, db } = Cloud.fb, out = [];
        let after = null;
        for (;;) {
          const snap = await F.getDocs(F.query(F.collection(db, name), ...filters, ...(after ? [F.startAfter(after)] : []), F.limit(1000)));
          out.push(...snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          if (snap.docs.length < 1000) return out;
          after = snap.docs[snap.docs.length - 1];
        }
      }
      /* Students load fresh on Refresh (or every 10 min); incremental fallback never hides new accounts. */
      async function loadStudents(forceFull = false) {
        const { F } = Cloud.fb, ttl = 10 * 60 * 1000, saved = forceFull ? null : await IDB.get("admin_stats").catch(() => null);
        const fresh = !forceFull && saved && saved.uid === Cloud.uid && Date.now() - saved.full < ttl && Array.isArray(saved.rows) && saved.rows.length;
        let rows, full = Date.now();
        if (fresh) {
          try {
            const since = Math.max(0, saved.rows.reduce((m, r) => Math.max(m, Math.min(r.last || 0, Date.now())), 0) - 864e5);
            const map = new Map(saved.rows.map((r) => [r.id, r]));
            (await fetchAll("stats", F.where("last", ">", since), F.orderBy("last"))).forEach((r) => map.set(r.id, r));
            rows = [...map.values()]; full = saved.full;
          } catch (_) {
            rows = await fetchAll("stats");
          }
        } else {
          rows = await fetchAll("stats");
        }
        IDB.set("admin_stats", { uid: Cloud.uid, full, rows });
        return rows;
      }
      const capNote = (n) => (n > 100 ? `<p class="muted">Showing the first 100 of ${n}.</p>` : "");
      A.adload = async (el) => {
        const forceFull = !!(el && el.dataset && el.dataset.force === "1");
        AD.busy = true; rerender();
        try {
          const { F, db } = Cloud.fb;
          const safeAll = (col) => fetchAll(col).catch(() => []);
          const [statsRows, acc, reqs, reps, pays, mutes, lbRows, blks, errs, logs] = await Promise.all([
            loadStudents(forceFull),
            safeAll("userAccess"),
            safeAll("accessRequests"),
            safeAll("reports"),
            safeAll("payments"),
            safeAll("muted"),
            safeAll("leaderboard"),
            safeAll("blocked"),
            safeAll("errors"),
            safeAll("adminLogs"),
            loadAdminBadges(true),
          ]);
          const byId = new Map(statsRows.map((r) => [r.id, r]));
          const upsert = (uid, patch) => {
            if (!uid) return;
            const cur = byId.get(uid);
            if (!cur) {
              byId.set(uid, { id: uid, name: patch.name || "", email: patch.email || "", a: patch.a || 0, c: patch.c || 0, streak: patch.streak || 0, createdAt: patch.createdAt || patch.last || 0, lastLogin: patch.lastLogin || patch.last || 0, last: patch.last || 0, top: {}, miss: {}, mocks: [] });
            } else {
              if (!cur.name && patch.name) cur.name = patch.name;
              if (!cur.email && patch.email) cur.email = patch.email;
              if (!cur.last && patch.last) cur.last = patch.last;
              if (!cur.createdAt && patch.createdAt) cur.createdAt = patch.createdAt;
            }
          };
          reqs.forEach((r) => upsert(r.uid || r.id, { name: r.name, email: r.email, last: r.at || 0, createdAt: r.at || 0 }));
          pays.forEach((p) => upsert(p.id, { name: p.name, email: p.email, last: p.at || 0, createdAt: p.at || 0 }));
          lbRows.forEach((l) => upsert(l.id, { name: l.name, a: l.a || 0, c: l.c || 0, streak: l.streak || 0 }));
          acc.forEach((a) => upsert(a.id, { last: a.updatedAt || 0 }));
          AD.rows = [...byId.values()];
          AD.access = {}; AD.crmMeta = {};
          acc.forEach((d) => {
            AD.access[d.id] = !!d.engMajorUnlocked;
            if (d.crmStage || d.crmNote || d.crmUpdatedAt) AD.crmMeta[d.id] = { stage: d.crmStage || "", note: d.crmNote || "", at: d.crmUpdatedAt || d.updatedAt || 0 };
          });
          AD.blocked = {}; blks.forEach((b) => { AD.blocked[b.id] = b; });
          AD.requests = reqs.sort((a, b) => (b.at || 0) - (a.at || 0));
          AD.reports = reps.sort((a, b) => (b.at || 0) - (a.at || 0));
          AD.errors = errs.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 100);
          AD.logs = logs.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 100);
          AD.payments = pays;
          AD.muted = mutes;
          const pc = await F.getDoc(F.doc(db, "config", "premium")).catch(() => null);
          AD.premium = pc?.exists() ? pc.data().files || {} : {};
          const misses = {};
          AD.rows.forEach((r) => Object.entries(r.miss || {}).forEach(([q, n]) => { misses[q] = (misses[q] || 0) + n; }));
          const miss = [...new Set([...Object.keys(misses).sort((a, b) => misses[b] - misses[a]).slice(0, 10), ...AD.reports.filter((r) => r.status !== "resolved").slice(0, 100).map((r) => r.qid)])];
          AD.qmap = Object.fromEntries((await Bank.byIds(miss).catch(() => [])).map((q) => [q.id, q]));
          AD.lastSync = Date.now();
          if (forceFull) toast(`Loaded ${AD.rows.length} students from live database.`);
        } catch (e) { toast("Could not refresh admin data. Check your connection and try again."); }
        AD.busy = false; rerender();
      };

      window.adFilterList = (inp, listId, slId) => {
        const q = (inp.value || "").trim().toLowerCase(), box = $("#" + listId), sl = $("#" + slId);
        if (!box) return;
        let vis = 0;
        [...box.children].forEach((el) => {
          const hit = !q || el.textContent.toLowerCase().includes(q);
          el.hidden = !hit;
          if (hit) vis++;
        });
        box.scrollTop = 0;
        if (sl) sl.value = 0;
        const cnt = $("#" + listId + "Cnt");
        if (cnt) cnt.textContent = `${vis} shown`;
      };
      const adOverview = () => {
        if (!AD.rows) return `<div class="card center"><button class="btn primary" data-act="adload">Load admin data</button></div>`;
        const R = AD.rows, wk = Date.now() - 7 * 864e5, act = R.filter((r) => r.last > wk).length, a = R.reduce((s, r) => s + (r.a || 0), 0), c = R.reduce((s, r) => s + (r.c || 0), 0);
        const unlockedN = Object.values(AD.access).filter(Boolean).length;
        const tAgg = {}, mAgg = {};
        R.forEach((r) => {
          for (const [k, [ta, tc]] of Object.entries(r.top || {})) { tAgg[k] = tAgg[k] || [0, 0]; tAgg[k][0] += ta; tAgg[k][1] += tc; }
          for (const [qid, cnt] of Object.entries(r.miss || {})) mAgg[qid] = (mAgg[qid] || 0) + cnt;
        });
        const weakT = Object.entries(tAgg).filter(([, [ta]]) => ta >= 5).sort((x, y) => pct(x[1][1], x[1][0]) - pct(y[1][1], y[1][0])).slice(0, 40);
        const topMiss = Object.entries(mAgg).sort((x, y) => y[1] - x[1]).slice(0, 50);
        return `<div class="ad-kpi"><div><b>${R.length}</b><span>Students</span></div><div><b>${act}</b><span>Active (7d)</span></div><div><b>${pct(c, a)}%</b><span>Avg accuracy</span></div><div><b>${unlockedN}</b><span>EngMajor Unlocked</span></div></div>
          <div class="journey-grid ad-grid">
            <section class="card ad-panel">
              <div class="ad-panel-h"><div><h3>Hardest Topics (class-wide)</h3><p class="muted ad-sub">Lowest accuracy first · search or slide to browse</p></div><span id="adHardListCnt" class="chip sm">${weakT.length} shown</span></div>
              ${weakT.length ? `<input type="search" class="subtopic-search" placeholder="Search hardest topics…" aria-label="Search hardest topics" oninput="adFilterList(this,'adHardList','adHardSl')"><ol id="adHardList" class="ad-list ad-scroll" data-pscroll="adHardSl">${weakT.map(([k, [ta, tc]], idx) => { const p = pct(tc, ta), low = p < CFG.passingScore; return `<li><span class="ad-rank">${idx + 1}</span><span class="ad-name" title="${esc(Bank.label(k))}">${esc(Bank.label(k))}<small>${tc}/${ta} correct · ${ta} answers</small></span><span class="chip sm ${low ? "bad" : "ok"}">${p}%</span><i class="${low ? "low" : ""}" style="--w:${p}%"></i></li>`; }).join("")}</ol>${weakT.length > 4 ? `<div class="slider-bar"><span>1</span><input id="adHardSl" type="range" min="0" max="100" value="0" data-pslider="adHardList" aria-label="Scroll hardest topics"><span>${weakT.length}</span></div>` : ""}` : `<div class="empty-state"><p>${t("none_yet")}</p></div>`}
            </section>
            <section class="card ad-panel">
              <div class="ad-panel-h"><div><h3>Most Missed Questions</h3><p class="muted ad-sub">Search or slide · tap any row to inspect ID &amp; key</p></div><span id="adMissListCnt" class="chip sm">${topMiss.length} shown</span></div>
              ${topMiss.length ? `<input type="search" class="subtopic-search" placeholder="Search missed questions or ID…" aria-label="Search missed questions" oninput="adFilterList(this,'adMissList','adMissSl')"><div id="adMissList" class="ad-miss-list ad-scroll" data-pscroll="adMissSl">${topMiss.map(([qid, cnt], idx) => `<details class="ad-miss"><summary><span class="ad-rank">${idx + 1}</span><span class="ad-miss-q">${esc(AD.qmap?.[qid]?.q || qid)}</span><b class="ad-miss-cnt">${cnt}×</b></summary><div class="ad-miss-body"><div class="ad-miss-id"><span class="muted">ID:</span> <code>${esc(qid)}</code></div>${AD.qmap?.[qid] ? `<p class="okc m0"><b>Key:</b> ${esc(AD.qmap[qid].o[AD.qmap[qid].a])}</p>` : ""}</div></details>`).join("")}</div>${topMiss.length > 4 ? `<div class="slider-bar"><span>1</span><input id="adMissSl" type="range" min="0" max="100" value="0" data-pslider="adMissList" aria-label="Scroll missed questions"><span>${topMiss.length}</span></div>` : ""}` : `<div class="empty-state"><p>${t("none_yet")}</p></div>`}
            </section>
          </div>`;
      };

      const adStuListHTML = () => {
        const q = (AD.q || "").trim().toLowerCase();
        const terms = q ? q.split(/\s+/).filter(Boolean) : [];
        const filtered = (AD.rows || []).filter((r) => {
          if (!terms.length) return true;
          const planLbl = AD.blocked[r.id] ? "blocked" : AD.access[r.id] ? "engmajor paid 50" : "free";
          const hay = [r.name, r.email, r.id, planLbl].join(" ").toLowerCase();
          return terms.every((w) => hay.includes(w));
        });
        filtered.sort((a, b) => AD.sort === "a" ? (b.a || 0) - (a.a || 0) : AD.sort === "acc" ? pct(b.c, b.a) - pct(a.c, a.a) : AD.sort === "streak" ? (b.streak || 0) - (a.streak || 0) : (b.lastLogin || b.last || 0) - (a.lastLogin || a.last || 0));
        const pageSize = 50, pages = Math.max(1, Math.ceil(filtered.length / pageSize)), pg = Math.min(AD.page, pages - 1);
        const slice = filtered.slice(pg * pageSize, (pg + 1) * pageSize);
        const act7 = filtered.filter((r) => (r.lastLogin || r.last || 0) > Date.now() - 7 * 864e5).length;
        const below = filtered.filter((r) => r.a && pct(r.c, r.a) < CFG.passingScore).length;
        const blkN = Object.keys(AD.blocked || {}).length;
        return {
          summary: `<span class="chip sm">${filtered.length} users</span><span class="chip sm ok">${act7} active (7d)</span><span class="chip sm ${below ? "bad" : ""}">${below} below ${CFG.passingScore}%</span>${blkN ? `<span class="chip sm bad">${blkN} blocked</span>` : ""}`,
          cards: slice.length ? `<div class="ad-stu-grid">${slice.map((r) => {
            const on = !!AD.access[r.id], blk = !!AD.blocked[r.id], acc = r.a ? pct(r.c, r.a) : null;
            const req = (AD.requests || []).find((x) => x.id === r.id);
            const planChip = blk ? `<span class="chip sm bad">Blocked</span>` : on ? `<span class="chip sm ok">EngMajor ₱50</span>` : req?.status === "pending" ? `<span class="chip sm">Pending ₱50</span>` : `<span class="chip sm">Free Plan</span>`;
            const joined = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—";
            const lastIn = (r.lastLogin || r.last) ? new Date(r.lastLogin || r.last).toLocaleDateString() : "—";
            const bdg = renderAdminBadges(r.id);
            return `<article class="ad-stu-card">
              <div class="ad-stu-top">
                <div class="ad-stu-id"><button class="link" data-act="adstudent" data-uid="${esc(r.id)}">${esc(r.name || "Unnamed User")}</button><small>${esc(r.email || "No email")}</small><small><code>${esc(r.id)}</code></small>${bdg ? `<div class="adm-badges-wrap">${bdg}</div>` : ""}</div>
                <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">${planChip}<span class="chip sm ${acc === null ? "" : acc < CFG.passingScore ? "bad" : "ok"}">${acc === null ? "—" : acc + "%"}</span></div>
              </div>
              <div class="ad-stu-metrics"><div><b>${joined}</b><span>Signed Up</span></div><div><b>${lastIn}</b><span>Last Login</span></div><div><b>${r.a || 0} · ${r.streak || 0}d</b><span>Items · Streak</span></div></div>
              <div class="ad-stu-acts">
                <button class="btn sm tonal" data-act="adstudent" data-uid="${esc(r.id)}">View As</button>
                <button class="btn sm${on ? " on" : ""}" data-act="adtoggle" data-uid="${esc(r.id)}">${on ? ico("unlock", "sm") + " Paid" : ico("lock", "sm") + " Unlock"}</button>
                ${r.email ? `<button class="btn sm" data-act="adresetpw" data-email="${esc(r.email)}" data-uid="${esc(r.id)}">Reset PW</button>` : ""}
                ${on ? `<button class="btn sm bad" data-act="adrefund" data-uid="${esc(r.id)}" data-name="${esc(r.name || "User")}">Refund</button>` : ""}
                <button class="btn sm ${blk ? "ok" : "bad"}" data-act="adblock" data-uid="${esc(r.id)}" data-name="${esc(r.name || "User")}">${blk ? "Unblock" : "Block"}</button>
                <button class="btn sm" data-act="adbadge" data-uid="${esc(r.id)}" data-name="${esc(r.name || "Student")}">★ Badge</button>
              </div>
            </article>`;
          }).join("")}</div>` : `<div class="card center mt12"><p class="muted">No users match "${esc(AD.q)}".</p></div>`,
          pager: `<div class="row-h mt8"><span class="muted">Showing ${slice.length} of ${filtered.length} (Page ${pg + 1}/${pages})</span><div class="row m0"><button class="btn sm" data-act="adpage" data-d="-1"${pg <= 0 ? " disabled" : ""}>${ico("arrowLeft", "sm")} Prev</button><button class="btn sm" data-act="adpage" data-d="1"${pg >= pages - 1 ? " disabled" : ""}>Next ${ico("arrowRight", "sm")}</button></div></div>`,
        };
      };
      window.adStuSearch = (inp) => {
        AD.q = inp.value; AD.page = 0;
        const res = adStuListHTML();
        const sEl = $("#adStuSum"), wEl = $("#adStuWrap");
        if (sEl) sEl.innerHTML = res.summary;
        if (wEl) wEl.innerHTML = res.cards + res.pager;
      };
      const adStudents = () => {
        if (!AD.rows) return `<div class="card center"><button class="btn primary" data-act="adload">Load admin data</button></div>`;
        if (!BADGES_CACHE.at) loadAdminBadges().then(() => { if (curRoute() === "admin" && AD.tab === "students") rerender(); });
        const res = adStuListHTML();
        return `<section class="card ad-toolbar-card">
            <div class="ad-toolbar">
              <input type="search" style="flex:1;min-width:180px;margin:0" oninput="adStuSearch(this)" value="${esc(AD.q)}" placeholder="Type name, email, or UID…" autocomplete="off">
              <select style="width:auto;margin:0" data-chg="adsort" aria-label="Sort students"><option value="last"${sel(AD.sort, "last")}>Recent</option><option value="a"${sel(AD.sort, "a")}>Most Answered</option><option value="acc"${sel(AD.sort, "acc")}>Highest Accuracy</option><option value="streak"${sel(AD.sort, "streak")}>Best Streak</option></select>
              <button class="btn sm" data-act="adcsv">${ico("download", "sm")} CSV</button>
            </div>
            <div id="adStuSum" class="ad-stu-summary">${res.summary}</div>
          </section>
          <div id="adStuWrap">${res.cards}${res.pager}</div>`;
      };

      /* Admin-Awarded Badges for High Scorers (stored in 1 tiny Firestore doc: config/badges) */
      const BADGE_PRESETS = ["Topnotcher", "Honor Roll", "Sir JC Pick", "Streak Legend", "Mock Passer", "MVP Reviewer"];
      A.adbadge = async (el) => {
        if (!Cloud.admin) return toast("Admins only.");
        const uid = el.dataset.uid, nm = el.dataset.name || uid;
        await loadAdminBadges();
        const cur = Array.isArray(BADGES_CACHE.map?.[uid]) ? BADGES_CACHE.map[uid] : [];
        const allChoices = [...new Set([...BADGE_PRESETS, ...cur])];
        modal(`Award Badges · ${esc(nm)}`, `
          <p class="muted m0" style="font-size:13px">Tap to toggle badges for <b>${esc(nm)}</b>. Shown in Ranks, My Journey, and Chat.</p>
          <div class="badge-pick-grid">${allChoices.map((b) => `<button type="button" class="pill${cur.includes(b) ? " on" : ""}" data-act="adbadgetog" data-uid="${esc(uid)}" data-name="${esc(nm)}" data-b="${esc(b)}">★ ${esc(b)}</button>`).join("")}</div>
          <form class="row mt8" data-submit="adbadgeadd" data-uid="${esc(uid)}" data-name="${esc(nm)}">
            <input id="customBadgeInp" type="text" maxlength="24" style="flex:1;margin:0" placeholder="Custom badge (e.g. Top 1 March)…">
            <button type="submit" class="btn sm primary">Add</button>
          </form>
          <div class="row mt8"><button type="button" class="btn" data-act="mclose">Done</button></div>`);
      };
      async function saveUserBadges(uid, nextList) {
        if (!Cloud.fb) throw new Error("Firebase not initialized.");
        const { F, db } = Cloud.fb;
        const clean = [...new Set(nextList.map((s) => String(s).trim().slice(0, 24)).filter(Boolean))].slice(0, 6);
        await F.setDoc(F.doc(db, "config", "badges"), { [uid]: clean.length ? clean : F.deleteField() }, { merge: true });
        if (clean.length) BADGES_CACHE.map[uid] = clean;
        else delete BADGES_CACHE.map[uid];
        BADGES_CACHE.at = Date.now();
      }
      A.adbadgetog = async (el) => {
        if (!Cloud.admin) return;
        const uid = el.dataset.uid, nm = el.dataset.name || uid, b = el.dataset.b;
        const cur = Array.isArray(BADGES_CACHE.map?.[uid]) ? [...BADGES_CACHE.map[uid]] : [];
        const next = cur.includes(b) ? cur.filter((x) => x !== b) : [...cur, b];
        try {
          await saveUserBadges(uid, next);
          toast(next.includes(b) ? `Awarded "★ ${b}"!` : `Removed "${b}".`);
          A.adbadge({ dataset: { uid, name: nm } });
          if (curRoute() === "admin" && AD.tab === "students") rerender();
        } catch (e) { toast("Could not save badge: " + (e.code || e.message)); }
      };
      A.adbadgeadd = async (form) => {
        if (!Cloud.admin) return;
        const uid = form.dataset.uid, nm = form.dataset.name || uid;
        const val = ($("#customBadgeInp")?.value || "").trim().slice(0, 24);
        if (!val) return;
        const cur = Array.isArray(BADGES_CACHE.map?.[uid]) ? [...BADGES_CACHE.map[uid]] : [];
        try {
          await saveUserBadges(uid, [...cur, val]);
          toast(`Awarded "★ ${val}"!`);
          A.adbadge({ dataset: { uid, name: nm } });
          if (curRoute() === "admin" && AD.tab === "students") rerender();
        } catch (e) { toast("Could not save badge: " + (e.code || e.message)); }
      };

      /* Frappe CRM-inspired Pipeline inside Admin (backed by userAccess, accessRequests & payments) */
      const CRM_STAGES = ["New", "Contacted", "Requested Access", "Approved", "Converted"];
      const crmStageOf = (uid, req, pay) => {
        const meta = AD.crmMeta?.[uid];
        if (meta?.stage && CRM_STAGES.includes(meta.stage)) return meta.stage;
        if (pay && pay.status !== "refunded") return "Converted";
        if (AD.access[uid]) return "Approved";
        if (req && (req.status || "pending") === "pending") return "Requested Access";
        return "New";
      };
      const crmBuildList = () => {
        const reqMap = new Map(); AD.requests.forEach((r) => reqMap.set(r.uid || r.id, r));
        const payMap = new Map(); AD.payments.forEach((p) => payMap.set(p.id, p));
        return (AD.rows || []).map((r) => {
          const req = reqMap.get(r.id) || null, pay = payMap.get(r.id) || null, meta = AD.crmMeta?.[r.id] || {};
          const stage = crmStageOf(r.id, req, pay);
          return { ...r, req, pay, stage, note: meta.note || "", crmAt: meta.at || pay?.at || req?.at || r.lastLogin || r.last || 0 };
        }).sort((a, b) => (b.crmAt || 0) - (a.crmAt || 0));
      };
      const adCrmTableHTML = (all) => {
        const f = AD.crmStage || "all", q = (AD.crmQ || "").trim().toLowerCase();
        const rows = all.filter((x) => {
          if (f !== "all" && x.stage !== f) return false;
          if (!q) return true;
          return [x.name, x.email, x.id, x.stage, x.note, x.req?.ref, x.pay?.ref].join(" ").toLowerCase().includes(q);
        });
        if (!rows.length) return `<p class="muted center" style="padding:18px 0">No matching leads in this stage.</p>`;
        return `<div class="crm-table-wrap"><table class="crm-table"><thead><tr><th>Student / Lead</th><th>Stage</th><th>Activity</th><th>Payment / Ref</th><th>Updated</th></tr></thead><tbody>${rows.slice(0, 100).map((x) => {
          const stCls = x.stage === "Converted" || x.stage === "Approved" ? "ok" : x.stage === "Requested Access" ? "bad" : "";
          const refTxt = x.pay?.ref ? `${esc(x.pay.method || "Paid")} · ${esc(x.pay.ref)}` : x.req?.ref ? `${esc(x.req.method || "Req")} · ${esc(x.req.ref)}` : "—";
          return `<tr class="${AD.crmSel === x.id ? "sel" : ""}" data-act="adcrmsel" data-uid="${esc(x.id)}">
            <td><b>${esc(x.name || "Unnamed")}</b><small class="muted">${esc(x.email || x.id)}</small>${x.note ? `<small class="crm-note-preview">${esc(x.note.slice(0, 60))}</small>` : ""}</td>
            <td><span class="chip sm ${stCls}">${esc(x.stage)}</span></td>
            <td>${x.a || 0} Qs · ${pct(x.c || 0, x.a || 0)}%</td>
            <td><small>${refTxt}</small></td>
            <td><small class="muted">${x.crmAt ? new Date(x.crmAt).toLocaleDateString() : "—"}</small></td>
          </tr>`;
        }).join("")}</tbody></table></div>${capNote(rows.length)}`;
      };
      const adCrm = () => {
        if (!AD.rows) return `<div class="card center"><button class="btn primary" data-act="adload">Load admin data</button></div>`;
        const all = crmBuildList();
        const cnt = Object.fromEntries(CRM_STAGES.map((s) => [s, all.filter((x) => x.stage === s).length]));
        const selRow = AD.crmSel ? all.find((x) => x.id === AD.crmSel) : null;
        const f = AD.crmStage || "all";
        return `<div class="ad-kpi crm-kpi">${CRM_STAGES.map((s) => `<button type="button" class="crm-stage-card${f === s ? " on" : ""}" data-act="adcrmstage" data-v="${esc(s)}"><b>${cnt[s]}</b><span>${esc(s)}</span></button>`).join("")}</div>
          <div class="crm-layout">
            <section class="card crm-list-card">
              <div class="ad-panel-h">
                <h3>Student &amp; Lead Pipeline (${all.length})</h3>
                <div class="row m0">
                  <button type="button" class="btn sm${f === "all" ? " primary" : ""}" data-act="adcrmstage" data-v="all">All (${all.length})</button>
                  <button type="button" class="btn sm tonal" data-act="adcheckreq"${AD.accBusy ? " disabled" : ""}>${ico("refresh", "sm")} Sync Requests</button>
                </div>
              </div>
              <input type="search" class="subtopic-search" oninput="adCrmSearch(this)" value="${esc(AD.crmQ || "")}" placeholder="Search lead name, email, UID, ref no., or note…" autocomplete="off">
              <div id="adCrmWrap">${adCrmTableHTML(all)}</div>
            </section>
            ${selRow ? `<aside class="crm-drawer" aria-label="Lead details">
              <div class="row-h"><div><h3 class="m0">${esc(selRow.name || "Unnamed")}</h3><small class="muted">${esc(selRow.email || "")}</small></div><button type="button" class="icbtn" data-act="adcrmclose" aria-label="Close drawer">${ico("x", "sm")}</button></div>
              <div class="crm-meta-row"><code>${esc(selRow.id)}</code><span class="chip sm ${AD.access[selRow.id] ? "ok" : ""}">${AD.access[selRow.id] ? "EngMajor Unlocked" : "Free Tier"}</span></div>
              <div class="ad-stu-metrics"><div><b>${selRow.a || 0}</b><span>Answered</span></div><div><b>${pct(selRow.c || 0, selRow.a || 0)}%</b><span>Accuracy</span></div><div><b>${selRow.streak || 0}d</b><span>Streak</span></div></div>
              ${selRow.req ? `<div class="rat mb8"><b>Access Request (${esc(selRow.req.status || "pending")})</b><p class="m0">${esc(selRow.req.method || "GCash")} · Ref: <code>${esc(selRow.req.ref || "—")}</code></p></div>` : ""}
              ${selRow.pay ? `<div class="rat ok mb8"><b>Payment Recorded (${peso(selRow.pay.amount)})</b><p class="m0">${esc(selRow.pay.method || "")} · Ref: <code>${esc(selRow.pay.ref || "—")}</code></p></div>` : ""}
              <form class="crm-form" data-submit="adcrmsave" data-uid="${esc(selRow.id)}">
                <label>Pipeline Stage<select name="stage">${CRM_STAGES.map((s) => `<option value="${esc(s)}"${sel(selRow.stage, s)}>${esc(s)}</option>`).join("")}</select></label>
                <label>Admin Notes<textarea name="note" rows="3" maxlength="500" placeholder="Add follow-up notes, Messenger thread status, or payment details…">${esc(selRow.note || "")}</textarea></label>
                <button type="submit" class="btn primary big">Save Stage &amp; Note</button>
              </form>
              <div class="row m0 mt8">
                ${!AD.access[selRow.id] ? `<button type="button" class="btn sm tonal" data-act="adapprove" data-uid="${esc(selRow.id)}">Approve &amp; Unlock</button>` : `<button type="button" class="btn sm bad" data-act="adtoggle" data-uid="${esc(selRow.id)}">Revoke Access</button>`}
                <button type="button" class="btn sm" data-act="adnudge" data-uid="${esc(selRow.id)}" data-name="${esc(selRow.name || "Student")}">Send Nudge</button>
              </div>
            </aside>` : ""}
          </div>`;
      };
      window.adCrmSearch = (inp) => { AD.crmQ = inp.value; const w = $("#adCrmWrap"); if (w) w.innerHTML = adCrmTableHTML(crmBuildList()); };
      A.adcrmstage = (el) => { AD.crmStage = el.dataset.v || "all"; rerender(); };
      A.adcrmsel = (el) => { AD.crmSel = el.dataset.uid || ""; rerender(); };
      A.adcrmclose = () => { AD.crmSel = ""; rerender(); };
      A.adcrmsave = async (form) => {
        const uid = form.dataset.uid;
        const stage = form.elements.stage?.value || "New";
        const note = (form.elements.note?.value || "").trim().slice(0, 500);
        if (!uid || !Cloud.fb) return;
        try {
          const { F, db } = Cloud.fb;
          await F.setDoc(F.doc(db, "userAccess", uid), { crmStage: stage, crmNote: note, crmUpdatedAt: Date.now(), crmBy: Cloud.uid }, { merge: true });
          AD.crmMeta[uid] = { stage, note, at: Date.now() };
          await logAdmin("crm_update", uid, `Stage: ${stage}${note ? " · " + note.slice(0, 80) : ""}`);
          toast(`Saved CRM stage (${stage}).`);
          rerender();
        } catch (e) { toast("Could not save CRM update: " + (e.code || e.message)); }
      };

      /* #16 Faster Access Requests: Live Checker + Status Filters + Instant Search + Duplicate Ref Warning + Reject */
      A.adcheckreq = async () => {
        if (!Cloud.fb) return toast("Firebase not initialized.");
        AD.accBusy = true; AD.accErr = ""; rerender();
        try {
          const [acc, reqs, pays] = await Promise.all([
            fetchAll("userAccess"),
            fetchAll("accessRequests"),
            fetchAll("payments").catch(() => AD.payments || []),
          ]);
          AD.access = {}; AD.crmMeta = {};
          acc.forEach((d) => {
            AD.access[d.id] = !!d.engMajorUnlocked;
            if (d.crmStage || d.crmNote || d.crmUpdatedAt) AD.crmMeta[d.id] = { stage: d.crmStage || "", note: d.crmNote || "", at: d.crmUpdatedAt || d.updatedAt || 0 };
          });
          AD.requests = reqs.sort((a, b) => (b.at || 0) - (a.at || 0));
          AD.payments = pays;
          toast(`Checked: ${AD.requests.length} total request(s).`);
        } catch (e) {
          AD.accErr = `Could not load access requests (${e.code || e.message}). Ensure firestore.rules is published and your UID is in the admins collection.`;
          toast(AD.accErr);
        } finally {
          AD.accBusy = false; rerender();
        }
      };
      const adAccessListHTML = () => {
        const f = AD.af || "pending", q = (AD.aq || "").trim().toLowerCase();
        const uidOf = (r) => r.uid || r.id;
        const statusOf = (r) => AD.access[uidOf(r)] ? "approved" : (r.status || "pending");
        const list = [...AD.requests].filter((r) => {
          if (f !== "all" && statusOf(r) !== f) return false;
          if (!q) return true;
          return [r.name, r.email, uidOf(r), r.id, r.ref, r.method].join(" ").toLowerCase().includes(q);
        }).sort((x, y) => (y.at || 0) - (x.at || 0));
        return list.length ? `<div class="ad-stu-grid">${list.slice(0, 100).map((r) => {
          const uid = uidOf(r);
          const unlocked = !!AD.access[uid], recorded = AD.payments.some((p) => p.id === uid), st = statusOf(r);
          return `<article class="ad-stu-card">
            <div class="ad-stu-top">
              <div class="ad-stu-id"><b>${esc(r.name || "Unnamed")}</b><small>${esc(r.email || "")}</small><small><code>${esc(uid)}</code></small></div>
              <span class="chip sm ${unlocked ? "ok" : st === "rejected" ? "bad" : ""}">${unlocked ? "Unlocked" : esc(st)}</span>
            </div>
            <div class="muted" style="font-size:12.5px"><b>${esc(r.method || "GCash")}</b> · Ref: <code>${esc(r.ref || "—")}</code> ${r.at ? `· ${new Date(r.at).toLocaleDateString()}` : ""} ${reused(r.ref) ? `<span class="chip sm bad">Duplicate ref!</span>` : ""}</div>
            <div class="row m0">
              ${!unlocked || !recorded ? `<button class="btn sm primary" data-act="adapprove" data-uid="${esc(uid)}">${unlocked ? "Record Payment" : "Approve & Unlock"}</button>` : `<span class="chip sm ok">Approved &amp; Recorded</span>`}
              <button class="btn sm${unlocked ? " bad" : ""}" data-act="adtoggle" data-uid="${esc(uid)}">${unlocked ? "Revoke" : "Quick Unlock"}</button>
              ${!unlocked && st !== "rejected" ? `<button class="btn sm bad" data-act="adreject" data-uid="${esc(uid)}">Reject</button>` : ""}
            </div>
          </article>`;
        }).join("")}</div>` : `<p class="muted center">No matching ${f === "all" ? "" : f + " "}requests.</p>`;
      };
      window.adAccSearch = (inp) => {
        AD.aq = inp.value;
        const w = $("#adAccWrap"); if (w) w.innerHTML = adAccessListHTML();
      };
      A.adaccf = (el) => { AD.af = el.dataset.v || "pending"; rerender(); };
      A.adreject = async (el) => {
        const uid = el.dataset.uid;
        if (!confirm("Mark this access request as rejected?")) return;
        try {
          await Cloud.fb.F.setDoc(Cloud.fb.F.doc(Cloud.fb.db, "accessRequests", uid), { status: "rejected", rejectedAt: Date.now(), rejectedBy: Cloud.uid }, { merge: true });
          AD.requests = AD.requests.map((r) => ((r.uid || r.id) === uid ? { ...r, status: "rejected" } : r));
          toast("Request marked as rejected."); rerender();
        } catch (e) { toast("Could not update: " + (e.code || e.message)); }
      };
      const adAccess = () => {
        if (!AD.rows) return `<div class="card center"><button class="btn primary" data-act="adload">Load admin data</button></div>`;
        const f = AD.af || "pending";
        const statusOf = (r) => AD.access[r.uid || r.id] ? "approved" : (r.status || "pending");
        const cnt = {
          pending: AD.requests.filter((r) => statusOf(r) === "pending").length,
          approved: AD.requests.filter((r) => statusOf(r) === "approved").length,
          rejected: AD.requests.filter((r) => statusOf(r) === "rejected").length,
          all: AD.requests.length,
        };
        return `<section class="card"><h3>Manual Unlock by UID</h3><form class="row m0" data-submit="adunlockuid"><input id="adUidInp" type="text" style="flex:1;margin:0" placeholder="Paste student UID…"><button class="btn primary sm" type="submit">Unlock EngMajor</button></form></section>
          <section class="card">
            <div class="ad-panel-h">
              <h3>Payment / Access Requests (${AD.requests.length})</h3>
              <div class="row m0">
                <span class="chip sm ${cnt.pending ? "bad" : "ok"}">${cnt.pending} pending</span>
                <button type="button" class="btn sm tonal" data-act="adcheckreq"${AD.accBusy ? " disabled" : ""}>${ico("refresh", "sm")} ${AD.accBusy ? "Checking…" : "Check New Requests"}</button>
              </div>
            </div>
            ${AD.accErr ? `<div class="rat bad mb8">${esc(AD.accErr)}</div>` : ""}
            <div class="ad-toolbar" style="margin-bottom:10px">
              <div class="pills m0">${[["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["all", "All"]].map(([v, l]) => `<button type="button" class="pill${f === v ? " on" : ""}" data-act="adaccf" data-v="${v}">${l} <span class="ad-count">${cnt[v]}</span></button>`).join("")}</div>
              <input type="search" style="flex:1;min-width:190px;margin:0" oninput="adAccSearch(this)" value="${esc(AD.aq || "")}" placeholder="Search ref no., name, email, or UID…" autocomplete="off">
            </div>
            ${capNote(AD.requests.length)}
            <div id="adAccWrap">${adAccessListHTML()}</div>
          </section>`;
      };

      A.adrf = (el) => { AD[el.dataset.k] = el.dataset.v; rerender(); };
      const adReports = () => {
        if (!AD.rows) return `<div class="card center"><button class="btn primary" data-act="adload">Load admin data</button></div>`;
        const f = AD.rf || "open", sort = AD.rs || "new", n = {};
        AD.reports.forEach((r) => { n[r.qid] = (n[r.qid] || 0) + 1; });
        const stOf = (r) => r.status || "open";
        const done = (r) => stOf(r) === "resolved", inProg = (r) => stOf(r) === "in_progress";
        const count = { open: AD.reports.filter((r) => stOf(r) === "open").length, in_progress: AD.reports.filter(inProg).length, resolved: AD.reports.filter(done).length, all: AD.reports.length };
        const list = AD.reports.filter((r) => f === "all" || stOf(r) === f).sort((x, y) => (sort === "most" ? n[y.qid] - n[x.qid] : 0) || (sort === "old" ? (x.at || 0) - (y.at || 0) : (y.at || 0) - (x.at || 0)));
        const chip = (k, v, label, cur) => `<button type="button" class="pill${cur === v ? " on" : ""}" aria-pressed="${cur === v}" data-act="adrf" data-k="${k}" data-v="${v}">${label}</button>`;
        return `<section class="card ad-toolbar-card">
            <div class="ad-panel-h"><div><h3>ITSM Question Issue Tickets</h3><p class="muted ad-sub">Triage reported items, edit questions live in the database, and close tickets.</p></div><span class="chip sm ${count.open ? "bad" : "ok"}">${count.open} open</span></div>
            <div class="ad-rep-controls">
              <div class="pills">${[["open", "Open"], ["in_progress", "In Progress"], ["resolved", "Resolved"], ["all", "All"]].map(([v, l]) => chip("rf", v, `${l} <span class="ad-count">${count[v]}</span>`, f)).join("")}</div>
              <div class="pills">${[["new", "Newest"], ["old", "Oldest"], ["most", "Most reported"]].map(([v, l]) => chip("rs", v, l, sort)).join("")}</div>
            </div>
          </section>
          ${capNote(list.length)}${list.length ? list.slice(0, 100).map((r) => {
            const q = AD.qmap?.[r.qid], st = stOf(r), isDone = st === "resolved", isP1 = n[r.qid] > 1 || /wrong answer/i.test(r.type || "");
            const tktId = "INC-" + String(r.id || "").slice(0, 6).toUpperCase();
            return `<article class="card ad-rep${isDone ? " done" : ""}">
            <div class="ad-rep-h">
              <span class="chip sm"><code>${tktId}</code></span>
              <span class="chip sm ${isDone ? "ok" : st === "in_progress" ? "" : "bad"}">${st === "in_progress" ? "In Progress" : isDone ? "Resolved" : "Open"}</span>
              <span class="chip sm ${isP1 ? "bad" : ""}">${isP1 ? "P1 High" : "P2 Normal"}</span>
              <span class="chip sm">${esc(r.type)}</span>
              ${n[r.qid] > 1 ? `<span class="chip sm bad">${n[r.qid]} reports</span>` : ""}
              <small class="muted" style="margin-left:auto">${r.at ? new Date(r.at).toLocaleDateString() : ""}</small>
            </div>
            <p class="ad-rep-note">${esc(r.note || "No details provided.")}</p>
            ${r.resolution ? `<p class="okc m0" style="font-size:12.5px"><b>Resolution:</b> ${esc(r.resolution)}</p>` : ""}
            ${q ? `<details class="ad-rep-q"><summary class="link">${esc(q.q)}</summary><div class="ad-rep-opts">${q.o.map((o, i) => `<div class="${i === q.a ? "okc" : ""}"><b>${"ABCD"[i]}.</b> ${esc(o)}${i === q.a ? " (key)" : ""}</div>`).join("")}</div><small class="muted">File: ${esc(Bank.topic(q.f)?.file || q.f)}, row ${q.n + 1}</small></details>` : `<p class="muted m0" style="font-size:12.5px">Question not found in current bank.</p>`}
            <div class="ad-rep-foot">
              <small class="muted">${esc(r.email || r.uid)} · <code>${esc(r.qid)}</code></small>
              <div class="row m0">
                ${q ? `<button class="btn sm primary" data-act="adeditq" data-qid="${esc(r.qid)}" data-rid="${esc(r.id)}">Edit Live Q</button>` : ""}
                <select class="btn sm" style="width:auto;min-height:36px" data-chg="adrepstatus" data-id="${esc(r.id)}" aria-label="Ticket status">
                  <option value="open"${sel(st, "open")}>Open</option>
                  <option value="in_progress"${sel(st, "in_progress")}>In Progress</option>
                  <option value="resolved"${sel(st, "resolved")}>Resolved</option>
                </select>
                <button class="btn sm bad" data-act="addelrep" data-id="${esc(r.id)}">Delete</button>
              </div>
            </div>
          </article>`; }).join("") : `<div class="card center"><p class="muted">No ${f === "all" ? "" : f.replace("_", " ")} tickets.</p></div>`}`;
      };

      const adValidator = () => {
        const res = AD.tsvRes;
        const pub = Object.entries(AD.premium);
        return `<section class="card"><h3>Published English Major files (${pub.length})</h3>${pub.map(([k, m]) => `<div class="rowl"><div>${esc(m.file.split("/").pop())} <small class="muted">${m.items} items</small></div><button class="btn sm bad" data-act="adunpub" data-key="${esc(k)}">Unpublish</button></div>`).join("") || `<p class="muted">None listed. Press Refresh to load.</p>`}</section><section class="card"><h3>In-Browser TSV Validator</h3><p class="muted">Choose a <code>.tsv</code> question file to validate columns, answer keys, duplicates, and rationales before uploading.</p><label class="btn primary mt8">${ico("upload", "sm")} Choose .tsv file<input type="file" accept=".tsv,.txt" data-chg="advalfile" hidden></label>
          ${res ? `<div class="stats4 mt12"><div><b>${res.qs.length}</b><span>Valid Qs</span></div><div><b>${res.qs.filter((q) => q.lv === "LOTS").length}</b><span>LOTS</span></div><div><b>${res.qs.filter((q) => q.lv === "HOTS").length}</b><span>HOTS</span></div><div><b>${res.errors.length} / ${res.warnings.length}</b><span>Err / Warn</span></div></div>
            ${res.errors.length ? `<div class="rat bad"><b>Errors (${res.errors.length})</b><ul>${res.errors.slice(0, 30).map((e) => `<li>${esc(e)}</li>`).join("")}</ul></div>` : `<div class="rat ok"><b>No fatal errors found.</b></div>`}
            ${res.qs.length && !res.errors.length ? `<button class="btn primary" data-act="adpublish">Publish as English Major (${res.qs.length} items)</button>` : ""}
            ${res.warnings.length ? `<div class="rat"><b>Warnings (${res.warnings.length})</b><ul>${res.warnings.slice(0, 30).map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : ""}` : ""}</section>`;
      };

      const adErrListHTML = () => {
        const q = (AD.eq || "").trim().toLowerCase();
        const list = (AD.errors || []).filter((e) => !q || [e.msg, e.route, e.name, e.email, e.uid].join(" ").toLowerCase().includes(q));
        return list.length ? `<div class="scroll-box snap-y mt8">${list.map((e) => `<div class="rowl">
            <div style="min-width:0;flex:1">
              <b style="color:var(--bad,#dc2626);word-break:break-word">${esc(e.msg || "Unknown error")}</b>
              <div class="muted" style="font-size:12px">${esc(e.name || e.email || e.uid || "User")} · <code>${esc(e.route || "#/home")}</code> · ${e.at ? new Date(e.at).toLocaleString() : ""}</div>
            </div>
            <button type="button" class="btn sm" data-act="aderrdel" data-id="${esc(e.id)}">Clear</button>
          </div>`).join("")}</div>` : `<div class="empty-state"><p>${q ? "No error logs match your filter." : "No client errors recorded. Everything is running smoothly!"}</p></div>`;
      };
      window.adErrSearch = (inp) => { AD.eq = inp.value; const w = $("#adErrWrap"); if (w) w.innerHTML = adErrListHTML(); };
      const adErrors = () => {
        const list = AD.errors || [];
        return `<section class="card">
          <div class="row-h"><h3 class="m0">Client Error Log (${list.length})</h3><div class="row m0"><small class="muted">Live browser JS errors</small>${list.length ? `<button type="button" class="btn sm bad" data-act="aderrclearall">Clear All</button>` : ""}</div></div>
          ${list.length ? `<input type="search" class="subtopic-search mt8" oninput="adErrSearch(this)" value="${esc(AD.eq || "")}" placeholder="Search error message, route, or user…" autocomplete="off">` : ""}
          <div id="adErrWrap">${adErrListHTML()}</div>
        </section>`;
      };
      A.aderrclearall = async () => {
        const list = [...(AD.errors || [])];
        if (!list.length || !confirm(`Clear all ${list.length} error log entries?`)) return;
        AD.errors = []; rerender();
        try {
          await Promise.all(list.map((e) => Cloud.fb.F.deleteDoc(Cloud.fb.F.doc(Cloud.fb.db, "errors", e.id))));
          toast("All error logs cleared.");
        } catch (_) { AD.errors = list; rerender(); toast("Could not clear all error logs."); }
      };

      const adLogs = () => {
        const list = AD.logs || [];
        return `<section class="card">
          <div class="row-h"><h3 class="m0">Admin Audit Log (${list.length})</h3><small class="muted">Every admin change recorded</small></div>
          ${list.length ? `<div class="scroll-box snap-y mt8">${list.map((l) => `<div class="rowl">
            <div style="min-width:0;flex:1">
              <b>${esc(l.action || "Action")}</b> <span class="chip sm">${esc(l.target || "—")}</span>
              <div class="muted" style="font-size:12px">${esc(l.detail || "")}${l.byEmail ? ` · by ${esc(l.byEmail)}` : ""} · ${l.at ? new Date(l.at).toLocaleString() : ""}</div>
            </div>
          </div>`).join("")}</div>` : `<div class="empty-state"><p>No admin actions logged yet.</p></div>`}
        </section>`;
      };

      const adSettings = () => `<section class="card">
        <h3 class="m0">Exam &amp; Banner Settings</h3>
        <div class="grid2 mt8">
          <label>Passing score (%)<input id="s_pass" type="number" min="50" max="100" value="${CFG.passingScore}"></label>
          <label>Mock exam items<input id="s_mitems" type="number" min="10" max="300" value="${CFG.mock.items}"></label>
          <label>Mock exam minutes<input id="s_mmins" type="number" min="10" max="360" value="${CFG.mock.minutes}"></label>
        </div>
        <label class="mt12">Announcement Banner<textarea id="s_ann" rows="2">${esc(CFG.announcement)}</textarea></label>
        <h3 class="mt12">Feature Kill Switches</h3>
        <p class="muted m0" style="font-size:12.5px">Turn any feature off instantly across all users without redeploying.</p>
        <div class="grid2 mt8">
          <label class="check"><input id="s_chat" type="checkbox"${CFG.chatEnabled !== false ? " checked" : ""}><span>Community Chat</span></label>
          <label class="check"><input id="s_groups" type="checkbox"${CFG.groupsEnabled !== false ? " checked" : ""}><span>Study Groups (2–10)</span></label>
          <label class="check"><input id="s_ranks" type="checkbox"${CFG.ranksEnabled !== false ? " checked" : ""}><span>Leaderboard / Ranks</span></label>
          <label class="check"><input id="s_daily5" type="checkbox"${CFG.daily5Enabled !== false ? " checked" : ""}><span>Daily 5 Challenge</span></label>
          <label class="check"><input id="s_reports" type="checkbox"${CFG.reportsEnabled !== false ? " checked" : ""}><span>Question Issue Reports</span></label>
          <label class="check"><input id="s_engunlock" type="checkbox"${CFG.engUnlockEnabled !== false ? " checked" : ""}><span>English Majorship Unlock</span></label>
        </div>
        <button class="btn primary mt12" data-act="adsave">Save Settings &amp; Switches</button>
      </section>`;

      A.adq = (el) => { AD.q = el.value; AD.page = 0; rerender(); };
      A.adsort = (el) => { AD.sort = el.value; AD.page = 0; rerender(); };
      A.adpage = (el) => { AD.page = Math.max(0, AD.page + Number(el.dataset.d)); rerender(); };
      A.adcsv = () => {
        if (!AD.rows) return;
        const lines = ["UID,Name,Email,Plan,SignedUp,LastLogin,Answered,Correct,Accuracy%,Streak,Blocked"];
        AD.rows.forEach((r) => lines.push([r.id, r.name, r.email, AD.access[r.id] ? "EngMajor ₱50" : "Free", r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : "", (r.lastLogin || r.last) ? new Date(r.lastLogin || r.last).toISOString().slice(0, 10) : "", r.a || 0, r.c || 0, pct(r.c, r.a), r.streak || 0, AD.blocked[r.id] ? "Yes" : "No"].map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")));
        dloadText("tara-lets-students-" + dayKey() + ".csv", lines.join("\n"), "text/csv");
      };
      async function setUserAccess(uid, unlocked) {
        if (!Cloud.fb) throw new Error("Firebase not initialized.");
        const { F, db } = Cloud.fb;
        await F.setDoc(F.doc(db, "userAccess", uid), { engMajorUnlocked: !!unlocked, updatedAt: Date.now(), by: Cloud.uid }, { merge: true });
        AD.access[uid] = !!unlocked;
      }
      A.adtoggle = async (el) => {
        const uid = el.dataset.uid, prev = !!AD.access[uid], next = !prev;
        AD.access[uid] = next; rerender(); // Optimistic UI
        try {
          await setUserAccess(uid, next);
          logAdmin(next ? "Unlock EngMajor" : "Lock EngMajor", uid, next ? "Granted paid plan" : "Reverted to Free plan");
          toast(next ? "EngMajor unlocked!" : "EngMajor locked.");
        } catch (e) {
          AD.access[uid] = prev; rerender(); // Rollback on failure
          toast("Could not update access. Please check your internet and try again.");
        }
      };
      A.adunlockuid = async () => {
        const uid = ($("#adUidInp")?.value || "").trim(); if (!uid) return toast("Enter a UID.");
        try { await setUserAccess(uid, true); $("#adUidInp").value = ""; toast("EngMajor unlocked for " + uid); rerender(); } catch (e) { toast("Unlock failed: " + (e.code || e.message)); }
      };
      A.adapprove = (el) => {
        const uid = el.dataset.uid;
        const req = AD.requests.find((r) => r.id === uid) || {};
        modal("Approve & Unlock EngMajor", `<form class="itsm-edit-grid" data-submit="adapprovego" data-uid="${esc(uid)}">
          <p class="muted m0">Student: <b>${esc(req.name || uid)}</b> (${esc(req.email || "—")})<br>Method: <b>${esc(req.method || "GCash")}</b> · Ref: <code>${esc(req.ref || "—")}</code></p>
          ${reused(req.ref) ? `<div class="rat bad"><b>Warning:</b> This reference number appears on another payment record.</div>` : ""}
          <label>Amount Received (₱)<input id="apAmt" type="number" min="1" value="50" required></label>
          <div class="row mt8"><button type="submit" class="btn primary">Confirm Approve &amp; Unlock</button><button type="button" class="btn" data-act="mclose">Cancel</button></div>
        </form>`);
      };
      A.adapprovego = async (form) => {
        const uid = form.dataset.uid, amount = Number($("#apAmt")?.value) || 50;
        const req = AD.requests.find((r) => r.id === uid) || {};
        try {
          await setUserAccess(uid, true);
          const pay = { name: req.name || "", email: req.email || "", method: req.method || "GCash", ref: req.ref || "", amount, at: Date.now() };
          await Cloud.fb.F.setDoc(Cloud.fb.F.doc(Cloud.fb.db, "payments", uid), pay, { merge: true });
          AD.payments = [...AD.payments.filter((p) => p.id !== uid), { id: uid, ...pay }];
          await Cloud.fb.F.setDoc(Cloud.fb.F.doc(Cloud.fb.db, "accessRequests", uid), { status: "approved", approvedAt: Date.now(), approvedBy: Cloud.uid }, { merge: true });
          req.status = "approved";
          closeModal();
          toast("Approved & EngMajor unlocked!");
          rerender();
        } catch (e) { toast("Approval error: " + (e.code || e.message)); }
      };
      A.adrepstatus = async (el) => {
        const id = el.dataset.id, next = el.value, rep = AD.reports.find((r) => r.id === id);
        try { await Cloud.fb.F.setDoc(Cloud.fb.F.doc(Cloud.fb.db, "reports", id), { status: next, updatedAt: Date.now() }, { merge: true }); if (rep) rep.status = next; toast("Ticket status updated."); rerender(); } catch (e) { toast(e.message); }
      };
      A.adeditq = (el) => {
        const qid = el.dataset.qid, rid = el.dataset.rid || "", q = AD.qmap?.[qid];
        if (!q) return toast("Question not found in loaded bank.");
        modal(`Edit Live Question (${esc(qid)})`, `<form class="itsm-edit-grid" data-submit="adsaveq" data-qid="${esc(qid)}" data-rid="${esc(rid)}">
          <label>Question Stem<textarea id="eqStem" rows="3" required>${esc(q.q)}</textarea></label>
          <div class="grid2">
            <label>Option A<input id="eqA" type="text" value="${esc(q.o[0] || "")}" required></label>
            <label>Option B<input id="eqB" type="text" value="${esc(q.o[1] || "")}" required></label>
            <label>Option C<input id="eqC" type="text" value="${esc(q.o[2] || "")}" required></label>
            <label>Option D<input id="eqD" type="text" value="${esc(q.o[3] || "")}" required></label>
          </div>
          <div class="grid2">
            <label>Correct Answer<select id="eqKey">${["A", "B", "C", "D"].map((L, i) => `<option value="${i}"${sel(q.a, i)}>${L}</option>`).join("")}</select></label>
            <label>Keyword<input id="eqKw" type="text" value="${esc(q.kw || "")}"></label>
          </div>
          <label>Rationale (for correct answer)<textarea id="eqRat" rows="3">${esc(q.r?.[q.a] || "")}</textarea></label>
          <label>ITSM Resolution Note<input id="eqRes" type="text" placeholder="e.g. Fixed answer key and clarified rationale"></label>
          <div class="row mt8"><button type="submit" class="btn primary">Save Live Fix &amp; Resolve</button><button type="button" class="btn" data-act="mclose">Cancel</button></div>
        </form>`);
      };
      A.adsaveq = async (form) => {
        const qid = form.dataset.qid, rid = form.dataset.rid, q = AD.qmap?.[qid];
        if (!q || !Cloud.fb) return;
        const a = Number($("#eqKey").value), rArr = [...(q.r || ["", "", "", ""])];
        rArr[a] = $("#eqRat").value.trim();
        const fix = { q: $("#eqStem").value.trim(), o: [$("#eqA").value.trim(), $("#eqB").value.trim(), $("#eqC").value.trim(), $("#eqD").value.trim()], a, kw: $("#eqKw").value.trim(), r: rArr, updatedAt: Date.now() };
        try {
          const { F, db } = Cloud.fb;
          await F.setDoc(F.doc(db, "config", "questionFixes"), { items: { [qid]: fix } }, { merge: true });
          Object.assign(q, fix);
          Bank.fixes[qid] = fix;
          if (rid) {
            const resNote = ($("#eqRes")?.value || "").trim() || "Edited live in database.";
            await F.setDoc(F.doc(db, "reports", rid), { status: "resolved", resolution: resNote, resolvedAt: Date.now() }, { merge: true });
            const rep = AD.reports.find((x) => x.id === rid);
            if (rep) { rep.status = "resolved"; rep.resolution = resNote; }
          }
          closeModal();
          toast("Live question updated & ticket resolved!");
          rerender();
        } catch (e) { toast("Save failed: " + (e.code || e.message)); }
      };
      A.adresrep = async (el) => {
        const id = el.dataset.id, rep = AD.reports.find((r) => r.id === id), next = rep?.status === "resolved" ? "open" : "resolved";
        try { await Cloud.fb.F.setDoc(Cloud.fb.F.doc(Cloud.fb.db, "reports", id), { status: next }, { merge: true }); if (rep) rep.status = next; rerender(); } catch (e) { toast(e.message); }
      };
      A.addelrep = async (el) => {
        if (!confirm("Delete report?")) return;
        try { await Cloud.fb.F.deleteDoc(Cloud.fb.F.doc(Cloud.fb.db, "reports", el.dataset.id)); AD.reports = AD.reports.filter((r) => r.id !== el.dataset.id); rerender(); } catch (e) { toast(e.message); }
      };
      A.advalfile = async (el) => {
        const f = el.files?.[0]; if (!f) return;
        AD.tsvFile = { name: f.name, text: await f.text() };
        AD.tsvRes = toQuestions(parseTsv(await f.text()), f.name.replace(/\.tsv$/i, ""));
        rerender();
      };
      A.adsave = async () => {
        try {
          const data = {
            passingScore: Number($("#s_pass").value) || 75,
            mock: { items: Number($("#s_mitems").value) || 150, minutes: Number($("#s_mmins").value) || 180 },
            announcement: $("#s_ann").value.trim(),
            chatEnabled: !!$("#s_chat").checked,
            groupsEnabled: !!$("#s_groups")?.checked,
            ranksEnabled: !!$("#s_ranks")?.checked,
            daily5Enabled: !!$("#s_daily5")?.checked,
            reportsEnabled: !!$("#s_reports")?.checked,
            engUnlockEnabled: !!$("#s_engunlock")?.checked,
          };
          await Cloud.fb.F.setDoc(Cloud.fb.F.doc(Cloud.fb.db, "config", "app"), data, { merge: true });
          Object.assign(CFG, data);
          logAdmin("Update Settings", "config/app", `Pass ${data.passingScore}%, Chat:${data.chatEnabled ? "ON" : "OFF"}, Groups:${data.groupsEnabled ? "ON" : "OFF"}, Ranks:${data.ranksEnabled ? "ON" : "OFF"}`);
          toast("Settings & feature switches saved.");
        } catch (e) { toast("Could not save settings. Check your internet and try again."); }
      };

window.closePresent = closePresent;

      A.adpublish = async () => {
        if (!Cloud.admin || !AD.tsvFile) return;
        const name = AD.tsvFile.name.replace(/\.tsv$/i, ""), key = "EngMajor-English-Majorship--" + name, { F, db } = Cloud.fb;
        try {
          await F.setDoc(F.doc(db, "premium", key), { text: AD.tsvFile.text });
          await F.setDoc(F.doc(db, "config", "premium"), { files: { [key]: { file: "EngMajor/English-Majorship/" + name + ".tsv", items: AD.tsvRes.qs.length, at: Date.now() } } }, { merge: true });
          AD.premium[key] = { file: "EngMajor/English-Majorship/" + name + ".tsv", items: AD.tsvRes.qs.length };
          toast("Published."); rerender();
        } catch (e) { toast("Could not publish: " + (e.code || e.message)); }
      };

      const refKey = (s) => String(s || "").replace(/[^a-z0-9]/gi, "").toLowerCase();
      const reused = (ref) => !!refKey(ref) && new Set([...AD.requests, ...AD.payments].filter((x) => refKey(x.ref) === refKey(ref)).map((x) => x.id)).size > 1;
      const needData = `<div class="card center"><button class="btn primary" data-act="adload">Load admin data</button></div>`;
      const peso = (n) => "₱" + n.toLocaleString();
      function adRevenue() {
        if (!AD.rows) return needData;
        const months = {}, list = [...AD.payments].sort((a, b) => b.at - a.at);
        list.forEach((p) => { const k = dayKey(new Date(p.at)).slice(0, 7); months[k] = (months[k] || 0) + p.amount; });
        return `<div class="ad-kpi"><div><b>${peso(list.reduce((s, p) => s + p.amount, 0))}</b><span>Total recorded</span></div>${Object.entries(months).map(([k, v]) => `<div><b>${peso(v)}</b><span>${k}</span></div>`).join("")}</div>
          <section class="card"><h3>Payments (${list.length})</h3>${capNote(list.length)}${list.slice(0, 100).map((p) => `<div class="rowl"><div><b>${esc(p.name || p.id)}</b><br><small class="muted">${new Date(p.at).toLocaleDateString()} · ${esc(p.method)} · ${esc(p.ref)}</small></div>${reused(p.ref) ? `<span class="chip sm bad">Reused reference</span>` : ""}<b>${peso(p.amount)}</b></div>`).join("") || `<p class="muted">No payments recorded yet.</p>`}</section>`;
      }
      const idle = () => (AD.rows || []).filter((r) => (r.last || 0) < Date.now() - 7 * 864e5).sort((a, b) => b.last - a.last);
      function adInactive() {
        if (!AD.rows) return needData;
        const list = idle();
        const gmailUrl = (r) => {
          const first = (r.name || "Future LPT").split(" ")[0];
          const sub = encodeURIComponent("TARA-LETS! Quick Review Check-in 💛");
          const body = encodeURIComponent(`Hi ${first}!\n\nWe noticed you haven't reviewed on TARA-LETS! for a few days. Even 10 items a day adds up fast before the LET!\n\nJump back in here: https://tara-lets.online/\n\n— Sir JC`);
          return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(r.email || "")}&su=${sub}&body=${body}`;
        };
        return `<section class="card">
          <div class="row-h"><h3>Inactive 7+ days (${list.length})</h3><div class="row m0"><button class="btn sm primary" data-act="adnudgeall"${list.length ? "" : " disabled"}>Notify All (Popup)</button><button class="btn sm" data-act="adcopyidle">Copy emails</button></div></div>
          ${capNote(list.length)}
          ${list.length ? `<div class="ad-stu-grid">${list.slice(0, 100).map((r) => {
            const daysAgo = r.last ? Math.floor((Date.now() - r.last) / 864e5) : null;
            return `<article class="ad-stu-card">
              <div class="ad-stu-top">
                <div class="ad-stu-id"><button class="link" data-act="adstudent" data-uid="${esc(r.id)}">${esc(r.name || r.id)}</button><small>${esc(r.email || "No email")}</small></div>
                <span class="chip sm bad">${daysAgo === null ? "Never synced" : `${daysAgo}d idle`}</span>
              </div>
              <div class="row m0">
                <button class="btn sm primary" data-act="adnudge" data-uid="${esc(r.id)}" data-name="${esc(r.name || "")}">Send Login Popup</button>
                ${r.email ? `<a class="btn sm" href="${gmailUrl(r)}" target="_blank" rel="noopener noreferrer">Email (Gmail)</a>` : ""}
              </div>
            </article>`;
          }).join("")}</div>` : `<p class="muted">Everyone has been active.</p>`}
        </section>`;
      }
      A.adnudge = (el) => {
        const uid = el.dataset.uid, first = (el.dataset.name || "Future LPT").split(" ")[0];
        modal(`Send Login Popup to ${esc(el.dataset.name || uid)}`, `<form class="itsm-edit-grid" data-submit="adnudgesend" data-uid="${esc(uid)}">
          <label>Message shown as popup when student logs in<textarea id="nudgeMsg" rows="4" required>Hi ${esc(first)}! We miss seeing you on TARA-LETS! 💛 Even 5–10 items today keeps your LET momentum strong. Let’s do a quick Fast Drill now!</textarea></label>
          <div class="row mt8"><button type="submit" class="btn primary">Send Notification</button><button type="button" class="btn" data-act="mclose">Cancel</button></div>
        </form>`);
      };
      A.adnudgesend = async (form) => {
        const uid = form.dataset.uid, msg = ($("#nudgeMsg")?.value || "").trim();
        if (!msg || !Cloud.fb) return;
        try {
          const { F, db } = Cloud.fb;
          await F.setDoc(F.doc(db, "userAccess", uid), { nudge: { id: "nd_" + Date.now(), msg, at: Date.now(), by: Cloud.uid } }, { merge: true });
          closeModal(); toast("Login popup notification queued!");
        } catch (e) { toast("Failed: " + (e.code || e.message)); }
      };
      A.adnudgeall = () => {
        const list = idle(); if (!list.length) return;
        modal(`Send Login Popup to ${list.length} Inactive Students`, `<form class="itsm-edit-grid" data-submit="adnudgeallgo">
          <label>Message shown as popup on their next login<textarea id="nudgeAllMsg" rows="4" required>Hi Future LPT! 💛 It’s been a few days since your last review on TARA-LETS!. Even 10 items a day builds huge momentum before the March 2027 LET — jump back in today!</textarea></label>
          <div class="row mt8"><button type="submit" class="btn primary">Queue Popup for ${list.length} Students</button><button type="button" class="btn" data-act="mclose">Cancel</button></div>
        </form>`);
      };
      A.adnudgeallgo = async () => {
        const list = idle(), msg = ($("#nudgeAllMsg")?.value || "").trim();
        if (!msg || !Cloud.fb) return;
        const { F, db } = Cloud.fb, nid = "nd_" + Date.now();
        try {
          await Promise.all(list.slice(0, 100).map((r) => F.setDoc(F.doc(db, "userAccess", r.id), { nudge: { id: nid, msg, at: Date.now(), by: Cloud.uid } }, { merge: true })));
          closeModal(); toast(`Login popup queued for ${Math.min(list.length, 100)} inactive students!`);
        } catch (e) { toast("Failed: " + (e.code || e.message)); }
      };
      function adMuted() {
        return `<section class="card"><h3>Muted in chat (${AD.muted.length})</h3>${AD.muted.map((m) => `<div class="rowl"><div>${esc(m.name || m.id)}</div><button class="btn sm" data-act="adunmute" data-id="${esc(m.id)}">Unmute</button></div>`).join("") || `<p class="muted">Nobody is muted. Use Mute on a chat message.</p>`}</section>`;
      }
      A.adcopyidle = () => navigator.clipboard?.writeText(idle().map((r) => r.email).filter(Boolean).join(", ")).then(() => toast("Emails copied. Paste them in BCC."));
      A.adstudent = (el) => {
        const r = (AD.rows || []).find((x) => x.id === el.dataset.uid); if (!r) return;
        const on = !!AD.access[r.id], blk = !!AD.blocked[r.id];
        const joined = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—";
        const lastIn = (r.lastLogin || r.last) ? new Date(r.lastLogin || r.last).toLocaleString() : "—";
        const weak = Object.entries(r.top || {}).filter(([, [a, c]]) => a >= 3 && pct(c, a) < CFG.passingScore).sort((a, b) => pct(a[1][1], a[1][0]) - pct(b[1][1], b[1][0])).slice(0, 8);
        const bdg = renderAdminBadges(r.id);
        modal(`View As: ${esc(r.name || "User")}`, `
          <div class="acct-box" style="margin-bottom:10px">
            <div class="row-h"><b>${esc(r.name || "Unnamed")}</b><span class="chip sm ${blk ? "bad" : on ? "ok" : ""}">${blk ? "Blocked" : on ? "EngMajor ₱50" : "Free Plan"}</span></div>
            <div class="muted" style="font-size:12.5px;margin-top:4px">${esc(r.email || "No email")} · UID: <code>${esc(r.id)}</code><br>Signed up: <b>${joined}</b> · Last login: <b>${lastIn}</b></div>
            ${bdg ? `<div class="adm-badges-wrap mt8">${bdg}</div>` : ""}
          </div>
          <div class="stats4"><div><b>${r.a || 0}</b><span>Answered</span></div><div><b>${pct(r.c, r.a)}%</b><span>Accuracy</span></div><div><b>${r.streak || 0}d</b><span>Streak</span></div><div><b>${r.mockPass || 0}</b><span>Mocks Passed</span></div></div>
          <h3 class="mt12">Weak Topics (What they see)</h3>
          ${weak.map(([k, [a, c]]) => bar(Bank.label(k), pct(c, a), `${c}/${a}`)).join("") || `<p class="muted">No weak topics detected yet.</p>`}
          <h3 class="mt12">Mock Exam History</h3>
          ${(r.mocks || []).slice().reverse().map((m) => `<div class="rowl"><div>${new Date(m.t).toLocaleDateString()}</div><span class="chip sm ${m.p ? "ok" : "bad"}">${pct(m.c, m.n)}% (${m.c}/${m.n})</span></div>`).join("") || `<p class="muted">No mock results synced yet.</p>`}
        `);
      };
      A.adresetpw = async (el) => {
        const email = (el.dataset.email || "").trim(), uid = el.dataset.uid || "";
        if (!email || !confirm(`Send a password reset email to ${email}?`)) return;
        try {
          await Cloud.resetPassword(email);
          logAdmin("Send Password Reset", email, `UID: ${uid}`);
          toast(`Password reset link sent to ${email}!`);
        } catch (e) { toast("Could not send password reset. " + Cloud.authErr(e)); }
      };
      A.adrefund = async (el) => {
        const uid = el.dataset.uid, name = el.dataset.name || uid;
        if (!uid || !confirm(`Mark ${name} as REFUNDED and revoke English Majorship access?`)) return;
        const { F, db } = Cloud.fb;
        const prev = !!AD.access[uid];
        AD.access[uid] = false; rerender(); // Optimistic UI
        try {
          await Promise.all([
            setUserAccess(uid, false),
            F.setDoc(F.doc(db, "accessRequests", uid), { status: "refunded", refundedAt: Date.now(), refundedBy: Cloud.uid }, { merge: true }).catch(() => {}),
            F.setDoc(F.doc(db, "payments", uid), { status: "refunded", refundedAt: Date.now() }, { merge: true }).catch(() => {}),
          ]);
          logAdmin("Refund & Revoke", name, `UID: ${uid} · ₱50 marked refunded`);
          toast(`Refunded & revoked access for ${name}.`);
        } catch (e) {
          AD.access[uid] = prev; rerender();
          toast("Refund update failed. Please check your connection and try again.");
        }
      };
      A.adblock = async (el) => {
        const uid = el.dataset.uid, name = el.dataset.name || uid;
        if (!uid || uid === Cloud.uid) return toast("You cannot block your own admin account.");
        const isBlk = !!AD.blocked[uid];
        if (!confirm(`${isBlk ? "Unblock" : "Block"} ${name}?`)) return;
        const { F, db } = Cloud.fb;
        const prev = AD.blocked[uid];
        if (isBlk) delete AD.blocked[uid]; else AD.blocked[uid] = { id: uid, name, at: Date.now() };
        rerender(); // Optimistic UI
        try {
          if (isBlk) {
            await F.deleteDoc(F.doc(db, "blocked", uid));
            logAdmin("Unblock User", name, `UID: ${uid}`);
            toast(`${name} unblocked.`);
          } else {
            await F.setDoc(F.doc(db, "blocked", uid), { name, by: Cloud.uid, at: Date.now(), reason: "Account suspended by administrator." });
            logAdmin("Block User", name, `UID: ${uid}`);
            toast(`${name} blocked.`);
          }
        } catch (e) {
          if (prev) AD.blocked[uid] = prev; else delete AD.blocked[uid];
          rerender();
          toast("Could not update block status. Try again.");
        }
      };
      A.aderrdel = async (el) => {
        const id = el.dataset.id; if (!id) return;
        const prev = AD.errors;
        AD.errors = AD.errors.filter((x) => x.id !== id); rerender(); // Optimistic UI
        try {
          await Cloud.fb.F.deleteDoc(Cloud.fb.F.doc(Cloud.fb.db, "errors", id));
          logAdmin("Clear Error", id, "Removed from client error log");
        } catch (_) { AD.errors = prev; rerender(); toast("Could not clear error entry."); }
      };
      A.admute = async (el) => {
        if (!Cloud.admin || !confirm("Mute " + (el.dataset.name || "this user") + " in chat?")) return;
        const { F, db } = Cloud.fb, m = { name: el.dataset.name, at: Date.now() };
        try { await F.setDoc(F.doc(db, "muted", el.dataset.id), m); AD.muted = [...AD.muted.filter((x) => x.id !== el.dataset.id), { id: el.dataset.id, ...m }]; toast("Muted."); } catch (e) { toast(e.message); }
      };
      A.adunmute = async (el) => {
        try { await Cloud.fb.F.deleteDoc(Cloud.fb.F.doc(Cloud.fb.db, "muted", el.dataset.id)); AD.muted = AD.muted.filter((x) => x.id !== el.dataset.id); rerender(); } catch (e) { toast(e.message); }
      };
      A.adunpub = async (el) => {
        const key = el.dataset.key;
        if (!confirm("Unpublish this file? Students will lose access to it.")) return;
        const { F, db } = Cloud.fb;
        try {
          await F.updateDoc(F.doc(db, "config", "premium"), new F.FieldPath("files", key), F.deleteField());
          await F.deleteDoc(F.doc(db, "premium", key));
          delete AD.premium[key]; delete Bank.cache[key]; Bank.topics = Bank.topics.filter((x) => x.key !== key); await IDB.set(key, null);
          toast("Unpublished."); rerender();
        } catch (e) { toast(e.message); }
      };
