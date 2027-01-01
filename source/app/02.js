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
          const syl = this.fetchSafe("data/syllabus.json", {}, 1, 8000).then((r) => (r.ok ? r.json() : null)).catch(() => null), stored = IDB.keys();
          try {
            const r = await this.fetchSafe("data/manifest.json", { cache: "no-cache" }, 2, 10000);
            if (r.ok) { const j = await r.json(); files = j.files || []; this.version = j.version || String(files.length); }
          } catch (_) {}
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
          try { const o = await syl; const at = (k) => { const i = o.indexOf(k); return i < 0 ? 1e6 : i; }; this.topics.sort((a, b) => ci(a.cat) - ci(b.cat) || a.group.localeCompare(b.group) || at(a.key) - at(b.key)); } catch (_) {}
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
          if (isEngKey(key) && Cloud.fb && canEngMajor()) { const s = await Cloud.fb.F.getDoc(Cloud.fb.F.doc(Cloud.fb.db, "premium", key)).catch(() => null); if (s?.exists()) text = s.data().text; }
          if (text === null) {
            const r = await fetch("data/" + tp.file.split("/").map(encodeURIComponent).join("/") + (tp.h ? `?v=${tp.h}` : ""));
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
        user: null, admin: false, engMajorUnlocked: false, accessReq: null, status: "idle", fb: null, seenRev: 0, last: 0, _t: null, _busy: false,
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
          } catch (_) { this.setStatus(navigator.onLine ? "err" : "off"); return null; }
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
            await fb.Au.updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
            if (this.user) this.user.name = cleanName;
          }
        },
        async resetPassword(email) {
          const fb = await this.init();
          if (!fb) throw new Error(t("cloud_off"));
          await fb.Au.sendPasswordResetEmail(fb.auth, email.trim());
        },
        async signOut() { await this.push(true).catch(() => {}); if (this.fb) await this.fb.Au.signOut(this.fb.auth); lsSet("let_signed", false); },
        async refreshAccess() {
          if (!this.uid || !this.fb) { this.engMajorUnlocked = false; this.accessReq = null; return false; }
          try {
            const { F, db } = this.fb;
            const [accSnap, reqSnap, blkSnap] = await Promise.all([
              F.getDoc(F.doc(db, "userAccess", this.uid)).catch(() => null),
              F.getDoc(F.doc(db, "accessRequests", this.uid)).catch(() => null),
              F.getDoc(F.doc(db, "blocked", this.uid)).catch(() => null),
            ]);
            if (!this.admin && blkSnap && blkSnap.exists()) {
              const reason = blkSnap.data()?.reason || "Your account has been suspended by the administrator.";
              await this.signOut().catch(() => {});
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
          } catch (_) { this.accessCheckFailed = true; }
          return this.engMajorUnlocked;
        },
        async onUser(u) {
          if (!u) { this.uid = null; this.user = null; this.admin = false; this.engMajorUnlocked = false; this.accessReq = null; this.seenRev = 0; Store.load(); this.setStatus("idle"); return refreshChrome(); }
          const createdAt = u.metadata?.creationTime ? Date.parse(u.metadata.creationTime) : (lsGet("let_created_" + u.uid, 0) || Date.now());
          lsSet("let_created_" + u.uid, createdAt);
          this.uid = u.uid; this.user = { name: u.displayName || (u.email || "").split("@")[0] || "Reviewer", email: u.email || "", photo: u.photoURL || "", createdAt, lastLogin: Date.now() };
          lsSet("let_signed", true);
          if (dlgEl()?.open && $("#authForm")) closeModal();
          const guest = Store.peek("guest"); Store.load(); this.setStatus("syncing"); refreshChrome();
          this.hydrateFailed = false;
          try { await this.pull(guest); await this.checkAdmin(); await this.refreshAccess(); await this.pullConfig(); this.setStatus("ok"); }
          catch (_) { this.hydrateFailed = true; this.setStatus(navigator.onLine ? "err" : "off"); }
          refreshChrome();
          if (typeof maybeShowSignedInPopups === "function") setTimeout(() => maybeShowSignedInPopups(), 250);
        },
        async pull(guest) {
          const { F, db } = this.fb, snap = await F.getDoc(F.doc(db, "users", this.uid));
          let d = Store.d;
          const isNew = !snap.exists();
          if (!isNew) { const x = snap.data(); this.seenRev = x.rev || 0; try { d = mergeData(d, JSON.parse(x.blob), "max"); } catch (_) {} }
          if (guest && guest.tot && guest.tot[0] + Object.keys(guest.mis || {}).length + Object.keys(guest.fc || {}).length > 0) { d = mergeData(d, guest, "sum"); Store.clearKey("guest"); }
          Store.d = d; Store.persist();
          if (isNew || !lsGet("let_stats_pushed_" + this.uid, false)) {
            await this.push(true).catch(() => {});
          } else {
            this.queue(true);
          }
        },
        async checkAdmin() { try { this.admin = (await this.fb.F.getDoc(this.fb.F.doc(this.fb.db, "admins", this.uid))).exists(); } catch (_) { this.admin = false; } },
        async pullConfig() {
          try {
            const p = await this.fb.F.getDoc(this.fb.F.doc(this.fb.db, "config", "premium"));
            for (const [key, m] of Object.entries(p.exists() ? p.data().files || {} : {})) {
              let tp = Bank.topic(key);
              if (!tp) Bank.topics.push((tp = { key, file: m.file, cat: "EngMajor", group: "English Majorship", label: key.split("--").pop().replace(/-/g, " ") }));
              tp.n = m.items; delete Bank.cache[key];
              if (m.at !== lsGet("let_p_" + key, 0)) { await IDB.set(key, null); lsSet("let_p_" + key, m.at); }
            }
          } catch (_) {}
          try {
            const fx = await this.fb.F.getDoc(this.fb.F.doc(this.fb.db, "config", "questionFixes"));
            if (fx.exists() && fx.data().items) {
              Bank.fixes = fx.data().items;
              Object.values(Bank.cache).forEach((qs) => Bank.applyFixes(qs));
            }
          } catch (_) {}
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
          } catch (_) {}
        },
        queue(now) { if (!this.uid || !this.fb) return; clearTimeout(this._t); this._t = setTimeout(() => this.push(), now ? 1500 : 120000); this._pending = true; },
        flush() { if (this._pending && this.uid && this.fb && navigator.onLine) this.push(); },
        statsDoc(d) {
          const sk = Store.streak(), best = d.mock.reduce((m, x) => Math.max(m, pct(x.c, x.n)), 0), top = {};
          for (const k in d.top) top[k] = [d.top[k][0], d.top[k][1]];
          const miss = Object.fromEntries(Object.entries(d.wrong || {}).sort((a, b) => b[1] - a[1]).slice(0, 20));
          return { mocks: d.mock.slice(-10).map((m) => ({ t: m.t, c: m.c, n: m.n, p: m.p })), miss, name: this.user.name, email: this.user.email, createdAt: this.user.createdAt || lsGet("let_created_" + this.uid, 0) || Date.now(), lastLogin: this.user.lastLogin || Date.now(), last: Date.now(), referredBy: String(lsGet("tara_ref", "") || "").slice(0, 60), a: d.tot[0], c: d.tot[1], ms: d.tot[2], xp: xpInfo(d).xp, streak: sk.cur, best: sk.best, mockN: d.mock.length, mockBest: best, mockPass: d.mock.filter((x) => x.p).length, top };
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
            email: (this.user?.email || "").slice(0, 80),
            msg: text,
            route: (location.hash || "#/home").slice(0, 80),
            at: Date.now(),
          }).catch(() => {});
        },
        async push(force) {
          if (!this.uid || !this.fb || this._busy || (!this._pending && !force)) return;
          clearTimeout(this._t); this._busy = true; this.setStatus("syncing");
          try {
            const { F, db } = this.fb, ref = F.doc(db, "users", this.uid), snap = await F.getDoc(ref);
            let d = Store.d, rrev = 0;
            if (snap.exists()) { const x = snap.data(); rrev = x.rev || 0; if (rrev > this.seenRev) { try { d = mergeData(d, JSON.parse(x.blob), "max"); } catch (_) {} } }
            d.rev = rrev + 1; let blob = JSON.stringify(d);
            if (blob.length > 900000) { d.sess = d.sess.slice(-40); d.mock = d.mock.slice(-20); blob = JSON.stringify(d); }
            await F.setDoc(ref, { blob, rev: d.rev, upd: Date.now() });
            if (!lsGet("let_optout_analytics", false)) {
              const sd = this.statsDoc(d);
              await F.setDoc(F.doc(db, "stats", this.uid), sd, { merge: true });
              lsSet("let_stats_pushed_" + this.uid, true);
              const accN = pct(sd.c, sd.a), mocksN = sd.mockPass || 0;
              await F.setDoc(F.doc(db, "leaderboard", this.uid), {
                name: (sd.name || "Reviewer").split(" ")[0].slice(0, 40),
                photo: (this.user?.photo || "").slice(0, 300),
                xp: sd.xp, a: sd.a, c: sd.c, streak: sd.streak, acc: accN, mocks: mocksN,
                power: calcPower({ a: sd.a, c: sd.c, streak: sd.streak, mocks: mocksN }),
                at: F.serverTimestamp(),
              }).catch(() => {});
            }
            Store.d = d; Store.persist(); this.seenRev = d.rev; this.last = Date.now(); this._pending = false; this.setStatus("ok");
          } catch (_) { this.setStatus(navigator.onLine ? "err" : "off"); }
          finally { this._busy = false; }
        },
      });
      function calcPower(r) {
        const a = Number(r?.a) || 0, c = Number(r?.c) || 0, sk = Number(r?.streak) || 0, mk = Number(r?.mocks) || 0;
        return Math.round(c * (a ? c / a : 0) + sk * 15 + mk * 120);
      }
      const BADGES_CACHE = { map: {}, at: 0, loading: null };
      async function loadAdminBadges(force = false) {
        if (!force && BADGES_CACHE.at && Date.now() - BADGES_CACHE.at < 300000) return BADGES_CACHE.map;
        if (BADGES_CACHE.loading) return BADGES_CACHE.loading;
        BADGES_CACHE.loading = (async () => {
          try {
            const fb = Cloud.fb || (await Cloud.init());
            if (!fb) return BADGES_CACHE.map;
            const snap = await fb.F.getDoc(fb.F.doc(fb.db, "config", "badges"));
            BADGES_CACHE.map = snap.exists() ? (snap.data() || {}) : {};
            BADGES_CACHE.at = Date.now();
          } catch (_) {}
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
        return `<div class="chips play-chips snap-x">${q.lv ? `<span class="chip sm lv">${q.lv}</span>` : ""}${catLbl ? `<span class="chip sm">${esc(catLbl)}</span>` : ""}${tp?.group ? `<span class="chip sm">${esc(tp.group)}</span>` : ""}${subLbl ? `<span class="chip sm">${esc(subLbl)}</span>` : ""}</div>`;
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
        const xp = (d.tot[1] || 0) * 10 + (d.sess?.length || 0) * 5 + (d.mock?.filter((m) => m.p).length || 0) * 50;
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

