/* staff.js - attendance, hours and pay. Owner: invites, approvals, hourly rates, day and month totals. Loaded after login. */
(function () {
 var fb = window.firebase, me = window.CURRENT_USER, TZ = "Africa/Cairo", CUT = 22, fs, isO;
 var mine = [], all = [], users = [], invites = [], myDoc = {}, tab, dayPick = "", monPick = "", invVal = "";
 var btn, ov, st, busy = false, openIt = false, leaving = false, QT = String.fromCharCode(34), ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
 if (!fb || !me) return;
 fs = fb.firestore();
 isO = me.role === "owner";
 tab = isO ? "day" : "me";
 function E(s) {
 return String(s == null ? "" : s).replace(/[&<>]/g, function (c) { return ESC[c]; }).split(QT).join("&quot;");
 }
 function tsOf(r) { return r && r.ts && r.ts.toDate ? r.ts.toDate() : new Date(); }
 function dkey(d) { return d.toLocaleDateString("en-CA", { timeZone: TZ }); }
 function dshow(d) { return d.toLocaleDateString("ar-EG", { timeZone: TZ, weekday: "long", day: "numeric", month: "numeric" }); }
 function tshow(d) { return d.toLocaleTimeString("ar-EG", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }); }
 function tzOff(d) {
 return new Date(d.toLocaleString("en-US", { timeZone: TZ })) - new Date(d.toLocaleString("en-US", { timeZone: "UTC" }));
 }
 function cutoff(d) {
 var k = dkey(d).split("-"), g = Date.UTC(+k[0], +k[1] - 1, +k[2], CUT, 0, 0);
 return new Date(g - tzOff(new Date(g)));
 }
 function p2(n) { return (n < 10 ? "0" : "") + n; }
 function dur(ms, sec) {
 var t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60;
 return sec ? p2(h) + ":" + p2(m) + ":" + p2(t % 60) : (h ? h + " \u0633 " : "") + m + " \u062f";
 }
 function hrs(ms) { return (Math.max(0, ms) / 3600000).toFixed(2); }
 function money(n) { return (Math.round(n * 100) / 100) + " \u062c"; }
 function sortAsc(a) { return a.slice().sort(function (x, y) { return tsOf(x) - tsOf(y); }); }
 /* sessions: an open session ends by itself at CUT o'clock (10 pm) of the day it started */
 function sessions(recs) {
 var out = [], open = null, now = new Date(), c, t;
 function close(at, auto) { out.push({ a: open, b: at < open ? open : at, auto: auto }); open = null; }
 sortAsc(recs).forEach(function (r) {
 t = tsOf(r);
 if (r.type === "in") {
 if (open) close(cutoff(open), true);
 open = t;
 } else if (r.type === "out" && open) {
 c = cutoff(open);
 if (t > c) close(c, true); else close(t, false);
 }
 });
 if (open) {
 c = cutoff(open);
 if (now >= c) close(c, true); else out.push({ a: open, b: null, auto: false });
 }
 return out;
 }
 function liveOf(ss) { var l = ss[ss.length - 1]; return l && l.b === null ? l : null; }
 function ms(s) { return (s.b || new Date()) - s.a; }
 function onDay(ss, day) { return ss.filter(function (s) { return dkey(s.a) === day; }); }
 function sum(ss) { var t = 0; ss.forEach(function (s) { t += ms(s); }); return t; }
 function rateOf(u) { return +(u && u.rate) || 0; }
 function pay(msv, rate) { return msv / 3600000 * rate; }
 function recsOf(uid) { return all.filter(function (r) { return r.uid === uid; }); }
 function staffList() { return users.filter(function (u) { return u.role === "staff" || (u.role === "blocked" && recsOf(u.id).length); }); }
 var CSS = [
 "#st-b#st-b{position:fixed;left:12px;bottom:14px;z-index:99990;border:1px solid #3d7bff !important;border-radius:26px;padding:12px 18px;",
 "font:700 15px Tahoma,Arial;background:var(--m-btn,#0a1020) !important;backdrop-filter:none !important;color:var(--m-tx,#fff) !important;",
 "cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45) !important}",
 "#st-b i{font-style:normal;background:#ff4d4d !important;color:#fff !important;border-radius:10px;padding:1px 7px;margin-r" +
 "ight:6px;font-size:13px}",
 "#st-o{position:fixed;inset:0;z-index:99995;background:var(--m-dim,rgba(0,0,0,.55)) !important;backdrop-filter:none !important;",
 "display:flex;align-items:center;padding:14px;box-sizing:border-box;justify-content:center;direction:rtl;font-family:Tahoma,Arial,sans-serif}",
 "#st-o .p{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:var(--m-card,#141a26) !important;",
 "backdrop-filter:none !important;opacity:1 !important;border-radius:18px;border:1px solid var(--m-bd,#2a3350) !important;",
 "padding:18px 16px 20px;box-shadow:0 10px 40px rgba(0,0,0,.35) !important}",
 "#st-o .p *{color:var(--m-tx,#fff) !important}",
 "#st-o h3{margin:0 0 4px;font-size:18px}",
 "#st-o .m,#st-o .row small{color:var(--m-mut,#9aa6bd) !important}",
 "#st-o .m{font-size:13px;margin:0 0 12px;background:none !important}",
 "#st-o .p div:not(.row):not(.big):not(.tb):not(.iv):not(.ft){background:none !important}",
 "#st-o button{font-family:inherit;cursor:pointer}",
 "#st-o .tb{display:flex;gap:6px;margin:0 0 12px}",
 "#st-o .tb button{flex:1;padding:9px 4px;border-radius:10px;border:1px solid var(--m-bd2,#34406a) !important;",
 "background:var(--m-in,#0a0d14) !important;font-size:14px}",
 "#st-o .tb button.on{background:#2d7ff9 !important;border-color:#2d7ff9 !important}",
 "#st-o .tb button.on,#st-o .big button,#st-o .sm{color:#fff !important}",
 "#st-o .big{display:flex;gap:10px;margin:0 0 14px}",
 "#st-o .big button{flex:1;padding:16px 6px;border:0 !important;border-radius:12px;font-size:17px;font-weight:700}",
 "#st-o .gi{background:#1f9d57 !important}#st-o .go2{background:#d9534f !important}#st-o .big button:disabled{opacity:.35}",
 "#st-o .tm{font:700 34px monospace;text-align:center;margin:4px 0 12px;color:var(--m-ok,#7be0a0) !important;direction:ltr}",
 "#st-o .row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 10px;border-radius:10px;",
 "background:var(--m-row,#0a0d14) !important;margin:0 0 6px;font-size:14px}",
 "#st-o .row small{display:block}#st-o .row b{white-space:nowrap}",
 "#st-o .tot{background:var(--m-tot,#1b2a4a) !important;font-weight:700}",
 "#st-o .sm{padding:7px 12px;border:0 !important;border-radius:8px;font-size:13px}",
 "#st-o .y{background:#1f9d57 !important}#st-o .n{background:#d9534f !important}#st-o .bl{background:#2d7ff9 !important}",
 "#st-o h4{margin:14px 0 8px;font-size:15px}",
 "#st-o input{background:var(--m-in,#0a0d14) !important;border:1px solid var(--m-bd2,#34406a) !important;border-radius:8px;",
 "padding:8px;font-size:15px;margin:0 0 10px;box-sizing:border-box}",
 "#st-o .rt{width:70px;margin:0 6px 0 0;padding:6px;text-align:center}",
 "#st-o .iv{display:flex;gap:8px}#st-o .iv input{flex:1;direction:ltr;margin:0}",
 "#st-o .x{background:none !important;border:0 !important;color:var(--m-lk,#8fb8ff) !important;font-size:14px;margin-top:10px}",
 "#st-o .p .live{color:var(--m-ok,#7be0a0) !important}",
 "#st-o .ft{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:16px}#st-o .ft .x{margin:0}",
 /* logout button with the running man */
 "#st-o .lo{display:inline-flex;align-items:center;gap:12px;padding:7px 14px 7px 10px;border-radius:10px;font-size:15px;font-weight:700;",
 "background:var(--m-lob,#f2f4ff) !important;border:1px solid var(--m-lob,#f2f4ff) !important;box-shadow:0 3px 10px rgba(0,0,0,.3) !important;",
 "transition:transform .15s}",
 "#st-o .p .lo *{color:var(--m-lot,#141a2e) !important}",
 "#st-o .lo:active{transform:scale(.96)}",
 "#st-o .lo svg{width:44px;height:34px;overflow:visible;display:block}",
 "#st-o .lo svg *{fill:none;stroke:none}",
 "#st-o .lo .dr{fill:#dfe4ff;stroke:none}",
 "#st-o .lo .lf rect{fill:#5c6cf0}#st-o .lo .lf circle{fill:#dfe4ff}",
 "#st-o .lo .lf{transform-origin:47px 20px;transition:transform .3s}",
 "#st-o .lo .mn{transform-origin:14px 20px}",
 "#st-o .lo .mn circle{fill:#5c6cf0}",
 "#st-o .lo .mn polyline,#st-o .lo .mn line{stroke:#5c6cf0;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}",
 "#st-o .lo .g1,#st-o .lo .g2{transform-origin:12px 24px}",
 "#st-o .lo:hover .mn{animation:loBob .5s ease-in-out infinite alternate}",
 "#st-o .lo:hover .lf{transform:scaleX(.55)}",
 "#st-o .lo:hover .g1,#st-o .lo.go .g1{animation:loLeg .24s ease-in-out infinite alternate}",
 "#st-o .lo:hover .g2,#st-o .lo.go .g2{animation:loLeg .24s ease-in-out infinite alternate-reverse}",
 "#st-o .lo.go .lf{animation:loDoor 1.6s ease-in-out forwards}",
 "#st-o .lo.go .mn{animation:loRun 1.6s ease-in forwards}",
 "@keyframes loBob{from{transform:translateX(0)}to{transform:translateX(2.5px)}}",
 "@keyframes loLeg{from{transform:rotate(-28deg)}to{transform:rotate(28deg)}}",
 "@keyframes loDoor{0%{transform:scaleX(1)}18%,72%{transform:scaleX(.2)}90%,100%{transform:scaleX(1)}}",
 "@keyframes loRun{0%,12%{transform:translateX(0) scale(1);opacity:1}62%{transform:translateX(27px) scale(.78);opacity:1}",
 "74%,100%{transform:translateX(31px) scale(.6);opacity:0}}"
 ].join("");
 var LO = '<svg viewBox="0 0 52 40"><rect class="dr" x="30" y="3" width="17" height="34" rx="2"/>' +
 '<g class="lf"><rect x="30" y="3" width="17" height="34" rx="2"/><circle cx="34" cy="21" r="1.4"/></g>' +
 '<g class="mn"><circle cx="14" cy="9" r="3.4"/><polyline points="14,13.5 12,24"/><polyline points="13.5,16 18,19 22,16"/>' +
 '<polyline points="13.5,16 9,18 6,14"/><g class="g1"><polyline points="12,24 17,30 14,37"/></g>' +
 '<g class="g2"><polyline points="12,24 8,30 11,37"/></g></g></svg>';
 function sesRow(s) {
 return '<div class="row"><span>' + E(dshow(s.a)) + "<small>" + E(tshow(s.a)) + " &larr; " +
 (s.b ? E(tshow(s.b)) + (s.auto ? " (\u0627\u0646\u0635\u0631\u0627\u0641 \u062a\u0644\u0642\u0627\u0626\u064a)" : "") : '<' +
 'span class="live">\u0644\u0633\u0647 \u0634\u063a\u0627\u0644</span>') +
 "</small></span><b>" + (s.b ? E(dur(ms(s))) : '<span class="live" data-a="' + +s.a + '">' + dur(ms(s), true) + "</span>") + "</b></div>";
 }
 function meView() {
 var ss = sessions(mine), lv = liveOf(ss), today = dkey(new Date()), ym = today.slice(0, 7), rate = rateOf(myDoc);
 var td = sum(onDay(ss, today)), mo = sum(ss.filter(function (s) { return dkey(s.a).slice(0, 7) === ym; }));
 return (lv ? '<div class="tm" data-a="' + +lv.a + '">' + dur(ms(lv), true) + "</div>" : "") +
 '<div class="m">' + (lv ? "\u0623\u0646\u062a \u062d\u0627\u0636\u0631 \u0645\u0646 " + E(tshow(lv.a)) + " \u2022 \u0628" +
 "\u064a\u062a\u0633\u062c\u0644 \u0627\u0646\u0635\u0631\u0627\u0641 \u062a\u0644\u0642\u0627\u0626\u064a \u0627\u0644\u0633" +
 "\u0627\u0639\u0629 " + E(tshow(cutoff(lv.a))) :
 "\u0623\u0646\u062a \u0645\u0634 \u062d\u0627\u0636\u0631") + "</div>" +
 '<div class="big"><button class="gi" data-s="in"' + (lv || busy ? " disabled" : "") + ">\u0633\u062c\u0651\u0644 \u062d\u0636" +
 "\u0648\u0631</button>" +
 '<button class="go2" data-s="out"' + (!lv || busy ? " disabled" : "") + ">\u0633\u062c\u0651\u0644 \u0627\u0646\u0635\u0631" +
 "\u0627\u0641</button></div>" +
 '<div class="row tot"><span>\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629</span><b>' + hrs(td) + " \u0633" + (rate ? " " +
 "= " + money(pay(td, rate)) : "") + "</b></div>" +
 '<div class="row tot"><span>\u0627\u0644\u0634\u0647\u0631 \u062f\u0647</span><b>' + hrs(mo) + " \u0633" + (rate ? " = " + money(pay(mo, rate)) : "") + "<" +
 "/b></div>" +
 "<h4>\u062a\u0633\u062c\u064a\u0644\u0627\u062a\u064a</h4>" + (ss.length ? ss.slice(-31).reverse().map(sesRow).join("") : '<' +
 'div class="m">\u0645\u0641\u064a\u0634 \u062a\u0633\u062c\u064a\u0644\u0627\u062a \u0644\u0633\u0647</div>');
 }
 function dayView() {
 var day = dayPick || dkey(new Date()), rows = "", T = 0, P = 0;
 staffList().forEach(function (u) {
 var ss = onDay(sessions(recsOf(u.id)), day), t = sum(ss), r = rateOf(u), lv = liveOf(ss), part = "";
 T += t; P += pay(t, r);
 ss.forEach(function (s) {
 part += '<div class="row"><span>\u062d\u0636\u0648\u0631 ' + E(tshow(s.a)) + "<small>" +
 (s.b ? "\u0627\u0646\u0635\u0631\u0627\u0641 " + E(tshow(s.b)) + (s.auto ? " (\u062a\u0644\u0642\u0627\u0626\u064a)" : "") : '<' +
 'span class="live">\u0644\u0633\u0647 \u0634\u063a\u0627\u0644</span>') +
 "</small></span><b>" + (s.b ? E(dur(ms(s))) : '<span class="live" data-a="' + +s.a + '">' + dur(ms(s), true) + "</span>") +
 "</b></div>";
 });
 rows += "<h4>" + E(u.name) + (lv ? ' <span class="live">\u25cf \u062d\u0627\u0636\u0631</span>' : "") + " \u2022 " + hrs(t) + " " +
 "\u0633 \u00d7 " + r + " = " +
 money(pay(t, r)) + "</h4>" + (part || '<div class="m">\u0645\u0627 \u062d\u0636\u0631\u0634</div>');
 });
 return '<input type="date" id="st-d" value="' + E(day) + '">' + (rows || '<div class="m">\u0645\u0641\u064a\u0634 \u0645\u0648' +
 '\u0638\u0641\u064a\u0646 \u0644\u0633\u0647</div>') +
 '<div class="row tot"><span>\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u064a\u0648\u0645</span><b>' + hrs(T) + " " +
 "\u0633 = " + money(P) + "</b></div>";
 }
 function monthView() {
 var ym = monPick || dkey(new Date()).slice(0, 7), rows = "", T = 0, P = 0;
 staffList().forEach(function (u) {
 var by = {}, t = 0, r = rateOf(u), part = "", k;
 sessions(recsOf(u.id)).forEach(function (s) {
 k = dkey(s.a);
 if (k.slice(0, 7) === ym) { by[k] = (by[k] || 0) + ms(s); t += ms(s); }
 });
 Object.keys(by).sort().forEach(function (d) {
 part += '<div class="row"><span>' + E(d.slice(8) + "/" + d.slice(5, 7)) + "</span><b>" + hrs(by[d]) + " \u0633 = " +
 money(pay(by[d], r)) + "</b></div>";
 });
 T += t; P += pay(t, r);
 rows += "<h4>" + E(u.name) + " \u2022 " + hrs(t) + " \u0633 \u00d7 " + r + " = " + money(pay(t, r)) + "</h4>" +
 (part || '<div class="m">\u0645\u0641\u064a\u0634 \u062d\u0636\u0648\u0631 \u0641\u064a \u0627\u0644\u0634\u0647\u0631 \u062f\u0647</div>');
 });
 return '<input type="month" id="st-m" value="' + E(ym) + '">' + (rows || '<div class="m">\u0645\u0641\u064a\u0634 \u0645\u0648' +
 '\u0638\u0641\u064a\u0646 \u0644\u0633\u0647</div>') +
 '<div class="row tot"><span>\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0634\u0647\u0631</span><b>' + hrs(T) + " " +
 "\u0633 = " + money(P) + "</b></div>";
 }
 function teamView() {
 var pend = users.filter(function (u) { return u.role === "pending"; }), emails = {}, h;
 users.forEach(function (u) { emails[String(u.email || "").toLowerCase()] = 1; });
 h = "<h4>\u062f\u0639\u0648\u0629 \u0645\u0648\u0638\u0641</h4>" +
 '<div class="iv"><input id="st-inv" type="email" placeholder="email@gmail.com" value="' + E(invVal) + '">' +
 '<button class="sm bl" data-x="inv">\u0627\u0628\u0639\u062a \u062f\u0639\u0648\u0629</button></div>' +
 '<div class="m">\u0627\u0643\u062a\u0628 \u0625\u064a\u0645\u064a\u0644 \u0627\u0644\u0645\u0648\u0638\u0641 \u0648\u0627' +
 '\u0636\u063a\u0637 \u0627\u0628\u0639\u062a \u062f\u0639\u0648\u0629. \u0628\u0639\u062f\u0647\u0627 \u064a\u0641\u062a\u062d' +
 ' \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u064a\u0639\u0645\u0644 \u062d\u0633\u0627\u0628 \u0628\u0646\u0641\u0633 \u0627' +
 '\u0644\u0625\u064a\u0645\u064a\u0644\u060c \u0648\u064a\u062f\u062e\u0644 \u0639\u0644\u0637\u0648\u0644.</div>' +
 '<button class="sm bl" data-x="cp">\u0646\u0633\u062e \u0631\u0627\u0628\u0637 \u0627\u0644\u0645\u0648\u0642\u0639</button>';
 invites.filter(function (i) { return !emails[String(i.email || i.id).toLowerCase()]; }).forEach(function (i) {
 h += '<div class="row"><span>' + E(i.email || i.id) + "<small>\u062f\u0639\u0648\u0629 \u0644\u0633\u0647 \u0645\u0627\u062a" +
 "\u0642\u0628\u0644\u062a\u0634</small></span>" +
 '<button class="sm n" data-di="' + E(i.id) + '">\u0625\u0644\u063a\u0627\u0621</button></div>';
 });
 if (pend.length) h += "<h4>\u0637\u0644\u0628\u0627\u062a \u0645\u0646 \u063a\u064a\u0631 \u062f\u0639\u0648\u0629 (" + pend.length + ")</h4>";
 pend.forEach(function (u) {
 h += '<div class="row"><span>' + E(u.name) + "<small>" + E(u.email) + "</small></span><span>" +
 '<button class="sm y" data-u="' + E(u.id) + '" data-r="staff">\u0645\u0648\u0627\u0641\u0642\u0629</button> ' +
 '<button class="sm n" data-u="' + E(u.id) + '" data-r="blocked">\u0631\u0641\u0636</button></span></div>';
 });
 h += "<h4>\u0627\u0644\u0645\u0648\u0638\u0641\u064a\u0646</h4>";
 users.filter(function (u) { return u.role === "staff" || u.role === "blocked"; }).forEach(function (u) {
 h += '<div class="row"><span>' + E(u.name) + "<small>" + E(u.email) + (u.role === "blocked" ? " \u2022 \u0645\u0648\u0642" +
 "\u0648\u0641" : "") + "</small></span><span>" +
 '<input class="rt" type="number" min="0" step="0.5" data-rate="' + E(u.id) + '" value="' + rateOf(u) + '" title="\u0633' +
 '\u0639\u0631 \u0627\u0644\u0633\u0627\u0639\u0629"> ' +
 '<button class="sm bl" data-sv="' + E(u.id) + '">\u062d\u0641\u0638</button> ' +
 (u.role === "staff" ? '<button class="sm n" data-u="' + E(u.id) + '" data-r="blocked">\u0625\u064a\u0642\u0627\u0641</button>' :
 '<button class="sm y" data-u="' + E(u.id) + '" data-r="staff">\u062a\u0641\u0639\u064a\u0644</button>') + "</span></div>";
 });
 return h + '<div class="m">\u0627\u0644\u0631\u0642\u0645 \u062c\u0646\u0628 \u0627\u0644\u0627\u0633\u0645 \u0647\u0648 \u0633' +
 '\u0639\u0631 \u0627\u0644\u0633\u0627\u0639\u0629 \u0628\u0627\u0644\u062c\u0646\u064a\u0647.</div>';
 }
 function pendN() { return users.filter(function (u) { return u.role === "pending"; }).length; }
 function drawBtn() {
 var n = isO ? pendN() : 0;
 btn.innerHTML = "\u23f1 \u0627\u0644\u062d\u0636\u0648\u0631" + (n ? "<i>" + n + "</i>" : "");
 }
 function tabBtn(k, t) { return '<button data-t="' + k + '" class="' + (tab === k ? "on" : "") + '">' + t + "</button>"; }
 function draw() {
 var body;
 drawBtn();
 if (!openIt || leaving) return;
 body = !isO ? meView() : tab === "month" ? monthView() : tab === "team" ? teamView() : dayView();
 ov.innerHTML = '<div class="p"><h3>' + E(me.name) + (isO ? " (\u0627\u0644\u0645\u0627\u0644\u0643)" : "") + '</h3><div cl' +
 'ass="m">' + E(me.email) + "</div>" +
 (isO ? '<div class="tb">' + tabBtn("day", "\u0627\u0644\u064a\u0648\u0645") + tabBtn("month", "\u0627\u0644\u0634\u0647\u0631") +
 tabBtn("team", "\u0627\u0644\u0645\u0648\u0638\u0641\u064a\u0646" + (pendN() ? " (" + pendN() + ")" : "")) + "</div>" : "") +
 body + '<div class="ft"><button class="x" data-x="close">\u0625\u063a\u0644\u0627\u0642</button>' +
 '<button class="lo" data-x="out"><span class="lt">\u062a\u0633\u062c\u064a\u0644 \u062e\u0631\u0648\u062c</span>' + LO + "<" +
 "/button></div></div>";
 }
 function stamp(type) {
 var lv = liveOf(sessions(mine));
 if (busy || (type === "in" && lv) || (type === "out" && !lv)) return;
 busy = true; draw();
 fs.collection("attendance").add({ uid: me.uid, name: me.name, type: type, ts: fb.firestore.FieldValue.serverTimestamp() })
 .then(function () { busy = false; draw(); }, function (e) { busy = false; draw(); alert("\u0645\u0627\u0646\u0641\u0639\u0634" +
 " \u064a\u062a\u0633\u062c\u0644: " + (e.code || e.message)); });
 }
 function fail(x) { alert(x.code || x.message); }
 st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
 btn = document.createElement("button"); btn.id = "st-b"; document.body.appendChild(btn);
 ov = document.createElement("div"); ov.id = "st-o"; ov.style.display = "none"; document.body.appendChild(ov);
 btn.onclick = function () { openIt = true; ov.style.display = "flex"; draw(); };
 ov.addEventListener("click", function (e) {
 var t = e.target, g, i, em;
 if (t === ov) { openIt = false; ov.style.display = "none"; return; }
 if (t.closest) t = t.closest("[data-s],[data-t],[data-x],[data-u],[data-di],[data-sv]") || t;
 if (!t.getAttribute) return;
 if ((g = t.getAttribute("data-s"))) stamp(g);
 else if ((g = t.getAttribute("data-t"))) { tab = g; draw(); }
 else if ((g = t.getAttribute("data-x"))) {
 if (g === "close") { openIt = false; ov.style.display = "none"; }
 else if (g === "out") {
 if (leaving) return;
 leaving = true; t.className = "lo go";
 if (t.querySelector(".lt")) t.querySelector(".lt").textContent = "\u062c\u0627\u0631\u064a \u0627\u0644\u062e\u0631\u0648\u062c...";
 setTimeout(function () { fb.auth().signOut().then(function () { location.reload(); }); }, 1700);
 }
 else if (g === "cp") {
 try { navigator.clipboard.writeText(location.href.split("#")[0]); alert("\u0627\u062a\u0646\u0633\u062e \u0627\u0644\u0631" +
 "\u0627\u0628\u0637"); }
 catch (x) { alert(location.href.split("#")[0]); }
 } else if (g === "inv") {
 i = document.getElementById("st-inv");
 em = ((i && i.value) || "").trim().toLowerCase();
 if (em.indexOf("@") < 1 || em.indexOf(".") < 0) { alert("\u0627\u0643\u062a\u0628 \u0625\u064a\u0645\u064a\u0644 \u0635\u062d"); return; }
 invVal = "";
 fs.doc("invites/" + em).set({ email: em, createdAt: fb.firestore.FieldValue.serverTimestamp() }).catch(fail);
 }
 } else if ((g = t.getAttribute("data-u"))) {
 fs.doc("users/" + g).update({ role: t.getAttribute("data-r") }).catch(fail);
 } else if ((g = t.getAttribute("data-di"))) {
 fs.doc("invites/" + g).delete().catch(fail);
 } else if ((g = t.getAttribute("data-sv"))) {
 i = ov.querySelector('[data-rate="' + g + '"]');
 fs.doc("users/" + g).update({ rate: Math.max(0, +(i && i.value) || 0) }).catch(fail);
 }
 });
 ov.addEventListener("input", function (e) { if (e.target && e.target.id === "st-inv") invVal = e.target.value; });
 ov.addEventListener("change", function (e) {
 if (!e.target) return;
 if (e.target.id === "st-d") { dayPick = e.target.value; draw(); }
 if (e.target.id === "st-m") { monPick = e.target.value; draw(); }
 });
 var n60 = 0;
 setInterval(function () {
 var els, i, a, now = Date.now();
 if (!openIt) return;
 els = ov.querySelectorAll("[data-a]");
 for (i = 0; i < els.length; i++) {
 a = +els[i].getAttribute("data-a");
 els[i].textContent = dur(now - a, true);
 }
 if (++n60 >= 60) {
 n60 = 0;
 if (!(document.activeElement && document.activeElement.tagName === "INPUT" && ov.contains(document.activeElement))) draw();
 }
 }, 1000);
 function rows(s) { return s.docs.map(function (d) { return d.data({ serverTimestamps: "estimate" }); }); }
 function rowsId(s) { return s.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }); }
 fs.collection("attendance").where("uid", "==", me.uid).onSnapshot(function (s) { mine = rows(s); draw(); },
 function (e) { console.error(e); });
 fs.doc("users/" + me.uid).onSnapshot(function (d) { myDoc = d.data() || {}; draw(); }, function (e) { console.error(e); });
 if (isO) {
 fs.collection("attendance").onSnapshot(function (s) { all = rows(s); draw(); }, function (e) { console.error(e); });
 fs.collection("users").onSnapshot(function (s) { users = rowsId(s); draw(); }, function (e) { console.error(e); });
 fs.collection("invites").onSnapshot(function (s) { invites = rowsId(s); draw(); }, function (e) { console.error(e); });
 }
 drawBtn();
})();