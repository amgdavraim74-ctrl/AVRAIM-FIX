/* extras.js - WhatsApp button + printable receipt (with QR) on every device card.
 Load AFTER database.js/script.js, e.g. just before skip.js. Does not edit script.js. */
(function () {
 "use strict";
 var CENTER = "\u0648\u0631\u0634\u0629 \u0627\u0644\u0635\u064a\u0627\u0646\u0629";
 function list() { return typeof devices !== "undefined" ? devices : []; }
 function find(code) {
 var a = list(), i;
 for (i = 0; i < a.length; i++) if (a[i].code === code) return a[i];
 return null;
 }
 function E(s) {
 return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
 return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
 });
 }
 function money(n) { n = +n || 0; return String(Math.round(n * 100) / 100); }
 function intl(p) {
 var n = String(p || "").replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/\D/g, "");
 if (n.indexOf("00") === 0) n = n.slice(2);
 else if (n.charAt(0) === "0") n = "20" + n.slice(1);
 return n;
 }
 function rest(d) { return (+d.price || 0) - (+d.paid || 0) - (+d.paidFinal || 0); }
 function qrSvg(code) {
 try { return (typeof qr === "function" && qr(code)) || ""; } catch (e) { return ""; }
 }
 /* ---- editable WhatsApp messages ---- */
 function waText(d) {
 var hi = new Date().getHours() < 12 ? "\u0635\u0628\u0627\u062d \u0627\u0644\u062e\u064a\u0631" : "\u0645\u0633\u0627\u0621" +
 " \u0627\u0644\u062e\u064a\u0631";
 var who = hi + " \u064a\u0627 \u0641\u0646\u062f\u0645 " + (d.customer || "") + "\u060c \u0645\u0639\u0627\u0643 " + CENTER + ".\n";
 var dev = "\u062c\u0647\u0627\u0632\u0643 (" + (d.type || "") + ") \u0643\u0648\u062f " + d.code;
 var r = rest(d);
 if (d.stage === 1) {
 return who + dev + " \u062e\u0644\u0635 \u0648\u062c\u0627\u0647\u0632 \u0644\u0644\u0627\u0633\u062a\u0644\u0627\u0645\u060c" +
 " \u062a\u0642\u062f\u0631 \u062a\u064a\u062c\u064a \u062a\u0633\u062a\u0644\u0645\u0647 \u0641\u064a \u0627\u0644\u0648\u0642" +
 "\u062a \u0627\u0644\u0645\u0646\u0627\u0633\u0628 \u0644\u064a\u0643." +
 (r > 0 ? "\n\u0627\u0644\u0645\u062a\u0628\u0642\u064a \u0644\u0644\u062f\u0641\u0639: " + money(r) + " \u062c.\u0645" : "") + "\n" +
 "\u0634\u0643\u0631\u064b\u0627 \u0644\u062b\u0642\u062a\u0643 \u0641\u064a\u0646\u0627.";
 }
 if (d.stage === 2) {
 return "\u0634\u0643\u0631\u064b\u0627 \u064a\u0627 \u0641\u0646\u062f\u0645 " + (d.customer || "") + " \u0639\u0644\u0649" +
 " \u062b\u0642\u062a\u0643 \u0641\u064a " + CENTER + ". " + dev +
 " \u0627\u062a\u0633\u0644\u0651\u0645\u060c \u0648\u0644\u0648 \u0627\u062d\u062a\u062c\u062a \u0623\u064a \u062d\u0627" +
 "\u062c\u0629 \u0625\u062d\u0646\u0627 \u0645\u0648\u062c\u0648\u062f\u064a\u0646.";
 }
 return who + "\u0627\u0633\u062a\u0644\u0645\u0646\u0627 " + dev + " \u0648\u062c\u0627\u0631\u064a \u0627\u0644\u0634\u063a" +
 "\u0644 \u0639\u0644\u064a\u0647\u060c \u0648\u0647\u0646\u0628\u0644\u063a\u0643 \u0623\u0648\u0644 \u0645\u0627 \u064a\u062e" +
 "\u0644\u0635.";
 }
 function qrText(d) {
 return "\u062f\u0647 \u0648\u0635\u0644 \u062d\u0636\u0631\u062a\u0643 \u064a\u0627 \u0641\u0646\u062f\u0645 " + (d.customer || "") + "\u060c" +
 " \u0627\u062d\u062a\u0641\u0638 \u0628\u0627\u0644\u0640QR \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645" +
 ".";
 }
 function openWa(d, text) {
 var n = intl(d.phone);
 if (n.length < 8) { alert("\u0645\u0641\u064a\u0634 \u0631\u0642\u0645 \u0645\u0648\u0628\u0627\u064a\u0644 \u0645\u0633\u062c" +
 "\u0644 \u0644\u0644\u0639\u0645\u064a\u0644 \u062f\u0647"); return; }
 window.open("https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : ""), "_blank", "noopener");
 }
 /* ---- EAN-13 barcode (reads on any supermarket scanner); encodes the device code as 12 digits + check digit ---- */
 var EL = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
 var EG = ["0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"];
 var ER = ["1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"];
 var EP = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
 function ean(code) {
 var n = String(code), d, sum = 0, i, bits, p;
 if (!/^\d{1,12}$/.test(n)) return null;
 d = ("000000000000" + n).slice(-12);
 for (i = 0; i < 12; i++) sum += +d.charAt(i) * (i % 2 ? 3 : 1);
 d += String((10 - (sum % 10)) % 10);
 p = EP[+d.charAt(0)]; bits = "101";
 for (i = 1; i < 7; i++) bits += (p.charAt(i - 1) === "L" ? EL : EG)[+d.charAt(i)];
 bits += "01010";
 for (i = 7; i < 13; i++) bits += ER[+d.charAt(i)];
 return { bits: bits + "101", digits: d };
 }
 function barSvg(e, m, h) {
 var w = (95 + 18) * m, i = 0, j, r = "";
 while (i < 95) {
 if (e.bits.charAt(i) === "1") {
 j = i;
 while (j + 1 < 95 && e.bits.charAt(j + 1) === "1") j++;
 r += '<rect x="' + (9 + i) * m + '" y="4" width="' + (j - i + 1) * m + '" height="' + h + '"/>';
 i = j + 1;
 } else i++;
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + (h + 24) + '" viewBox="0 0 ' + w + " " + (h + 24) +
 '"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">' + r + '</g><text x="' + w / 2 + '" y="' + (h + 18) +
 '" text-anchor="middle" font-family="monospace" font-size="13" fill="#000">' + e.digits + "</text></svg>";
 }
 /* ---- receipt ---- */
 function receiptHtml(d) {
 var q = qrSvg(d.code), e = ean(d.code);
 var sc = q.indexOf("viewBox") > -1 ? " sc" : "";
 function row(k, v) { return v === "" || v == null ? "" : "<tr><td>" + k + "</td><td>" + E(v) + "</td></tr>"; }
 var when = new Date(d.at || Date.now()).toLocaleString("ar-EG");
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>' +
 "@page{margin:6mm}*{box-sizing:border-box}" +
 ":root{--bg:#0a0d14;--fg:#fff;--mut:#9aa6bd;--ln:#3a4458;--ac:#fff}" +
 "@media print{:root{--bg:#fff;--fg:#111;--mut:#555;--ln:#bbb;--ac:#111}}" +
 "body{margin:0;padding:14px;font:14px Tahoma,Arial,sans-serif;color:var(--fg);background:var(--bg)}" +
 ".h{text-align:center;border-bottom:2px solid var(--ac);padding-bottom:10px;margin-bottom:10px}" +
 ".h b{display:block;font:700 20px Arial,sans-serif;letter-spacing:.35em;padding-left:.35em}" +
 ".h span{display:block;margin-top:4px;color:var(--mut)}.h i{display:block;margin-top:6px;font-style:normal;font-weight:700}" +
 "table{width:100%;border-collapse:collapse}td{padding:5px 0;border-bottom:1px dashed var(--ln);vertical-align:top}" +
 "td:first-child{color:var(--mut);width:40%}td:last-child{font-weight:600}" +
 ".t{border:2px solid var(--ac)}.t td{border-bottom:0;font-size:15px;padding:6px 8px}.t tr:last-child td{font-size:18px;b" +
 "order-top:1px solid var(--ac)}" +
 ".q{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px}" +
 ".q svg{background:#fff;padding:8px;border-radius:8px}.q.sc .qr svg{width:130px;height:130px}.q .bc svg{padding:0;border-radius:8px}" +
 ".cd{text-align:center;margin:8px 0 0;font:700 16px monospace;letter-spacing:.12em}" +
 ".n{margin-top:12px;text-align:center;font-size:12px;color:var(--mut)}img{display:block;margin:8px auto;max-height:90px;border-radius:6px}" +
 '</style></head><body><div class="h"><b>AVRAIM</b><span>' + CENTER + "</span><i>\u0625\u064a\u0635\u0627\u0644 \u0627\u0633" +
 "\u062a\u0644\u0627\u0645 \u062c\u0647\u0627\u0632</i></div>" +
 "<table>" + row("\u0631\u0642\u0645 \u0627\u0644\u0625\u064a\u0635\u0627\u0644", d.code) + row("\u0627\u0644\u062a\u0627" +
 "\u0631\u064a\u062e", when) + row("\u0627\u0644\u0639\u0645\u064a\u0644", d.customer) +
 row("\u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644", d.phone) + row("\u0627\u0644\u062c\u0647\u0627\u0632", d.type) + row("\u0627" +
 "\u0644\u0642\u0637\u0639", d.parts) + row("\u0627\u0644\u0648\u0635\u0641", d.desc) + "</table>" +
 (d.photo ? '<img src="' + E(d.photo) + '" alt="">' : "") +
 '<table class="t" style="margin-top:8px">' + row("\u0633\u0639\u0631 \u0627\u0644\u0635\u064a\u0627\u0646\u0629 \u0627\u0644" +
 "\u0645\u062a\u0641\u0642 \u0639\u0644\u064a\u0647", money(d.price) + " \u062c.\u0645") +
 row("\u0627\u0644\u0645\u062f\u0641\u0648\u0639", money((+d.paid || 0) + (+d.paidFinal || 0)) + " \u062c.\u0645") +
 row("\u0627\u0644\u0645\u062a\u0628\u0642\u064a", money(rest(d)) + " \u062c.\u0645") + "</table>" +
 '<div class="q' + sc + '"><div class="qr">' + q + "</div>" + (e ? '<div class="bc">' + barSvg(e, 1.7, 64) + "</div>" : "") + "</div>" +
 '<p class="cd">' + E(d.code) + "</p>" +
 '<div class="n">\u0627\u062d\u062a\u0641\u0638 \u0628\u0627\u0644\u0625\u064a\u0635\u0627\u0644\u060c \u0648\u0623\u0638' +
 '\u0647\u0631 \u0627\u0644\u0643\u0648\u062f \u0623\u0648 \u0627\u0644\u0640QR \u0639\u0646\u062f \u0627\u0633\u062a\u0644\u0627' +
 '\u0645 \u062c\u0647\u0627\u0632\u0643</div></body></html>';
 }
 /* ---- QR-only card (image) for WhatsApp ---- */
 function toast(msg) {
 var b = document.querySelector("#xr-ov .xr-box"), t;
 if (!b) return;
 t = b.querySelector(".xr-t");
 if (!t) { t = document.createElement("div"); t.className = "xr-t"; b.insertBefore(t, b.firstChild); }
 t.textContent = msg;
 }
 function roundRect(x, px, py, w, h, r) {
 x.beginPath(); x.moveTo(px + r, py);
 x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
 x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r);
 x.closePath(); x.fill();
 }
 function qrPng(d) {
 return new Promise(function (res) {
 try {
 var q = qrcode(0, "M"), n, W = 520, H = 372, k = 2, ls = false, m, ox, oy, i, j, e = ean(d.code), qx, bx, bm = 2, by;
 var c = document.createElement("canvas"), x;
 q.addData(String(d.code)); q.make(); n = q.getModuleCount();
 c.width = W * k; c.height = H * k; x = c.getContext("2d"); x.scale(k, k);
 ls = "letterSpacing" in x;
 x.fillStyle = "#0a0d14"; x.fillRect(0, 0, W, H);
 x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "700 26px Arial";
 if (ls) x.letterSpacing = "9px";
 x.fillText("AVRAIM", W / 2 + 4, 52);
 if (ls) x.letterSpacing = "0px";
 x.font = "15px Tahoma, Arial"; x.fillStyle = "#9aa6bd"; x.direction = "rtl";
 x.fillText(CENTER, W / 2, 80);
 qx = e ? 20 : (W - 220) / 2;
 x.fillStyle = "#fff"; roundRect(x, qx, 100, 220, 220, 14);
 m = Math.floor(188 / n); ox = qx + (220 - m * n) / 2; oy = 100 + (220 - m * n) / 2;
 x.fillStyle = "#000";
 for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(ox + j * m, oy + i * m, m, m);
 if (e) {
 x.fillStyle = "#fff"; roundRect(x, 260, 100, 240, 220, 14);
 bx = 260 + (240 - 95 * bm) / 2; by = 124;
 x.fillStyle = "#000";
 for (i = 0; i < 95; i++) if (e.bits.charAt(i) === "1") x.fillRect(bx + i * bm, by, bm, 130);
 x.direction = "ltr"; x.font = "700 18px monospace"; x.fillText(e.digits, 380, 286);
 }
 x.direction = "ltr"; x.fillStyle = "#fff"; x.font = "700 26px monospace";
 if (ls) x.letterSpacing = "5px";
 x.fillText(String(d.code), W / 2 + 3, 356);
 c.toBlob(function (b) { res(b); }, "image/png");
 } catch (err) { console.error(err); res(null); }
 });
 }
 function saveBlob(blob, d) {
 var a = document.createElement("a");
 a.href = URL.createObjectURL(blob); a.download = "qr-" + d.code + ".png";
 document.body.appendChild(a); a.click(); a.remove();
 toast("\u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u062a\u062d\u0645\u0651\u0644\u062a\u060c \u0627\u0631\u0641\u0642\u0647" +
 "\u0627 \u0641\u064a \u0634\u0627\u062a \u0627\u0644\u0648\u0627\u062a\u0633\u0627\u0628");
 }
 function shareReceipt(d) {
 var text = qrText(d), mobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
 toast("\u062c\u0627\u0631\u064a \u062a\u062c\u0647\u064a\u0632 \u0635\u0648\u0631\u0629 \u0627\u0644\u0640QR...");
 return qrPng(d).then(function (blob) {
 var file;
 if (blob && mobile && window.File && navigator.canShare) {
 file = new File([blob], "qr-" + d.code + ".png", { type: "image/png" });
 if (navigator.canShare({ files: [file] })) {
 return navigator.share({ files: [file], text: text }).then(function () { toast(""); }, function (e) {
 if (!e || e.name !== "AbortError") openWa(d, text);
 });
 }
 }
 if (blob && navigator.clipboard && window.ClipboardItem) {
 return navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(function () {
 toast("\u0635\u0648\u0631\u0629 \u0627\u0644\u0640QR \u0627\u062a\u0646\u0633\u062e\u062a. \u0627\u0644\u0635\u0642\u0647" +
 "\u0627 \u0641\u064a \u0627\u0644\u0634\u0627\u062a \u0628\u0640 Ctrl+V");
 openWa(d, text);
 }, function () { saveBlob(blob, d); openWa(d, text); });
 }
 if (blob) saveBlob(blob, d);
 openWa(d, text);
 });
 }
 /* ---- barcode scanner: scan a device QR anywhere -> opens its full receipt ---- */
 function scanCode(raw) {
 var s = String(raw || "").trim(), m = /[?&]code=([^&\s]+)/.exec(s), d;
 if (m) s = decodeURIComponent(m[1]);
 if (/^\d{12,13}$/.test(s)) s = String(parseInt(s.slice(0, -1), 10));
 if (/^\d+$/.test(s) && s.length < 4) s = ("0000" + s).slice(-4);
 d = find(s);
 if (d) openReceipt(d.code);
 else if (s) alert("\u0645\u0641\u064a\u0634 \u062c\u0647\u0627\u0632 \u0628\u0627\u0644\u0643\u0648\u062f \u062f\u0647: " + s);
 }
 var cur = "";
 function closeRc() { var o = document.getElementById("xr-ov"); if (o) o.remove(); }
 function openReceipt(code) {
 var d = find(code);
 if (!d) return;
 closeRc();
 cur = code;
 var ov = document.createElement("div");
 ov.id = "xr-ov";
 ov.innerHTML = '<div class="xr-box"><iframe class="xr-f" title="receipt"></iframe><div class="xr-bar">' +
 '<button data-xa="print" class="p">\u0637\u0628\u0627\u0639\u0629 / \u062d\u0641\u0638 PDF</button>' +
 '<button data-xa="rwa" class="w">\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0625\u064a\u0635\u0627\u0644 \u0648\u0627\u062a' +
 '\u0633\u0627\u0628</button>' +
 '<button data-xa="close">\u0625\u063a\u0644\u0627\u0642</button></div></div>';
 document.body.appendChild(ov);
 ov.querySelector("iframe").srcdoc = receiptHtml(d);
 }
 /* ---- styles ---- */
 var css = document.createElement("style");
 css.textContent =
 ".xr{display:flex;gap:.5rem;margin-top:.6rem}" +
 ".xr button,.xr-bar button{flex:1;padding:.55rem .6rem;border-radius:10px;border:1px solid rgba(255,255,255,.2);" +
 "background:rgba(255,255,255,.08);color:inherit;font:inherit;cursor:pointer}" +
 ".xr .w{background:#168a48;border-color:#25d366;color:#fff}" +
 "#xr-ov .xr-bar button{background:#2b3550!important;background-image:none!important;border:1px solid #6b7ba3!important;" +
 "color:#fff!important;opacity:1!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}" +
 "#xr-ov .xr-bar .p{background:#1f5fd1!important;border-color:#7db5ff!important}" +
 "#xr-ov .xr-bar .w{background:#12803f!important;border-color:#3be07d!important}" +
 "#xr-ov{position:fixed;inset:0;z-index:99999;background:#050a18;display:flex;align-items:center;justify-content:center;padding:12px}" +
 ".xr-box{width:min(440px,100%);max-height:100%;display:flex;flex-direction:column;gap:10px}" +
 ".xr-t:empty{display:none}.xr-t{background:#12306a;color:#fff;border:1px solid #7db5ff;border-radius:10px;padding:8px 10px" +
 ";font-size:13px;text-align:center}" +
 ".xr-f{width:100%;height:min(72vh,700px);border:0;border-radius:12px;background:#0a0d14}" +
 ".xr-bar{display:flex;gap:8px;flex-wrap:wrap}.xr-bar button{background:#2b3550;border:1px solid #6b7ba3;color:#fff}";
 document.head.appendChild(css);
 /* ---- inject the two buttons into every board card ---- */
 function scan() {
 var cards = document.querySelectorAll("#board article.dv:not([data-xr])"), i, a, src, code, row;
 for (i = 0; i < cards.length; i++) {
 a = cards[i];
 src = a.querySelector("[data-lbl],[data-mv],[data-rm]");
 code = src && (src.dataset.lbl || src.dataset.mv || src.dataset.rm);
 if (!code || !find(code)) continue;
 a.setAttribute("data-xr", "1");
 row = document.createElement("div");
 row.className = "xr";
 row.innerHTML = '<button type="button" class="w" data-xa="wa" data-xc="' + E(code) + '">\u0648\u0627\u062a\u0633\u0627\u0628</button>' +
 '<button type="button" data-xa="rc" data-xc="' + E(code) + '">\u0625\u064a\u0635\u0627\u0644</button>';
 a.appendChild(row);
 }
 }
 var timer = setInterval(function () {
 var b = document.getElementById("board");
 if (!b) return;
 clearInterval(timer);
 new MutationObserver(function () { requestAnimationFrame(scan); }).observe(b, { childList: true, subtree: true });
 scan();
 }, 300);
 var buf = "", last = 0;
 document.addEventListener("keydown", function (e) {
 var t = e.target, now = Date.now();
 if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
 if (e.key === "Enter") {
 if (buf.length >= 3) { e.preventDefault(); scanCode(buf); }
 buf = ""; return;
 }
 if (e.key.length !== 1) return;
 if (now - last > 80) buf = "";
 buf += e.key; last = now;
 }, true);
 document.addEventListener("click", function (e) {
 var b = e.target.closest && e.target.closest("[data-xa]");
 if (!b) { if (e.target.id === "xr-ov") closeRc(); return; }
 e.preventDefault();
 e.stopPropagation();
 var a = b.getAttribute("data-xa"), c = b.getAttribute("data-xc") || cur, d = find(c), f;
 if (a === "close") closeRc();
 else if (!d) return;
 else if (a === "wa") openWa(d, waText(d));
 else if (a === "rc") openReceipt(c);
 else if (a === "rwa") shareReceipt(d);
 else if (a === "print") {
 f = document.querySelector("#xr-ov iframe");
 if (f && f.contentWindow) { f.contentWindow.focus(); f.contentWindow.print(); }
 }
 }, true);
 document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeRc(); });
})();