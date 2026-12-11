/* brand.js - AVRAIM brand reveal: plays when the phone animation blooms, then fades into the app. Load after phone-explode.js, before skip.js */
(function () {
 var NAME = "AVRAIM";
 var TAG = "JUNIOR SOFTWARE  ENGINEER";
 var DELAY = window.__BRAND_DELAY != null ? window.__BRAND_DELAY : 7300;
 /* monoline letters: [width, path] on a 56 high grid */
 var G = {
 A: [44, "M0 56 L22 0 L44 56 M8.5 38 L35.5 38"],
 V: [44, "M0 0 L22 56 L44 0"],
 R: [38, "M0 56 L0 0 L22 0 Q38 0 38 15 Q38 30 22 30 L0 30 M20 30 L38 56"],
 I: [0, "M0 0 L0 56"],
 M: [48, "M0 56 L0 0 L24 36 L48 0 L48 56"]
 };
 var GAP = 22, SW = 3.2;
 function build() {
 var x = 0, i, ch, paths = "", w;
 for (i = 0; i < NAME.length; i++) {
 ch = G[NAME[i]]; w = ch[0];
 paths += '<path class="bl" pathLength="1" style="transition-delay:' + (1.0 + i * .13).toFixed(2) + 's" ' +
 'transform="translate(' + x + ' 0)" d="' + ch[1] + '"/>';
 x += w + GAP;
 }
 x -= GAP;
 var svg = '<svg class="bw" viewBox="-4 -4 ' + (x + 8) + ' 64" width="' + Math.min(360, window.innerWidth * .78) + '" ' +
 'fill="none" stroke="#eef3ff" stroke-width="' + SW + '" stroke-linejoin="miter" stroke-linecap="square">' +
 '' + paths + '</svg>';
 var mark = '<svg class="bm" viewBox="0 0 64 64" width="62" height="62" fill="none" stroke="#eef3ff" ' +
 'stroke-width="3" stroke-linejoin="miter" stroke-linecap="square">' +
 '<path class="bl" pathLength="1" style="transition-delay:.35s" d="M4 60 L32 4 L60 60"/>' +
 '<path class="bl" pathLength="1" style="transition-delay:.6s" d="M17 60 L32 30 L47 60"/></svg>' +
 '';
 return mark + svg + '<div class="bn"></div><div class="bt">' + TAG + '</div>';
 }
 var css = document.createElement("style");
 css.textContent =
 "#brand{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483644;display:flex;flex-direction:column;" +
 "align-items:center;justify-content:center;gap:26px;" +
 "background:radial-gradient(ellipse at 50% 45%,#0a0f1d 0%,#03060e 70%,#010207 100%);transition:opacity " +
 ".7s ease;direction:ltr}" +
 "#brand .bl{stroke-dasharray:1;stroke-dashoffset:1;opacity:0;transition:stroke-dashoffset .8s " +
 "cubic-bezier(.65,0,.25,1),opacity 0s}" +
 "#brand.go .bl{stroke-dashoffset:0;opacity:1}" +
 "#brand .bn{width:0;height:1.5px;background:#5fb4ff;transition:width 1s cubic-bezier(.65,0,.25," +
 "1) .2s}" +
 "#brand.go .bn{width:min(360px,78vw)}" +
 "#brand .bt{font:400 12px Tahoma,Arial,sans-serif;letter-spacing:.42em;color:rgba(190,205,235," +
 ".6);opacity:0;transform:translateY(6px);transition:opacity .8s ease 2.1s,transform .8s ease " +
 "2.1s;padding-left:.42em}" +
 "#brand.go .bt{opacity:1;transform:none}" +
 "#brand.out{opacity:0}";
 document.head.appendChild(css);
 var ov = null;
 function dead() { return window.__SKIP_INTRO === true || !ov || !ov.parentNode; }
 document.addEventListener("eye-intro-light", function () {
 if (window.__SKIP_INTRO) return;
 ov = document.createElement("div");
 ov.id = "brand";
 ov.innerHTML = build();
 document.documentElement.appendChild(ov);
 setTimeout(function () { if (!dead()) ov.classList.add("go"); }, DELAY);
 setTimeout(function () { if (!dead()) ov.classList.add("out"); }, DELAY + 3900);
 setTimeout(function () { if (ov && ov.parentNode) ov.remove(); document.dispatchEvent(new Event("brand-done")); }, DELAY + 4700);
 }, { once: true });
})();
(function () { var done = false; document.addEventListener("eye-intro-light", function () { done = true; }, { once: true }); function fire() { if (done || window.__SKIP_INTRO) return; done = true; document.dispatchEvent(new Event("eye-intro-light")); } function watch() { if (!document.getElementById("eye-intro")) { setTimeout(fire, 50); return; } var mo = new MutationObserver(function () { if (!document.getElementById("eye-intro")) { mo.disconnect(); fire(); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch(); })();