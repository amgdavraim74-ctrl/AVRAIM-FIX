/* database.js - shared online database (Firebase Firestore). Same API as LocalDB, so script.js barely changes. */
(function () {
 var CFG = {
 apiKey: "AIzaSyDwUOSZ6vZy0nhARTmERjbakGLzTvjgAY4",
 authDomain: "database-315d2.firebaseapp.com",
 projectId: "database-315d2",
 messagingSenderId: "180624667751",
 appId: "1:180624667751:web:b59eca47405f6adb3490c2"
 };
 var COLS = ["devices", "parts", "brands", "cats", "items", "entries", "days", "counters", "drafts"];
 var V = "10.12.2", B = "https://www.gstatic.com/firebasejs/" + V + "/";
 var QT = String.fromCharCode(34);
 if (!window.AvrMode) { var ms = document.createElement("script"); ms.src = "mode.js"; document.head.appendChild(ms); }
 if (!window.AvrNav) { var ns = document.createElement("script"); ns.src = "nav.js"; document.head.appendChild(ns); }
 var fs = null, fb = null, cache = {}, subs = {}, errs = {}, hooked = {}, ready = null;
 /* ---------- load script.js (after this file defined CloudDB) ---------- */
 function boot() {
 var s = document.createElement("script");
 s.src = "script.js";
 s.onload = function () {
 if (document.readyState !== "loading") document.dispatchEvent(new Event("DOMContentLoaded"));
 };
 document.body.appendChild(s);
 }
 /* ---------- helpers ---------- */
 function split(p) { var i = p.indexOf("/"); return [p.slice(0, i), p.slice(i + 1)]; }
 function clone(v) { return JSON.parse(JSON.stringify(v)); }
 function wait(p) { return Promise.race([p, new Promise(function (r) { setTimeout(r, 4000); })]); }
 function snap(c) {
 return {
 docs: Object.keys(cache[c] || {}).map(function (id) {
 return { id: id, data: function () { return cache[c][id]; } };
 })
 };
 }
 function notify(c) {
 (subs[c] || []).slice().forEach(function (f) {
 try { f(snap(c)); } catch (e) { console.error(e); }
 });
 }
 function hook(c, done) {
 if (hooked[c]) return;
 hooked[c] = 1;
 var first = true;
 function fin() { if (done && first) { first = false; done(); } }
 fs.collection(c).onSnapshot(function (s) {
 var m = {};
 s.forEach(function (d) { m[d.id] = d.data(); });
 cache[c] = m;
 notify(c);
 fin();
 }, function (e) {
 console.error(e);
 (errs[c] || []).slice().forEach(function (f) { try { f(e); } catch (x) {} });
 fin();
 });
 }
 function loadJs(src) {
 return new Promise(function (ok, bad) {
 var s = document.createElement("script");
 s.src = src; s.onload = ok; s.onerror = function () { bad(new Error("load " + src)); };
 document.head.appendChild(s);
 });
 }
 /* ---------- the API used by script.js ---------- */
 var api = {
 doc: function (p) {
 if (fb) return fb.doc(p);
 var a = split(p), c = a[0], id = a[1];
 function ref() { return fs.collection(c).doc(id); }
 function pack(v) { return { id: id, exists: v !== undefined, data: function () { return v; } }; }
 return {
 get: function () {
 return ref().get().then(function (d) { return pack(d.exists ? d.data() : undefined); },
 function () { return pack((cache[c] || {})[id]); });
 },
 set: function (v) {
 (cache[c] = cache[c] || {})[id] = clone(v); notify(c);
 return wait(ref().set(v));
 },
 update: function (patch) {
 var cur = (cache[c] || {})[id];
 if (cur === undefined) throw new Error("missing " + p);
 Object.assign(cur, clone(patch)); notify(c);
 return wait(ref().update(patch));
 },
 delete: function () {
 if (cache[c]) delete cache[c][id];
 notify(c);
 return wait(ref().delete());
 }
 };
 },
 collection: function (c) {
 if (fb) return fb.collection(c);
 hook(c);
 return {
 onSnapshot: function (cb, err) {
 (subs[c] = subs[c] || []).push(cb);
 if (err) (errs[c] = errs[c] || []).push(err);
 setTimeout(function () { cb(snap(c)); }, 0);
 return function () { subs[c] = subs[c].filter(function (f) { return f !== cb; }); };
 }
 };
 },
 dump: function () {
 if (fb) return fb.dump();
 var o = {};
 Object.keys(cache).forEach(function (c) {
 Object.keys(cache[c]).forEach(function (id) { o[c + "/" + id] = cache[c][id]; });
 });
 return o;
 },
 load: function (o) {
 if (fb) return fb.load(o);
 var keys = Object.keys(o), touched = {}, jobs = [], i, b;
 keys.forEach(function (p) {
 var a = split(p);
 (cache[a[0]] = cache[a[0]] || {})[a[1]] = clone(o[p]);
 touched[a[0]] = 1;
 });
 Object.keys(touched).forEach(notify);
 for (i = 0; i < keys.length; i += 400) {
 b = fs.batch();
 keys.slice(i, i + 400).forEach(function (p) {
 var a = split(p);
 b.set(fs.collection(a[0]).doc(a[1]), o[p]);
 });
 jobs.push(b.commit());
 }
 return wait(Promise.all(jobs));
 },
 init: function () {
 return ready.then(function () { return api; }).catch(function (e) {
 console.error("cloud database unavailable, using this device only", e);
 if (typeof LocalDB0 === "undefined") throw e;
 return LocalDB0.init().then(function (a) { fb = a; return api; });
 });
 }
 };
 /* ---------- login gate: glass card. Nobody sees data until signed in AND approved by the owner ---------- */
 var SG_CSS = [
 "#sg-ov{--g-bg:#07080b;--g-tx:#fff;--g-mut:rgba(255,255,255,.62);--g-ln:rgba(255,255,255,.34);--g-shc:#fff;--g-bd:rgba(255,255,255,.2);",
 "--g-b1:rgba(255,255,255,.1);--g-b2:rgba(255,255,255,.3);--g-er:#ff9d9d;--g-ok:#7be0a0;--g-af:#17191f;--g-vg:rgba(0,0,0,.7);",
 "--g-c1:rgba(255,255,255,.1);--g-c2:rgba(255,255,255,.03);--g-sh:rgba(0,0,0,.65);--g-lt:rgba(255,255,255,.07);--g-lt2:rgba(255,255,255,.28)}",
 "html[data-mode=light] #sg-ov{--g-bg:#e7eef9;--g-tx:#0f1b33;--g-mut:rgba(15,27,51,.62);--g-ln:rgba(15,27,51,.32);--g-shc:#5272b0;",
 "--g-bd:rgba(255,255,255,.95);--g-b1:rgba(255,255,255,.55);--g-b2:rgba(15,27,51,.28);--g-er:#c62828;--g-ok:#138a4b;--g-af:#f1f5fd;",
 "--g-vg:rgba(180,200,235,.7);--g-c1:rgba(255,255,255,.7);--g-c2:rgba(255,255,255,.35);--g-sh:rgba(40,70,140,.25);",
 "--g-lt:rgba(255,255,255,.35);--g-lt2:rgba(255,255,255,.95)}",
 "#sg-ov{position:fixed;inset:0;z-index:2147483000;background:var(--g-bg) !important;display:flex;flex-direction:column;",
 "align-items:center;padding:16px;direction:rtl;overflow:auto;font-family:Tahoma,Arial,sans-serif;color:var(--g-tx)}",
 "#sg-ov::after{content:'';position:fixed;inset:0;pointer-events:none;",
 "background:radial-gradient(ellipse at 50% 45%,transparent 35%,var(--g-vg) 100%)}",
 "#sg-ov,#sg-ov *{color:var(--g-tx) !important;box-sizing:border-box}",
 "#sg-bg{position:fixed;inset:0;width:100%;height:100%;color:var(--g-shc) !important;pointer-events:none}",
 "#sg-bg polygon{fill:currentColor;stroke:currentColor;stroke-width:1px;vector-effect:non-scaling-stroke;stroke-opacity:.13}",
 "#sg-ov .bt{margin:auto 0 18px;position:relative;z-index:1;font:700 22px Arial;letter-spacing:.4em;padding-left:.4em}",
 "#sg-ov .c{position:relative;z-index:1;margin:0 0 auto;width:100%;max-width:780px;display:flex;flex-direction:row;direction:ltr;",
 "border-radius:24px;border:1px solid var(--g-bd) !important;overflow:hidden;",
 "background:linear-gradient(135deg,var(--g-c1),var(--g-c2)) !important;",
 "-webkit-backdrop-filter:blur(18px) !important;backdrop-filter:blur(18px) !important;box-shadow:0 30px 80px var(--g-sh) !important}",
 "#sg-ov .c.li{flex-direction:row-reverse}",
 "#sg-ov .c.one{max-width:380px}#sg-ov .c.one::before{display:none}",
 "#sg-ov .c::before{content:'';position:absolute;inset:0;pointer-events:none;",
 "background:linear-gradient(100deg,var(--g-lt) 0 50%,transparent 50%),",
 "linear-gradient(100deg,transparent 49.7%,var(--g-lt2) 50%,transparent 50.4%)}",
 "#sg-ov .side{position:relative;z-index:1;flex:1;padding:46px 40px;direction:rtl;text-align:right;display:flex;",
 "flex-direction:column;justify-content:center;align-items:flex-start}",
 "#sg-ov .c.one .side{padding:34px 26px;text-align:center;align-items:stretch}",
 "#sg-ov .f{align-items:stretch}",
 "#sg-ov .c.an .side{animation:sgIn .5s cubic-bezier(.2,.9,.3,1) both}",
 "@keyframes sgIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
 "#sg-ov h2{margin:0 0 10px;font-size:30px;line-height:1.25;font-weight:800}",
 "#sg-ov h3{margin:0 0 20px;font-size:24px;font-weight:800}",
 "#sg-ov p{margin:0 0 20px;color:var(--g-mut) !important;font-size:14px;line-height:1.8}",
 "#sg-ov .fl{position:relative;display:block;margin:0 0 12px}",
 "#sg-ov .fl svg{position:absolute;right:2px;top:50%;margin-top:-9px;width:18px;height:18px;fill:none;stroke:currentColor;",
 "stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.65;pointer-events:none}",
 "#sg-ov input{display:block;width:100%;margin:0;padding:11px 28px 11px 4px !important;font-size:16px;border-radius:0 !important;",
 "background:transparent !important;border:0 !important;border-bottom:1px solid var(--g-ln) !important;",
 "color:var(--g-tx) !important;outline:none;text-align:right;direction:ltr;transition:border-color .25s}",
 "#sg-ov input.n{direction:rtl}",
 "#sg-ov input:focus{border-bottom-color:var(--g-tx) !important}",
 "#sg-ov input::placeholder{color:var(--g-mut) !important;opacity:1}",
 "#sg-ov input:-webkit-autofill{-webkit-box-shadow:0 0 0 1000px var(--g-af) inset !important;-webkit-text-fill-color:var(--g-tx) !important}",
 "#sg-ov .go,#sg-ov .gh{display:block;font-family:inherit;font-weight:700;cursor:pointer;border-radius:999px !important;",
 "background:var(--g-b1) !important;border:1px solid var(--g-b2) !important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18) !important;",
 "transition:transform .15s,background .25s,border-color .25s}",
 "#sg-ov .go{width:100%;padding:12px;font-size:16px;margin-top:10px}",
 "#sg-ov .gh{width:auto;padding:9px 22px;font-size:14px}",
 "#sg-ov .go:hover,#sg-ov .gh:hover{background:var(--g-b2) !important}",
 "#sg-ov .go:active,#sg-ov .gh:active{transform:scale(.97)}",
 "#sg-ov .go:disabled{opacity:.55}",
 "#sg-ov .ln{display:block;width:100%;background:none !important;border:0 !important;font-size:14px;margin-top:12px;",
 "cursor:pointer;padding:4px;font-family:inherit;text-align:center;color:var(--g-mut) !important}",
 "#sg-ov .ln:hover{color:var(--g-tx) !important;text-decoration:underline}",
 "#sg-ov .ln.mo{display:none}",
 "#sg-ov .er{color:var(--g-er) !important;font-size:14px;min-height:20px;margin:0 0 4px}",
 "#sg-ov .er.ok{color:var(--g-ok) !important}",
 "#sg-ov .sp{width:34px;height:34px;margin:6px auto 14px;border-radius:50%;border:3px solid var(--g-ln);",
 "border-top-color:var(--g-tx);animation:sgSp .8s linear infinite}",
 "@keyframes sgSp{to{transform:rotate(360deg)}}",
 "@media(max-width:680px){#sg-ov .c,#sg-ov .c.li,#sg-ov .c.su{flex-direction:column-reverse;max-width:400px}",
 "#sg-ov .side{padding:26px 22px}#sg-ov h2{font-size:24px}#sg-ov .ln.mo{display:block}",
 "#sg-ov .c::before{display:none}#sg-ov .side.w{background:var(--g-lt) !important;border-top:1px solid var(--g-b2)}}"
 ].join("");
 var IC = {
 u: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
 m: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
 l: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
 };
 function esc(s) { return String(s || "").replace(/[<>&]/g, "").split(QT).join(""); }
 function shards() {
 var cols = 8, rows = 6, pts = [], seed = 11, i, j, o = "", a, b, c, d;
 function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
 function pt(p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }
 function tri(x, y, z) {
 o += '<polygon points="' + pt(x) + " " + pt(y) + " " + pt(z) + '" fill-opacity="' + (rnd() * 0.15).toFixed(3) + '"' +
 (rnd() < 0.16 ? ' stroke-opacity=".38"' : "") + "/>";
 }
 for (j = 0; j <= rows; j++) {
 for (i = 0; i <= cols; i++) {
 pts.push([i * 100 / cols + (i > 0 && i < cols ? (rnd() - 0.5) * 9 : 0),
 j * 100 / rows + (j > 0 && j < rows ? (rnd() - 0.5) * 11 : 0)]);
 }
 }
 for (j = 0; j < rows; j++) {
 for (i = 0; i < cols; i++) {
 a = pts[j * (cols + 1) + i]; b = pts[j * (cols + 1) + i + 1];
 c = pts[(j + 1) * (cols + 1) + i + 1]; d = pts[(j + 1) * (cols + 1) + i];
 if ((i + j) % 2) { tri(a, b, d); tri(b, c, d); } else { tri(a, b, c); tri(a, c, d); }
 }
 }
 return '<svg id="sg-bg" viewBox="0 0 100 100" preserveAspectRatio="none">' + o + "</svg>";
 }
 function sgMsg(e) {
 var c = (e && e.code) || "";
 if (/invalid-email/.test(c)) return "\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0645\u0634 \u0645\u0638\u0628\u0648\u0637";
 if (/weak-password/.test(c)) return "\u0627\u0644\u0628\u0627\u0633\u0648\u0631\u062f \u0644\u0627\u0632\u0645 6 \u062e\u0627" +
 "\u0646\u0627\u062a \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644";
 if (/email-already/.test(c)) return "\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u062f\u0647 \u0645\u0633\u062c\u0651\u0644" +
 " \u0642\u0628\u0644 \u0643\u062f\u0647\u060c \u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644";
 if (/wrong-password|invalid-credential|user-not-found|invalid-login/.test(c)) return "\u0627\u0644\u0625\u064a\u0645\u064a" +
 "\u0644 \u0623\u0648 \u0627\u0644\u0628\u0627\u0633\u0648\u0631\u062f \u063a\u0644\u0637";
 if (/too-many/.test(c)) return "\u0645\u062d\u0627\u0648\u0644\u0627\u062a \u0643\u062a\u064a\u0631 \u0623\u0648\u064a\u060c" +
 " \u0627\u0633\u062a\u0646\u0649 \u062f\u0642\u064a\u0642\u0629 \u0648\u062c\u0631\u0651\u0628";
 if (/network/.test(c)) return "\u0645\u0641\u064a\u0634 \u0625\u0646\u062a\u0631\u0646\u062a";
 if (/operation-not-allowed|configuration-not-found/.test(c)) return "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e" +
 "\u0648\u0644 \u0628\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0645\u0634 \u0645\u0641\u0639\u0651\u0644 \u0641\u064a Fire" +
 "base";
 return "\u062d\u0635\u0644 \u062e\u0637\u0623: " + (c || (e && e.message) || "");
 }
 function gate() {
 return new Promise(function (ok) {
 var au = firebase.auth(), done = false, unDoc = null, ov, st, card, view = "login", last = "", err = "", info = "";
 var busy = false, wantName = "", wantMail = "";
 st = document.createElement("style"); st.textContent = SG_CSS; document.head.appendChild(st);
 ov = document.createElement("div"); ov.id = "sg-ov";
 ov.innerHTML = shards() + '<div class="bt">AVRAIM</div>';
 card = document.createElement("div"); card.className = "c"; ov.appendChild(card);
 function one(h) { card.className = "c one"; card.innerHTML = '<div class="side">' + h + "</div>"; last = view; }
 function fld(id, ph, ty, ic, ac, val, cls) {
 return '<label class="fl">' + IC[ic] + '<input id="' + id + '" type="' + ty + '" placeholder="' + ph + '" autocomplete="' + ac + '"' +
 (cls ? ' class="' + cls + '"' : "") + (val ? ' value="' + esc(val) + '"' : "") + "></label>";
 }
 function draw() {
 var msg = '<div class="er">' + err + "</div>", inf = info ? '<div class="er ok">' + info + "</div>" : "", su = view === "signup", w, f;
 if (view === "busy") { one('<div class="sp"></div><p>\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u062d\u0642\u0642...</p>'); return; }
 if (view === "wait") {
 one("<h3>\u0628\u0646\u0633\u062a\u0646\u0649 \u0645\u0648\u0627\u0641\u0642\u0629 \u0627\u0644\u0645\u0627\u0644\u0643" +
 "</h3><p>\u062d\u0633\u0627\u0628\u0643 \u0627\u062a\u0633\u062c\u0651\u0644. \u0623\u0648\u0644 \u0645\u0627 \u0627\u0644\u0645" +
 "\u0627\u0644\u0643 \u064a\u0648\u0627\u0641\u0642 \u0647\u062a\u062f\u062e\u0644 \u0644\u0648\u062d\u062f\u0643 \u0645\u0646" +
 " \u063a\u064a\u0631 \u0645\u0627 \u062a\u0639\u0645\u0644 \u062d\u0627\u062c\u0629.</p>" +
 '<button class="ln" data-g="out">\u062a\u0633\u062c\u064a\u0644 \u062e\u0631\u0648\u062c</button>');
 return;
 }
 if (view === "blocked") {
 one("<h3>\u0627\u0644\u062d\u0633\u0627\u0628 \u0645\u0648\u0642\u0648\u0641</h3><p>\u0627\u0644\u0645\u0627\u0644\u0643" +
 " \u0645\u0627 \u0648\u0627\u0641\u0642\u0634 \u0639\u0644\u0649 \u0627\u0644\u062d\u0633\u0627\u0628 \u062f\u0647.</p>" + '<' +
 'button class="ln" data-g="out">\u062a\u0633\u062c\u064a\u0644 \u062e\u0631\u0648\u062c</button>');
 return;
 }
 w = su ? "<h2>\u0623\u0647\u0644\u0627\u064b \u0628\u064a\u0643 \u062a\u0627\u0646\u064a!</h2><p>\u0639\u0646\u062f\u0643" +
 " \u062d\u0633\u0627\u0628\u061f \u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u0628\u0628\u064a\u0627\u0646\u0627" +
 "\u062a\u0643.</p>" + '<button class="gh" data-g="sw">\u062f\u062e\u0648\u0644 \u2190</button>' :
 "<h2>\u0623\u0647\u0644\u0627\u064b \u0628\u064a\u0643!</h2><p>\u0644\u0633\u0647 \u062c\u062f\u064a\u062f\u061f \u0627" +
 "\u0639\u0645\u0644 \u062d\u0633\u0627\u0628 \u0648\u0627\u0628\u062f\u0623 \u0634\u063a\u0644\u0643 \u0641\u064a \u0627\u0644" +
 "\u0648\u0631\u0634\u0629.</p>" + '<button class="gh" data-g="sw">\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628 \u2190' +
 '</button>';
 f = "<h3>" + (su ? "\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628" : "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644" +
 "\u062f\u062e\u0648\u0644") + "</h3>" + '<form id="sg-f" autocomplete="on">' +
 (su ? fld("sg-n", "\u0627\u0633\u0645\u0643", "text", "u", "name", wantName, "n") : "") +
 fld("sg-e", "Email", "email", "m", "email", wantMail, "") +
 fld("sg-p", "Password", "password", "l", su ? "new-password" : "current-password", "", "") + msg + inf +
 '<button class="go" type="submit"' + (busy ? " disabled" : "") + ">" + (su ? "\u0625\u0646\u0634\u0627\u0621 \u0627\u0644" +
 "\u062d\u0633\u0627\u0628" : "\u062f\u062e\u0648\u0644") + "</button></form>" +
 (su ? "" : '<button class="ln" data-g="fg">\u0646\u0633\u064a\u062a \u0627\u0644\u0628\u0627\u0633\u0648\u0631\u062f</button>') +
 '<button class="ln mo" data-g="sw">' + (su ? "\u0639\u0646\u062f\u064a \u062d\u0633\u0627\u0628\u060c \u062a\u0633\u062c" +
 "\u064a\u0644 \u062f\u062e\u0648\u0644" : "\u0645\u0639\u0646\u062f\u064a\u0634 \u062d\u0633\u0627\u0628\u060c \u0625\u0646\u0634" +
 "\u0627\u0621 \u062d\u0633\u0627\u0628") + "</button>";
 card.className = "c " + (su ? "su" : "li") + (view !== last ? " an" : "");
 card.innerHTML = '<div class="side w">' + w + '</div><div class="side f">' + f + "</div>";
 last = view;
 }
 function show(v) { view = v; draw(); }
 function finish(u) {
 if (done) return;
 done = true;
 window.CURRENT_USER = { uid: u.uid, name: u.name || "", email: u.email || "", role: u.role };
 if (unDoc) unDoc();
 ov.remove(); st.remove();
 loadJs("staff.js").catch(function () {});
 ok();
 }
 function watch(user) {
 if (unDoc) unDoc();
 unDoc = fs.doc("users/" + user.uid).onSnapshot(function (d) {
 var u = d.data();
 if (!u || done) return;
 if (u.role === "staff" || u.role === "owner") finish({ uid: user.uid, name: u.name, email: u.email, role: u.role });
 else if (u.role === "blocked") show("blocked");
 else show("wait");
 }, function (e) { err = sgMsg(e); show("login"); });
 }
 function enter(user) {
 show("busy");
 fs.doc("users/" + user.uid).get().then(function (d) {
 var nm, row;
 if (d.exists) return watch(user);
 nm = wantName || user.displayName || (user.email || "").split("@")[0];
 row = { name: nm, email: user.email || "", role: "pending", createdAt: firebase.firestore.FieldValue.serverTimestamp() };
 return fs.doc("config/owner").get().then(function (o) {
 var b;
 if (o.exists) {
 return fs.doc("invites/" + String(user.email || "").toLowerCase()).get().then(function (iv) {
 if (iv.exists) row.role = "staff";
 }, function () {}).then(function () { return fs.doc("users/" + user.uid).set(row); });
 }
 row.role = "owner";
 b = fs.batch();
 b.set(fs.doc("config/owner"), { uid: user.uid });
 b.set(fs.doc("users/" + user.uid), row);
 return b.commit();
 }).then(function () { watch(user); });
 }).catch(function (e) { err = sgMsg(e); au.signOut(); show("login"); });
 }
 ov.addEventListener("click", function (e) {
 var g = e.target && e.target.getAttribute && e.target.getAttribute("data-g"), em;
 if (!g) return;
 err = ""; info = "";
 if (g === "sw") show(view === "signup" ? "login" : "signup");
 else if (g === "out") { if (unDoc) unDoc(); au.signOut(); show("login"); }
 else if (g === "fg") {
 em = (document.getElementById("sg-e") || {}).value || "";
 if (!em) { err = "\u0627\u0643\u062a\u0628 \u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0627\u0644\u0623\u0648\u0644"; draw(); return; }
 au.sendPasswordResetEmail(em).then(function () { info = "\u0628\u0639\u062a\u0646\u0627\u0644\u0643 \u0644\u064a\u0646" +
 "\u0643 \u062a\u063a\u064a\u064a\u0631 \u0627\u0644\u0628\u0627\u0633\u0648\u0631\u062f \u0639\u0644\u0649 \u0627\u0644\u0625" +
 "\u064a\u0645\u064a\u0644"; draw(); },
 function (x) { err = sgMsg(x); draw(); });
 }
 });
 ov.addEventListener("submit", function (e) {
 var em, pw, nm, p;
 e.preventDefault();
 em = document.getElementById("sg-e").value.trim(); pw = document.getElementById("sg-p").value;
 nm = document.getElementById("sg-n") ? document.getElementById("sg-n").value.trim() : "";
 if (view === "signup" && !nm) { err = "\u0627\u0643\u062a\u0628 \u0627\u0633\u0645\u0643"; draw(); return; }
 if (!em || !pw) { err = "\u0627\u0643\u062a\u0628 \u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0648\u0627\u0644\u0628\u0627" +
 "\u0633\u0648\u0631\u062f"; draw(); return; }
 wantName = nm; wantMail = em; err = ""; busy = true; draw();
 p = view === "signup" ? au.createUserWithEmailAndPassword(em, pw) : au.signInWithEmailAndPassword(em, pw);
 p.then(null, function (x) { busy = false; err = sgMsg(x); draw(); });
 });
 document.body.appendChild(ov);
 show("busy");
 au.onAuthStateChanged(function (u) {
 if (done) return;
 if (u) enter(u); else { if (unDoc) { unDoc(); unDoc = null; } busy = false; show(view === "signup" ? "signup" : "login"); }
 });
 });
 }
 window.CloudDB = api;
 ready = (window.firebase && firebase.firestore ? Promise.resolve() :
 loadJs(B + "firebase-app-compat.js").then(function () { return loadJs(B + "firebase-firestore-compat.js"); })
 .then(function () { return loadJs(B + "firebase-auth-compat.js"); }))
 .then(function () {
 firebase.initializeApp(CFG);
 fs = firebase.firestore();
 try { fs.settings({ ignoreUndefinedProperties: true }); } catch (e) {}
 try { fs.enablePersistence({ synchronizeTabs: true }).catch(function () {}); } catch (e) {}
 return gate().then(function () {
 return new Promise(function (ok) {
 var n = COLS.length;
 setTimeout(ok, 8000);
 COLS.forEach(function (c) { hook(c, function () { if (--n === 0) ok(); }); });
 });
 });
 });
 boot();
})();