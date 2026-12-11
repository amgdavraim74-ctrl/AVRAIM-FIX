/* theme.js v3 - moves each field title inside the field as a light placeholder */
(function () {
 var OK = /^(text|search|tel|number|email|url|password)$/i;
 var CTRL = "input,textarea,select,button";
 var TITLE = /^(LABEL|SPAN|DIV|SMALL|B|STRONG|P|H4|H5|H6)$/;
 function eligible(el) {
 if (el.tagName === "TEXTAREA") return true;
 if (el.tagName === "INPUT") return OK.test(el.getAttribute("type") || "text");
 return false;
 }
 function ownText(node) {
 var t = "";
 node.childNodes.forEach(function (n) {
 if (n.nodeType === 3) t += n.textContent;
 else if (n.nodeType === 1 && !n.matches(CTRL) && !n.querySelector(CTRL)) t += n.textContent;
 });
 return t.replace(/\s+/g, " ").trim();
 }
 function findTitle(el) {
 if (el.labels && el.labels.length) return el.labels[0];
 var p = el.previousElementSibling;
 if (p && TITLE.test(p.tagName) && !p.matches(CTRL) && !p.querySelector(CTRL)) {
 var t = p.textContent.replace(/\s+/g, " ").trim();
 if (t && t.length < 60) return p;
 }
 var w = el.closest("label");
 if (w) return w;
 return null;
 }
 function hide(title, el) {
 if (title.contains(el)) {
 title.childNodes.forEach(function (n) {
 if (n.nodeType === 3 && n.textContent.trim()) {
 var s = document.createElement("span");
 s.className = "ph-label";
 n.parentNode.insertBefore(s, n);
 s.appendChild(n);
 }
 });
 title.setAttribute("data-ph", "1");
 } else {
 title.classList.add("ph-label");
 title.setAttribute("data-ph", "1");
 }
 }
 function run() {
 document.querySelectorAll("input,textarea").forEach(function (el) {
 if (!eligible(el) || el.closest("[data-nophold]")) return;
 var title = findTitle(el);
 if (!title) return;
 var text = ownText(title);
 if (!text) return;
 if (el.getAttribute("placeholder") !== text) el.setAttribute("placeholder", text);
 if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", text);
 if (!title.getAttribute("data-ph")) hide(title, el);
 });
 }
 var timer;
 function schedule() { clearTimeout(timer); timer = setTimeout(run, 60); }
 function start() {
 run();
 new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
 }
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
 else start();
})();