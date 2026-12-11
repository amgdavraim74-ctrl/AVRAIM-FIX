/* skip.js - Skip button + "never show again" checkbox for the eye intro and the phone animation. Load it LAST (after phone-explode.js). */
(function () {
 var KEY = "device-intro-skip";
 var TXT_SKIP = "\u062a\u062e\u0637\u064a";
 var TXT_ALWAYS = "\u0644\u0627 \u062a\u0639\u0631\u0636 \u0627\u0644\u0627\u0646\u062a\u0631\u0648 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649";
 function get() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
 function set(v) { try { if (v) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch (e) {} }
 if (/[?&]intro=1/.test(location.search)) set(false);
 function cleanup(fade) {
 var items = [document.getElementById("eye-intro"), document.getElementById("eye-light"), document.getElementById("brand")], st = document.querySelector(".pe-stage");
 if (st && st.parentNode) items.push(st.parentNode);
 items.forEach(function (n) {
 if (!n) return;
 if (fade) { n.style.transition = "opacity .35s"; n.style.opacity = "0"; setTimeout(function () { n.remove(); }, 380); } else n.remove();
 });
 document.documentElement.style.overflow = "";
 }
 if (get()) { window.__SKIP_INTRO = true; cleanup(false); return; }
 if (!document.getElementById("eye-intro")) return;
 var css = document.createElement("style");
 css.textContent =
 "#skip-bar{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:14px;" +
 "padding:8px 10px 8px 18px;border-radius:99px;background:rgba(5,10,25,.55);border:1px solid rgba(255,255,255,.3);" +
 "-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:400 14px Tahoma,sans-serif;direction:rtl;white-space:nowrap}" +
 "#skip-bar label{display:flex;align-items:center;gap:8px;cursor:pointer;opacity:.9}" +
 "#skip-bar input{width:17px;height:17px;accent-color:#5fb4ff;cursor:pointer;margin:0}" +
 "#skip-bar button{all:unset;cursor:pointer;padding:6px 18px;border-radius:99px;background:rgba(95,180,255,.5);font:500 14px Tahoma,sans-serif;color:#fff}" +
 "#skip-bar button:hover{background:rgba(95,180,255,.75)}";
 document.head.appendChild(css);
 var bar = document.createElement("div");
 bar.id = "skip-bar";
 bar.innerHTML = '<label><input type="checkbox" id="skip-always"><span></span></label><button type="button" id="skip-go"></button>';
 bar.querySelector("span").textContent = TXT_ALWAYS;
 bar.querySelector("button").textContent = TXT_SKIP + " \u203a";
 document.documentElement.appendChild(bar);
 var chk = document.getElementById("skip-always");
 chk.onchange = function () { set(chk.checked); };
 document.getElementById("skip-go").onclick = function (e) {
 e.stopPropagation();
 window.__SKIP_INTRO = true;
 cleanup(true);
 bar.remove();
 };
 bar.addEventListener("click", function (e) { e.stopPropagation(); });
 document.addEventListener("phone-explode-done", function () { if (!document.getElementById("brand")) bar.remove(); }, { once: true });
 document.addEventListener("brand-done", function () { bar.remove(); }, { once: true });
 setTimeout(function () { if (bar.parentNode) bar.remove(); }, 26000);
})();