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
        const fb = Cloud.fb || (await Cloud.init());
        if (!fb) return toast("Reporting needs internet.");
        if (!Cloud.uid) return toast("Please sign in to send a report.");
        try {
          const report = { qid: form.dataset.id, type: $("#repType").value, note: $("#repNote").value.trim(), uid: Cloud.uid || "guest", email: Cloud.user?.email || "", at: Date.now(), status: "open" };
          // a taken slot is refused by the rules, so try a few
          for (let n = 0; ; n++) {
            try { await fb.F.setDoc(fb.F.doc(fb.db, "reports", `${Cloud.uid}_${Math.floor(Math.random() * 50)}`), report); break; } catch (e) { if (n >= 7) throw e; }
          }
          closeModal(); toast("Report submitted. Thank you!");
        } catch (e) { toast("Could not submit report: " + (e.code || e.message)); }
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
        loadAdminBadges().then(() => { if (curRoute() === "chat") updateChatDOM(); });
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
        const bindSnap = (qRef, clientFilter) => {
          CHAT.unsub = F.onSnapshot(qRef, (snap) => {
            let docs = snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
            if (clientFilter) docs = docs.filter((m) => (m.channel || "General") === CHAT.ch);
            CHAT.msgs = filterWithin(docs, CFG.chatTtlMs);
            updateChatDOM();
          }, () => {
            if (!clientFilter) bindSnap(F.query(F.collection(db, "chat"), F.orderBy("at", "desc"), F.limit(80)), true);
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
        const recent = filterWithin(CHAT.msgs, CFG.chatTtlMs);
        if (!recent.length) return `<p class="muted center">No active messages in ${esc(CHAT.ch)} from the last 24 hours.</p>`;
        return recent.map((m) => {
          const me = Cloud.uid && m.uid === Cloud.uid, canDel = me || Cloud.admin;
          const ts = m.at?.toMillis ? m.at.toMillis() : Number(m.atMs || m.at) || 0;
          const time = ts ? new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
          const mute = Cloud.admin && !me ? `<button class="chat-del" data-act="admute" data-id="${esc(m.uid)}" data-name="${esc(m.name || "")}">Mute</button>` : "";
          const bdg = renderAdminBadges(m.uid, true);
          return `<div class="chat-msg${me ? " me" : ""}">${m.photo ? `<img class="chat-ava" src="${esc(m.photo)}" width="32" height="32" loading="lazy" decoding="async" alt="">` : `<div class="chat-ava">${esc((m.name || "?")[0].toUpperCase())}</div>`}<div class="chat-bubble"><div class="chat-meta"><b>${esc(m.name || "Reviewer")}</b>${bdg}<span>${esc(time)}</span>${mute}${canDel ? `<button class="chat-del" data-act="chatdel" data-id="${esc(m.id)}" aria-label="Delete">${ico("x", "sm")}</button>` : ""}</div><div>${esc(m.text)}</div></div></div>`;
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
      A.chatch = (el) => { CHAT.ch = el.dataset.v; CHAT.msgs = []; startChat(); $$('[data-act="chatch"]').forEach((b) => b.classList.toggle("on", b.dataset.v === CHAT.ch)); const box = $("#chatList"); if (box) box.innerHTML = `<div class="center muted"><div class="spin"></div></div>`; };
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
          batch.set(meta, { at: F.serverTimestamp(), day, count: prev?.day === day ? prev.count + 1 : 1, last: msg.id });
          batch.set(msg, {
            uid: Cloud.uid,
            name: (Cloud.user?.name || "Reviewer").slice(0, 80),
            photo: Cloud.user?.photo || "",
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
          const m = await Cloud.fb.F.getDoc(Cloud.fb.F.doc(Cloud.fb.db, "muted", Cloud.uid)).catch(() => null);
          toast(m?.exists() ? "An admin has muted you in chat." : "Could not send. You may have reached today’s limit, or your connection dropped.");
        } finally {
          CHAT._sending = false;
          if (btn) btn.disabled = chatLeftToday() <= 0;
        }
      };
      A.chatdel = async (el) => { if (!confirm("Delete message?")) return; try { await Cloud.fb.F.deleteDoc(Cloud.fb.F.doc(Cloud.fb.db, "chat", el.dataset.id)); } catch (_) {} };
      A.annsend = async () => {
        if (!Cloud.admin || !Cloud.fb) return toast("Admins only.");
        const inp = $("#annInp"), text = (inp?.value || "").trim();
        if (!text) return;
        inp.value = "";
        try {
          const { F, db } = Cloud.fb, now = Date.now();
          await F.addDoc(F.collection(db, "announcements"), {
            uid: Cloud.uid,
            name: Cloud.user?.name || "Admin",
            text,
            at: F.serverTimestamp(),
            atMs: now,
            expiresAt: F.Timestamp.fromMillis(now + CFG.announceTtlMs),
          });
          toast("Announcement posted.");
        } catch (e) { inp.value = text; toast("Could not post: " + (e.code || e.message)); }
      };
      A.anndel = async (el) => { if (!Cloud.admin || !confirm("Delete announcement?")) return; try { await Cloud.fb.F.deleteDoc(Cloud.fb.F.doc(Cloud.fb.db, "announcements", el.dataset.id)); } catch (_) {} };


      /* Lazy-loader for Admin Studio, Presentation, QOTD Poster & Admin Dashboard */
      let __adminPromise = null;
