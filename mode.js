/* mode.js - night / day mode with the socket switch. The choice is saved on this device. */
(function () {
 if (window.AvrMode) return;
 var KEY = "avr-mode", de = document.documentElement, btn = null, cur = "dark";
 var CSS = [
 ":root{--m-tx:#fff;--m-mut:#9aa6bd;--m-card:#141a26;--m-row:#0a0d14;--m-in:#0a0d14;--m-bd:#2a3350;--m-bd2:#34406a;",
 "--m-lk:#8fb8ff;--m-ok:#7be0a0;--m-tot:#1b2a4a;--m-btn:#0a1020;--m-dim:rgba(0,0,0,.55);--m-lob:#f2f4ff;--m-lot:#141a2e;",
 "--t-bg:#0c0f16;--t-bd:rgba(255,255,255,.14);--t-in:rgba(0,0,0,.85);--t-hl:rgba(255,255,255,.07)}",
 "html[data-mode=light]{--m-tx:#0f1b33;--m-mut:#5a6a8a;--m-card:#fff;--m-row:#eef3fc;--m-in:#fff;--m-bd:#c9d6ee;--m-bd2:#b5c4e2;",
 "--m-lk:#1f5fd6;--m-ok:#138a4b;--m-tot:#dce8ff;--m-btn:#fff;--m-dim:rgba(20,35,70,.38);--m-lob:#151a2c;--m-lot:#fff;",
 "--t-bg:#bcd3f5;--t-bd:rgba(30,60,120,.3);--t-in:rgba(30,60,120,.4);--t-hl:rgba(255,255,255,.9)}",
 /* light page */
 "html[data-mode=light]{color-scheme:light;background-color:#e8f0ff !important;background-image:",
 "radial-gradient(ellipse 70vw 40vh at 88% -4%,rgba(255,222,150,.65),transparent 70%),",
 "radial-gradient(ellipse 80vw 50vh at 8% 104%,rgba(110,165,255,.4),transparent 70%),",
 "linear-gradient(180deg,#d9e7ff 0%,#f3f7ff 55%,#e6efff 100%) !important}",
 "html[data-mode=light] body::before,html[data-mode=light] body::after{display:none !important}",
 "html[data-mode=light] body{scrollbar-color:rgba(20,40,90,.3) transparent}",
 "html[data-mode=light] body *{color:var(--m-tx) !important}",
 "html[data-mode=light] body :is(.card,[class*=card],[class*=panel],[class*=box],[class*=tile],[class*=modal],[class*=popup],",
 "[class*=banner],section,article,aside,fieldset,details,dialog){background-color:rgba(255,255,255,.66) !important;",
 "border:1px solid rgba(30,60,120,.16) !important;box-shadow:0 8px 26px rgba(40,70,140,.12) !important}",
 "html[data-mode=light] body :is(button,.btn,[role=tab],[role=button],[class*=chip],[class*=pill],[class*=badge],#st,summary)",
 ":not(#sg-ov *):not(#st-o *):not(#st-b):not(#md-t):not(#nv-bar *):not(#nv-sh *){",
 "background-color:rgba(255,255,255,.75) !important;border:1px solid rgba(30,60,120,.22) !important}",
 "html[data-mode=light] body :is(button,.btn,[role=tab],[role=button],#st):hover:not(#sg-ov *):not(#st-o *):not(#st-b):not(" +
 "#md-t):not(#nv-bar *):not(#nv-sh *){",
 "background-color:#fff !important;border-color:rgba(30,60,120,.4) !important}",
 "html[data-mode=light] body :is(button.active,button[aria-pressed=true],[aria-selected=true],.tab.active,#st):not(#sg-ov *" +
 "):not(#st-o *):not(#st-b):not(#md-t):not(#nv-bar *):not(#nv-sh *){",
 "background-color:rgba(45,127,249,.16) !important;border-color:#2d7ff9 !important}",
 "html[data-mode=light] body :is(input,textarea,select):not([type=checkbox]):not([type=radio]):not([type=range]){",
 "background-color:rgba(255,255,255,.85) !important;border:1px solid rgba(30,60,120,.24) !important;color-scheme:light}",
 "html[data-mode=light] body :is(input,textarea)::placeholder{color:rgba(15,27,51,.5) !important}",
 "html[data-mode=light] body select option{background:#fff !important;color:#0f1b33 !important}",
 "html[data-mode=light] body :is(th,td){border-color:rgba(30,60,120,.14) !important}",
 "html[data-mode=light] body table{border-color:rgba(30,60,120,.18) !important}",
 "html[data-mode=light] body :is(.muted,.hint,.empty,small,[class*=muted],[class*=empty],[class*=hint]){color:var(--m-mut) !important}",
 "html[data-mode=light] body input:-webkit-autofill{-webkit-box-shadow:0 0 0 1000px #fff inset !important;",
 "-webkit-text-fill-color:#0f1b33 !important}",
 "html.md-tr,html.md-tr *{transition:background-color .45s,color .45s,border-color .45s}",
 /* the socket switch */
 "#md-t{position:fixed;top:12px;left:12px;z-index:2147483600;width:66px;height:36px;padding:0 !important;margin:0;",
 "border-radius:18px !important;border:1px solid var(--t-bd) !important;background:var(--t-bg) !important;",
 "box-shadow:inset 0 3px 7px var(--t-in),0 1px 0 var(--t-hl) !important;cursor:pointer;direction:ltr;overflow:hidden;",
 "-webkit-tap-highlight-color:transparent;transition:background .5s,border-color .5s}",
 "#md-t:focus-visible{outline:2px solid #6aa2ff !important;outline-offset:2px}",
 "#md-t .k{position:absolute;top:4px;left:4px;width:26px;height:26px;border-radius:50%;display:block;",
 "background:radial-gradient(circle at 32% 28%,#59627a,#1a1e29 72%) !important;color:#e4e9ff !important;",
 "box-shadow:0 4px 8px rgba(0,0,0,.65),inset 0 1px 1px rgba(255,255,255,.28) !important;",
 "transform:translateX(30px);transition:transform .55s cubic-bezier(.5,1.55,.4,.95),background .4s,color .4s,box-shadow .4s}",
 "#md-t[aria-checked=false] .k{transform:translateX(0);background:radial-gradient(circle at 32% 28%,#fff,#f3e6c0 80%) !important;",
 "color:#f29a00 !important;box-shadow:0 4px 8px rgba(30,60,120,.4),inset 0 1px 1px #fff !important}",
 "#md-t:active .k{transform:translateX(30px) scale(.9)}#md-t[aria-checked=false]:active .k{transform:scale(.9)}",
 "#md-t .ic{position:absolute;inset:0;margin:auto;width:18px;height:18px;display:block;overflow:visible}",
 "#md-t .ic,#md-t .ic *{color:inherit !important}",
 "#md-t .co{r:8px;transition:r .5s}#md-t .cu{transition:transform .55s}",
 "#md-t[aria-checked=false] .co{r:5px}#md-t[aria-checked=false] .cu{transform:translate(18px,-16px)}",
 "#md-t .ry{transform-origin:12px 12px;transform:rotate(-90deg) scale(.3);opacity:0;transition:transform .6s,opacity .4s}",
 "#md-t[aria-checked=false] .ry{transform:none;opacity:1}",
 "#md-t .d1,#md-t .d2{position:absolute;display:block;transition:opacity .5s}",
 "#md-t .d1{left:13px;top:11px;width:2px;height:2px;border-radius:50%;background:#fff !important;",
 "box-shadow:9px 7px 0 rgba(255,255,255,.7),-2px 13px 0 rgba(255,255,255,.5),15px -2px 0 rgba(255,255,255,.45) !important}",
 "#md-t .d2{right:12px;top:14px;width:15px;height:6px;border-radius:6px;background:#fff !important;opacity:0;",
 "box-shadow:-4px -3px 0 1px #fff !important}",
 "#md-t[aria-checked=false] .d1{opacity:0}#md-t[aria-checked=false] .d2{opacity:.95}"
 ].join("");
 var ICON = '<svg class="ic" viewBox="0 0 24 24"><mask id="md-mk" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">' +
 '<rect width="24" height="24" fill="#fff"/><circle class="cu" cx="17" cy="8" r="6.5" fill="#000"/></mask>' +
 '<circle class="co" cx="12" cy="12" r="8" fill="currentColor" mask="url(#md-mk)"/>' +
 '<g class="ry" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
 '<path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></g></svg>';
 function read() {
 try { return localStorage.getItem(KEY) === "light" ? "light" : "dark"; } catch (e) { return "dark"; }
 }
 function apply(m, anim) {
 cur = m;
 if (anim) { de.classList.add("md-tr"); setTimeout(function () { de.classList.remove("md-tr"); }, 600); }
 de.setAttribute("data-mode", m);
 if (btn) {
 btn.setAttribute("aria-checked", m === "dark" ? "true" : "false");
 btn.title = m === "dark" ? "\u0648\u0636\u0639 \u0627\u0644\u0644\u064a\u0644 (\u0627\u0636\u063a\u0637 \u0644\u0644\u0646" +
 "\u0647\u0627\u0631)" : "\u0648\u0636\u0639 \u0627\u0644\u0646\u0647\u0627\u0631 (\u0627\u0636\u063a\u0637 \u0644\u0644\u064a" +
 "\u0644)";
 }
 }
 function set(m, anim) {
 try { localStorage.setItem(KEY, m); } catch (e) {}
 apply(m, anim);
 }
 function mount() {
 if (btn || !document.body) return;
 btn = document.createElement("button");
 btn.id = "md-t"; btn.type = "button";
 btn.setAttribute("role", "switch");
 btn.setAttribute("aria-label", "\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0644\u064a\u0644\u064a");
 btn.innerHTML = '<span class="d1"></span><span class="d2"></span><span class="k">' + ICON + "</span>";
 btn.onclick = function () { set(cur === "dark" ? "light" : "dark", true); };
 document.body.appendChild(btn);
 apply(cur, false);
 }
 var st = document.createElement("style");
 st.id = "md-css"; st.textContent = CSS; document.head.appendChild(st);
 apply(read(), false);
 window.AvrMode = { get: function () { return cur; }, set: function (m) { set(m === "light" ? "light" : "dark", true); } };
 window.addEventListener("storage", function (e) { if (e.key === KEY) apply(read(), true); });
 if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();