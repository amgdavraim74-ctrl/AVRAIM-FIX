/* intro.js v2 - black screen, click: the blue eye opens, floods with white light, the light fades slowly to the page */
(function () {
if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
var css = [
"#eye-intro{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483646;background:#000;",
"display:flex;flex-direction:column;align-items:center;justify-content:center;gap:36px;cursor:pointer;-webkit-tap-highlight-color:transparent}",
"#eye-intro .ei-eye{position:relative;width:min(64vw,340px);height:3px;border-radius:50%;overflow:hidden;",
"background:#0a0d14;box-shadow:0 0 18px 2px rgba(140,180,255,.45);",
"transition:height .6s cubic-bezier(.25,.8,.25,1),box-shadow .6s,transform 1s cubic-bezier(.55,0,.85,.35);",
"animation:ei-pulse 2.2s ease-in-out infinite}",
"#eye-intro.open .ei-eye{height:min(30vw,170px);animation:none;box-shadow:0 0 40px 6px rgba(140,180,255,.35)}",
"#eye-intro.zoom .ei-eye{transform:scale(34)}",
"#eye-intro .ei-ball{position:absolute;left:0;top:50%;width:100%;height:min(30vw,170px);transform:translateY(-50%);",
"background:radial-gradient(ellipse at 50% 50%,#f4f7ff 0%,#dfe6f5 65%,#aab6d2 100%)}",
"#eye-intro .ei-iris{position:absolute;top:50%;left:50%;width:min(26vw,145px);height:min(26vw,145px);",
"transform:translate(-50%,-50%);border-radius:50%;",
"background:radial-gradient(circle,#050b1c 0 30%,#2b6cd6 46%,#5fb4ff 68%,#123a7a 100%)}",
"#eye-intro .ei-pupil{position:absolute;top:50%;left:50%;width:42%;height:42%;transform:translate(-50%,-50%);",
"border-radius:50%;background:#000}",
"#eye-intro .ei-shine{position:absolute;top:22%;left:24%;width:13%;height:13%;border-radius:50%;background:#fff;opacity:.9}",
"#eye-intro .ei-hint{color:rgba(255,255,255,.55);font:300 15px Tahoma,sans-serif;letter-spacing:.5px;",
"animation:ei-blink 2.2s ease-in-out infinite;transition:opacity .3s}",
"#eye-intro.open .ei-hint{opacity:0;animation:none}",
"#eye-light{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483647;pointer-events:none;opacity:0;",
"background:radial-gradient(circle at 50% 50%,#fff 0%,#e4eeff 55%,#bcd4ff 100%)}",
"@keyframes ei-pulse{0%,100%{box-shadow:0 0 10px 1px rgba(140,180,255,.25)}50%{box-shadow:0 0 26px 4px rgba(140,180,255,.6)}}",
"@keyframes ei-blink{0%,100%{opacity:.35}50%{opacity:.85}}"
].join("");
var style = document.createElement("style");
style.textContent = css;
document.head.appendChild(style);
var ov = document.createElement("div");
ov.id = "eye-intro";
ov.innerHTML =
'<div class="ei-eye"><div class="ei-ball"><div class="ei-iris">' +
'<div class="ei-pupil"></div><div class="ei-shine"></div></div></div></div>' +
'<div class="ei-hint">\u0627\u0636\u063a\u0637 \u0644\u0644\u0628\u062f\u0621</div>';
var light = document.createElement("div");
light.id = "eye-light";
document.documentElement.appendChild(ov);
document.documentElement.appendChild(light);
var root = document.documentElement;
var oldOverflow = root.style.overflow;
root.style.overflow = "hidden";
var busy = false;
function go() {
if (busy) return;
busy = true;
document.removeEventListener("keydown", onKey);
ov.classList.add("open");
setTimeout(function () {
ov.classList.add("zoom");
light.style.transition = "opacity .85s cubic-bezier(.5,0,.9,.4)";
light.style.opacity = "1";
}, 650);
setTimeout(function () {
ov.remove();
light.style.transition = "opacity 1.6s cubic-bezier(.25,.6,.4,1)";
light.style.opacity = "0";
}, 1750);
setTimeout(function () {
light.remove();
root.style.overflow = oldOverflow;
}, 3450);
}
function onKey(e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }
ov.addEventListener("click", go);
document.addEventListener("keydown", onKey);
})();