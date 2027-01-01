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
      A.share = async () => { const data = { title: "TARA-LETS!", text: t("share_text"), url: location.href.split("#")[0] }; if (navigator.share) return navigator.share(data).catch(() => {}); navigator.clipboard?.writeText(data.url).then(() => toast(t("copied"))); };
      A.mclose = closeModal;
      A.signin = () => { closeModal(); Cloud.signIn(); };
      A.delacct = () => modal("Delete your account?", `<p>This permanently removes your sign-in, synced progress and leaderboard entry. Payment records are kept; contact support to ask about them.</p><button type="button" class="btn bad" data-act="delacctyes">Delete permanently</button> <button type="button" class="btn" data-act="mclose">Cancel</button>`);
      A.delacctyes = async () => {
        const fb = Cloud.fb, u = fb?.auth.currentUser;
        if (!u) return toast("Please sign in first.");
        // Firebase only deletes a recently signed-in account, so check before removing any data
        if (Date.now() - Date.parse(u.metadata.lastSignInTime) > 4 * 60e3) return toast("For safety, sign out, sign in again, then delete.");
        try {
          Cloud.uid = null;
          for (const c of ["users", "stats", "leaderboard"]) await fb.F.deleteDoc(fb.F.doc(fb.db, c, u.uid));
          await fb.Au.deleteUser(u);
          localStorage.clear();
          location.reload();
        } catch (e) { Cloud.uid = u.uid; toast("Could not delete everything. Check your connection and try again."); }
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
          <p class="muted" style="font-size:13px">EngMajor status: <b>${canEngMajor() ? "Unlocked" : Cloud.accessReq?.status === "pending" ? "Pending approval" : Cloud.accessReq?.status === "rejected" ? "Not approved" : "Locked"}</b></p>
          ${engPromo}
          <div class="row"><button class="btn primary" data-act="sync">${t("sync_now")}</button>${Cloud.admin ? `<a class="btn tonal" href="${routeHash("admin")}" data-act="mclose">${t("admin")}</a>` : ""}<button class="btn bad" data-act="signout">${t("signout")}</button>${Cloud.admin ? "" : `<button class="btn bad" data-act="delacct">Delete my account</button>`}</div>
          ${privacyBox}`);
        modal("Sign In", `<p class="muted">${t("guest_note")}</p>
          ${authFormHtml(false)}
          ${engPromo}
          ${privacyBox}`);
      };

      function accessStatusHtml() {
        const req = Cloud.accessReq, st = canEngMajor() ? "approved" : req?.status;
        const msg = st === "approved" ? "Approved. English Majorship is unlocked."
          : st === "pending" ? `Request submitted (Ref: ${esc(req.ref)}). Waiting for admin approval.`
          : st === "rejected" ? "Your request was not approved. Check your reference number, then submit it again."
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
        toast(canEngMajor() ? "Approved. English Majorship is unlocked." : st === "pending" ? "Still waiting for admin approval." : st === "rejected" ? "Your request was not approved." : "No active approval found.");
      };
      A.payqr = () => {
        const reqHtml = Cloud.uid
          ? `<div class="uid-box"><span style="flex:1"><b>Your UID:</b> ${esc(Cloud.uid)}</span><button type="button" class="btn sm" data-act="copyuid">${ico("copy", "sm")} Copy</button></div>
             ${accessStatusHtml()}${canEngMajor() || Cloud.accessReq?.status === "pending" ? "" : `<form class="acct-box" data-submit="submitpay"><h4>Submit Payment Reference</h4><div class="grid2"><label>Method<select id="payMethod"><option>GCash</option><option>Bank Transfer</option></select></label><label>Reference No.<input id="payRef" type="text" required maxlength="60" placeholder="e.g. 1234 5678 9012"></label></div><label class="check mt8"><input type="checkbox" required><span>I agree to the Terms of Service, Privacy Policy (RA 10173), and Refund Policy.</span></label><button class="btn primary sm mt8" type="submit">Submit for Approval</button></form>`}`
          : `<button class="acct-gbtn" data-act="signin">${GOOGLE_G}<span>Sign in with Google first</span></button>`;
        modal("Unlock EngMajor (₱50)", `<p class="muted">1. Sign in with Google · 2. Pay ₱50 via GCash/Bank QR · 3. Submit your reference number below (or email receipt + UID to <b>john.sicad.dela.cruz@gmail.com</b>).</p>
          <div class="row m0" style="justify-content:center;margin-bottom:8px"><button type="button" class="btn sm tonal" data-act="engpreview">${ico("drills", "sm")} Try 10-Item Free Preview First</button></div>
          <div class="payqr-qrgrid"><div class="acct-box payqr-qr"><h4>GCash</h4><img src="assets/qr-gcash.png.jpg" width="220" height="220" loading="lazy" decoding="async" alt="GCash QR code for ₱50 EngMajor unlock"></div><div class="acct-box payqr-qr"><h4>Bank</h4><img src="assets/qr-bank.png.jpg" width="220" height="220" loading="lazy" decoding="async" alt="Bank transfer QR code for ₱50 EngMajor unlock"></div></div>
          ${reqHtml}`);
      };
      A.submitpay = async () => {
        if (!Cloud.uid || !Cloud.fb) return toast("Please sign in first.");
        const ref = ($("#payRef")?.value || "").trim(), method = $("#payMethod")?.value || "GCash";
        if (!ref) return;
        try {
          await Cloud.fb.F.setDoc(Cloud.fb.F.doc(Cloud.fb.db, "accessRequests", Cloud.uid), { uid: Cloud.uid, name: Cloud.user?.name || "", email: Cloud.user?.email || "", method, ref, status: "pending", at: Date.now() });
          Cloud.accessReq = { method, ref, status: "pending" };
          toast("Payment reference submitted!"); A.payqr();
        } catch (e) { toast("Could not submit: " + (e.code || e.message)); }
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
        if (chatBadgeUnsub || !navigator.onLine) return;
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
        const keep = r === "admin" && app.querySelector(".ad-tabs"), ky = scrollY, kx = keep ? keep.scrollLeft : 0;
        if (keep) queueMicrotask(() => { const s = app.querySelector(".ad-tabs"); if (s) { s.scrollLeft = kx; scrollTo({ top: ky, behavior: "instant" }); } });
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
          try { prompted = sessionStorage.getItem("tara_signin_prompted") === "1"; } catch (_) {}
          if (!prompted) {
            try { sessionStorage.setItem("tara_signin_prompted", "1"); } catch (_) {}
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

