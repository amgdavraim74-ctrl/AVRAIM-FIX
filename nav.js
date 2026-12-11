/* nav.js - bottom navigation bar with the spotlight beam. It reads the old tab buttons and clicks them for you. */
(function () {
 if (window.AvrNav) return;
 var CSS = [
 "#nv-bar{--n-bg:rgba(12,15,22,.95);--n-bd:rgba(255,255,255,.13);--n-ic:#8d98b3;--n-on:#fff;--n-beam:rgba(255,255,255,.6);--n-cap:#fff;",
 "--n-sh:rgba(0,0,0,.55)}",
 "html[data-mode=light] #nv-bar{--n-bg:rgba(255,255,255,.96);--n-bd:rgba(30,60,120,.2);--n-ic:#6b7a99;--n-on:#1f5fd6;",
 "--n-beam:rgba(45,127,249,.55);--n-cap:#2d7ff9;--n-sh:rgba(40,70,140,.28)}",
 "#nv-bar,#nv-sh{--n-bg:inherit}",
 "html.nv-on .tabs{position:fixed !important;left:0;top:0;z-index:-1;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none}",
 "html.nv-on body{padding-bottom:calc(96px + env(safe-area-inset-bottom)) !important}",
 "html.nv-on #st-b#st-b{bottom:calc(96px + env(safe-area-inset-bottom)) !important}",
 "#nv-bar{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99980;",
 "width:min(94vw,560px);height:68px;display:flex;align-items:stretch;gap:2px;padding:0 6px;direction:rtl;",
 "background:var(--n-bg) !important;border:1px solid var(--n-bd) !important;border-radius:26px !important;",
 "box-shadow:0 12px 34px var(--n-sh) !important;font-family:Tahoma,Arial,sans-serif;-webkit-tap-highlight-color:transparent}",
 "#nv-bar .nb{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;",
 "padding:0 !important;margin:0;background:none !important;border:0 !important;border-radius:18px !important;cursor:pointer;",
 "box-shadow:none !important;overflow:hidden;color:var(--n-ic) !important;font-family:inherit;transition:color .3s}",
 "#nv-bar .nb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;",
 "position:relative;z-index:2;transition:transform .35s cubic-bezier(.3,1.5,.5,1)}",
 "#nv-bar .nb span{position:relative;z-index:2;max-width:100%;padding:0 2px;font-size:10.5px;line-height:1.2;white-space:nowrap;",
 "overflow:hidden;text-overflow:ellipsis;color:inherit !important;background:none !important;border:0 !important;box-shadow:none !important}",
 "#nv-bar .nb svg *{color:inherit !important}",
 "#nv-bar .nb.on{color:var(--n-on) !important}",
 "#nv-bar .nb.on svg{transform:translateY(-2px) scale(1.12)}",
 "#nv-bar .nb:active{transform:scale(.94)}",
 "#nv-bar .nb i{position:absolute;display:block;pointer-events:none}",
 "#nv-bar .nb .beam{top:0;left:50%;width:78%;height:100%;transform:translateX(-50%) scaleY(.1);transform-origin:top;opacity:0;",
 "clip-path:polygon(26% 0,74% 0,96% 100%,4% 100%);filter:blur(4px);background:linear-gradient(180deg,var(--n-beam),transparent 88%);",
 "transition:transform .45s cubic-bezier(.2,.9,.3,1),opacity .35s}",
 "#nv-bar .nb.on .beam{opacity:.95;transform:translateX(-50%) scaleY(1)}",
 "#nv-bar .nb .cap{top:0;left:50%;width:42%;height:3px;border-radius:0 0 5px 5px;background:var(--n-cap);transform:translateX(-50%) scaleX(0);",
 "box-shadow:0 0 12px var(--n-cap);transition:transform .4s}",
 "#nv-bar .nb.on .cap{transform:translateX(-50%) scaleX(1)}",
 "#nv-sh{position:fixed;inset:0;z-index:99979;display:none;direction:rtl}",
 "#nv-sh.open{display:block}",
 "#nv-sh .pn{position:absolute;left:50%;bottom:calc(88px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(92vw,520px);",
 "display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:6px;padding:10px;",
 "background:var(--n-bg) !important;border:1px solid var(--n-bd) !important;border-radius:22px !important;",
 "box-shadow:0 12px 34px var(--n-sh) !important;animation:nvUp .3s cubic-bezier(.2,.9,.3,1)}",
 "@keyframes nvUp{from{opacity:0;transform:translate(-50%,14px)}to{opacity:1;transform:translate(-50%,0)}}",
 "#nv-sh .nb{display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px 4px !important;background:none !important;",
 "border:1px solid var(--n-bd) !important;border-radius:14px !important;color:var(--n-ic) !important;cursor:pointer;box-shadow:none !important;",
 "font-family:inherit}",
 "#nv-sh .nb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}",
 "#nv-sh .nb span{font-size:11px;color:inherit !important;background:none !important;border:0 !important}",
 "#nv-sh .nb.on{color:var(--n-on) !important;border-color:var(--n-on) !important}",
 "#nv-sh .nb svg *{color:inherit !important}"
 ].join("");
 var P = {
 w: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.' +
 '9a6 6 0 0 1 7.9-7.9z"/>',
 b: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
 c: '<path d="M3 3v18h18"/><path d="M7 15v3M12 9v9M17 5v13"/>',
 x: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
 t: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
 u: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 m: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
 p: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 o: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
 g: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>' +
 '<rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
 };
 var RULES = [
 [/\u0639\u0645\u064a\u0644|customer/i, "u"], [/\u0627\u0644\u064a\u0648\u0645|\u062d\u0633\u0627\u0628|today|account|\u062a\u0642\u0641\u064a\u0644|close/i, "c"], [/\u0628\u064a\u0639|\u0645\u0628\u064a\u0639|sale|sell/i, "b"],
 [/\u0645\u0627\u0631\u0643\u0627\u062a|brand|\u0623\u0642\u0633\u0627\u0645|\u0627\u0642\u0633\u0627\u0645|\u0642\u0633\u0645|categor/i, "t"], [/\u0645\u062e\u0632\u0646|\u0631\u0641|stock|store|\u0642\u0637\u0639|part|\u062c\u0631\u062f|\u0635\u0646\u0641|item/i, "x"],
 [/\u062e\u0632\u0646\u0629|\u0639\u0647\u062f\u0629|cash|\u0641\u062a\u062d|drawer/i, "m"], [/\u0627\u0633\u062a\u0644\u0627\u0645|\u0635\u064a\u0627\u0646\u0629|\u0648\u0631\u0634\u0629|repair|receiv|maint|job/i, "w"], [/\u062c\u0647\u0627\u0632|device|phone/i, "p"]
 ];
 var bar, sh, last = "", moreOpen = false, cur = [], pend = 0;
 function norm(t) {
 t = String(t || "").replace(/\s+/g, " ").trim();
 if (/^\u0627\u0644\u064a\u0648\u0645$/.test(t)) return "\u0627\u0644\u062d\u0633\u0627\u0628\u0627\u062a";
 if (/^today$/i.test(t)) return "Accounts";
 return t;
 }
 function icon(label) {
 var i, k = "g";
 for (i = 0; i < RULES.length; i++) { if (RULES[i][0].test(label)) { k = RULES[i][1]; break; } }
 return '<svg viewBox="0 0 24 24">' + P[k] + "</svg>";
 }
 function esc(s) { return String(s).replace(/[<>&]/g, "").split(String.fromCharCode(34)).join(""); }
 function list() {
 var c = document.querySelector(".tabs"), out = [], b, i, a, l;
 if (!c) return out;
 a = c.querySelectorAll("[role=tab],button");
 for (i = 0; i < a.length; i++) {
 b = a[i];
 l = norm(b.textContent);
 if (b.hidden || !l || getComputedStyle(b).display === "none") continue;
 out.push({ el: b, label: l, on: b.getAttribute("aria-selected") === "true" });
 }
 return out;
 }
 function item(x, k, spot) {
 return '<button type="button" class="nb' + (x.on ? " on" : "") + '" data-k="' + k + '" aria-label="' + esc(x.label) + '">' +
 (spot ? '<i class="cap"></i><i class="beam"></i>' : "") + icon(x.label) + "<span>" + esc(x.label) + "</span></button>";
 }
 function render() {
 var L = list(), main = L, rest = [], h = "", g = "", i, sig, ra;
 if (!L.length) { bar.style.display = "none"; document.documentElement.classList.remove("nv-on"); return; }
 sig = JSON.stringify(L.map(function (x) { return [x.label, x.on]; })) + moreOpen;
 if (sig === last) return;
 last = sig; cur = L;
 if (L.length > 5) { main = L.slice(0, 4); rest = L.slice(4); }
 for (i = 0; i < main.length; i++) h += item(main[i], i, true);
 if (rest.length) {
 ra = rest.some(function (x) { return x.on; });
 h += '<button type="button" class="nb' + (ra ? " on" : "") + '" data-more="1" aria-label="more"><i class="cap"></i><i class="beam"></i>' +
 '<svg viewBox="0 0 24 24">' + P.o + "</svg><span>\u0627\u0644\u0645\u0632\u064a\u062f</span></button>";
 for (i = 0; i < rest.length; i++) g += item(rest[i], i + 4, false);
 }
 bar.innerHTML = h; bar.style.display = "flex";
 sh.firstChild.innerHTML = g;
 sh.className = moreOpen && rest.length ? "open" : "";
 document.documentElement.classList.add("nv-on");
 }
 function press(e) {
 var t = e.target, b = t.closest ? t.closest(".nb") : null, k;
 if (!b) { if (t === sh) { moreOpen = false; last = ""; render(); } return; }
 if (b.getAttribute("data-more")) { moreOpen = !moreOpen; last = ""; render(); return; }
 k = +b.getAttribute("data-k");
 moreOpen = false;
 if (cur[k]) cur[k].el.click();
 last = ""; render();
 }
 function later() { if (pend) return; pend = setTimeout(function () { pend = 0; render(); }, 60); }
 function mount() {
 if (bar || !document.body) return;
 var st = document.createElement("style");
 st.id = "nv-css"; st.textContent = CSS; document.head.appendChild(st);
 bar = document.createElement("nav"); bar.id = "nv-bar"; bar.setAttribute("aria-label", "tabs");
 sh = document.createElement("div"); sh.id = "nv-sh"; sh.innerHTML = '<div class="pn"></div>';
 document.body.appendChild(bar); document.body.appendChild(sh);
 bar.addEventListener("click", press); sh.addEventListener("click", press);
 new MutationObserver(later).observe(document.body, {
 subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-selected", "hidden", "style", "class"]
 });
 setInterval(render, 1500);
 render();
 }
 window.AvrNav = { refresh: function () { last = ""; render(); } };
 if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();