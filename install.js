/* install.js - TIDE-style button: checks the internet (google), then arrow -> ripple + ring + % -> check. No internet = purple fail. */
(function () {
 if ("serviceWorker" in navigator) { try { navigator.serviceWorker.register("sw.js"); } catch (e) {} }
 var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
 if (standalone) return;
 try { if (localStorage.getItem("pwa-dismissed")) return; } catch (e) {}
 var T = { idle: "\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u0637\u0628\u064a\u0642", run: "\u062c\u0627\u0631\u064a " +
 "\u0627\u0644\u062a\u062c\u0647\u064a\u0632", ok: "\u062c\u0627\u0647\u0632", fail: "\u0645\u0641\u064a\u0634 \u0625\u0646\u062a" +
 "\u0631\u0646\u062a" };
 var IOS = "\u0627\u0636\u063a\u0637 \u0632\u0631 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u062b\u0645 \u00ab\u0625\u0636" +
 "\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629" +
 "\u00bb";
 var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
 var ARROW = [[-15.9, 3.4], [0, 22], [15.9, 3.4]], SURF = [[-25.8, 4], [0, 4], [25.8, 4]], CHK = [[-18, -0.3], [-3.8, 13.1], [20.4, -9.8]];
 var C = 2 * Math.PI * 47.6, AMP = 5.5, N = 30;
 var deferred = null, box = null, st = "idle", raf = 0, hideT = 0;
 var S = { open: 0, fold: 0, tOpen: 0, tFold: 0, shown: 0, real: 0, done: false, rate: 0, phase: 0, last: 0 };
 var css = document.createElement("style");
 css.textContent =
 "@property --fill{syntax:'<color>';inherits:true;initial-value:#1a66e8}" +
 "#pwa-bar{--fill:#1a66e8;transition:--fill .32s;position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9998;" +
 "display:flex;flex-direction:column;align-items:center;gap:4px;direction:rtl;font:600 11px Tahoma,Arial,sans-serif;color:#fff;" +
 "background:none !important;border:0 !important;-webkit-backdrop-filter:none !important;backdrop-filter:none !important}" +
 "#pwa-bar[data-s=fail]{--fill:#8a22ee}" +
 "#pwa-bar .rel{position:relative}" +
 "#pwa-bar .pb{all:unset;display:block;width:60px;height:60px;border-radius:50%;cursor:pointer;" +
 "box-shadow:0 6px 22px rgba(20,90,255,.45);transition:transform .15s}" +
 "#pwa-bar .pb:active{transform:scale(.94)}" +
 "#pwa-bar[data-s=fail] .pb{box-shadow:0 6px 22px rgba(150,40,240,.5)}" +
 "#pwa-bar svg{width:100%;height:100%;display:block;overflow:visible}" +
 "#pwa-bar .fd{fill:var(--fill)}" +
 "#pwa-bar .lb{text-shadow:0 1px 4px #000;white-space:nowrap}" +
 "#pwa-bar .x{all:unset;position:absolute;top:-4px;right:-4px;width:18px;height:18px;border-radius:50%;background:#0a1020;" +
 "color:#cfd8ee;font:12px/18px Arial;text-align:center;cursor:pointer;border:1px solid #34406a}";
 document.head.appendChild(css);
 function html() {
 return '<svg viewBox="-50 -50 100 100">' +
 '<circle class="fd" r="50"/>' +
 '<circle r="47.6" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3.7"/>' +
 '<circle class="rg" r="47.6" fill="none" stroke="#fff" stroke-width="3.7" stroke-linecap="round" transform="rotate(-90)" ' +
 'stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/>' +
 '<line class="sm" x1="0" y1="-22" x2="0" y2="22" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>' +
 '<path class="bl" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
 '<text class="pc" y="25.9" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" ' +
 'font-family="Tahoma,Arial" opacity="0">0%</text></svg>';
 }
 function q(s) { return box.querySelector(s); }
 function mix(a, b, t) { return a + (b - a) * t; }
 function pts(open, fold) {
 var out = [], i;
 for (i = 0; i < 3; i++) {
 out.push([mix(mix(ARROW[i][0], SURF[i][0], open), CHK[i][0], fold), mix(mix(ARROW[i][1], SURF[i][1], open), CHK[i][1], fold)]);
 }
 return out;
 }
 function draw() {
 var p = pts(S.open, S.fold), L = [0, 0], i, j, tot, d = "", u, x, y, seg, w, env, a;
 for (i = 1; i < 3; i++) L[i] = L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
 tot = L[2];
 a = AMP * Math.pow(Math.min(1, S.rate / 0.55), 0.6) * S.open * (1 - S.fold);
 for (j = 0; j <= N; j++) {
 u = tot * j / N; seg = u <= L[1] ? 0 : 1;
 w = (u - L[seg]) / Math.max(0.0001, L[seg + 1] - L[seg]);
 x = mix(p[seg][0], p[seg + 1][0], w); y = mix(p[seg][1], p[seg + 1][1], w);
 env = Math.sin(Math.PI * j / N);
 y += a * env * Math.sin(2 * Math.PI * 1.5 * j / N - S.phase);
 d += (j ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
 }
 q(".bl").setAttribute("d", d);
 q(".sm").setAttribute("y1", mix(-22, 4, Math.min(1, S.open * 1.4)));
 q(".sm").setAttribute("y2", mix(22, 4, Math.min(1, S.open * 1.4)));
 q(".sm").setAttribute("opacity", Math.max(0, 1 - S.open * 1.8));
 q(".rg").setAttribute("stroke-dashoffset", C * (1 - S.shown));
 q(".pc").textContent = Math.round(S.shown * 100) + "%";
 q(".pc").setAttribute("opacity", Math.max(0, S.open * (1 - S.fold * 1.6)));
 }
 function setS(s) {
 st = s; box.setAttribute("data-s", s);
 q(".lb").textContent = T[s];
 }
 function loop(t) {
 var dt = Math.min(0.05, (t - (S.last || t)) / 1000), prev = S.shown, tgt, sp;
 S.last = t;
 S.open += (S.tOpen - S.open) * Math.min(1, dt * 9);
 S.fold += (S.tFold - S.fold) * Math.min(1, dt * 8);
 if (st === "run") {
 tgt = S.done ? 1 : Math.min(0.97, S.real);
 sp = S.done ? 0.42 : 0.22;
 if (S.shown < tgt) S.shown = Math.min(tgt, S.shown + Math.max(sp * dt, (tgt - S.shown) * dt * 2));
 if (S.shown >= 0.999 && S.done) { S.shown = 1; S.tFold = 1; setS("ok"); hideT = setTimeout(function () { reset(); }, 4500); ask(); }
 }
 S.rate += ((S.shown - prev) / Math.max(dt, 0.001) - S.rate) * (((S.shown - prev) / Math.max(dt, 0.001)) > S.rate ? 0.14 : 0.10);
 S.phase += dt * (3 + S.rate * 12);
 draw();
 raf = requestAnimationFrame(loop);
 }
 function ask() {
 var d = S.inst;
 S.inst = null;
 if (!d) return;
 setTimeout(function () { try { d.prompt(); } catch (e) {} }, 1100);
 }
 function reset() {
 S.tOpen = 0; S.tFold = 0; S.shown = 0; S.real = 0; S.done = false; S.rate = 0;
 setS("idle");
 }
 function online() {
 if (navigator.onLine === false) return Promise.resolve(false);
 return new Promise(function (res) {
 var t = setTimeout(function () { res(false); }, 4000);
 fetch("https://www.gstatic.com/generate_204", { mode: "no-cors", cache: "no-store" }).then(
 function () { clearTimeout(t); res(true); }, function () { clearTimeout(t); res(false); });
 });
 }
 function click() {
 var d = deferred;
 if (st === "run") return;
 clearTimeout(hideT);
 deferred = null;
 S.shown = 0; S.real = 0; S.done = false; S.rate = 0; S.tFold = 0; S.fold = 0; S.tOpen = 1;
 setS("run");
 S.inst = d;
 S.real = 0.35;
 online().then(function (ok) {
 if (!ok) throw new Error("offline");
 }).then(function () { S.done = true; }, function () {
 S.tOpen = 0; S.tFold = 0; S.shown = 0; S.inst = null; setS("fail");
 });
 if (isIOS) setTimeout(function () { alert(IOS); }, 2800);
 }
 function build() {
 if (box) return;
 box = document.createElement("div"); box.id = "pwa-bar";
 box.innerHTML = '<div class="rel"><button class="pb" type="button">' + html() +
 '</button><button class="x" type="button">\u2715</button></div><div class="lb"></div>';
 document.body.appendChild(box);
 setS("idle"); draw();
 q(".pb").onclick = click;
 q(".x").onclick = function () { cancelAnimationFrame(raf); box.remove(); try { localStorage.setItem("pwa-dismissed", "1"); } catch (e) {} };
 raf = requestAnimationFrame(loop);
 }
 window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
 window.addEventListener("appinstalled", function () { if (box) { setTimeout(function () { box.remove(); cancelAnimationFrame(raf); }, 2500); } });
 if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();