/* phone-explode.js v4 - real-time 3D (WebGL): screen, frame, board, battery, back separate left to right, regroup, dot, bloom. Load AFTER intro.js */
(function () {
 var END = 8450;
 var C = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
 var L = function (a, b, t) { return a + (b - a) * t; };
 var eio = function (x) { x = C(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
 var eout = function (x) { x = C(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
 var NAMES = ["\u0627\u0644\u0634\u0627\u0634\u0629",
 "\u0627\u0644\u0625\u0637\u0627\u0631 (\u0627\u0644\u0641\u0631\u064a\u0645)",
 "\u0627\u0644\u0644\u0648\u062d\u0629 \u0627\u0644\u0623\u0645 (\u0627\u0644\u0628\u0648\u0631\u062f)",
 "\u0627\u0644\u0628\u0637\u0627\u0631\u064a\u0629",
 "\u0627\u0644\u063a\u0637\u0627\u0621 \u0627\u0644\u062e\u0644\u0641\u064a"];
 var SEP = [1100, 1600, 2100, 2600, 3100], ASM = [5500, 5200, 4900, 4600, 4600];
 var ZA = [.24, .18, .12, .06, 0], ZE = [4.6, 3.45, 2.3, 1.15, 0];
 /* ---------- small matrix helpers (column-major) ---------- */
 function mul(a, b) {
 var o = new Float32Array(16), i, j, k, s;
 for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; }
 return o;
 }
 function idm() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
 function tr(x, y, z) { var m = idm(); m[12] = x; m[13] = y; m[14] = z; return m; }
 function sc(s) { var m = idm(); m[0] = m[5] = m[10] = s; return m; }
 function rY(a) { var m = idm(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
 function rX(a) { var m = idm(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
 function persp(f, asp, n, fa) {
 var m = new Float32Array(16), t = 1 / Math.tan(f / 2);
 m[0] = t / asp; m[5] = t; m[10] = (fa + n) / (n - fa); m[11] = -1; m[14] = 2 * fa * n / (n - fa);
 return m;
 }
 /* ---------- geometry: rounded slab with bevels, optional hole ---------- */
 function rr(w, h, r, n) {
 var pts = [], cs = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270]], i, k, a;
 for (k = 0; k < 4; k++) for (i = 0; i <= n; i++) {
 a = (cs[k][2] + 90 * i / n) * Math.PI / 180;
 pts.push([cs[k][0] + r * Math.cos(a), cs[k][1] + r * Math.sin(a), Math.cos(a), Math.sin(a)]);
 }
 return pts;
 }
 function slab(w, h, r, t, b, rim) {
 var n = 7, S = 4, i, j, i2, th, prof = [], V = [], I = [];
 for (j = 0;
 j <= S;
 j++) { th = j / S * Math.PI / 2;
 prof.push([b * (1 - Math.sin(th)), t / 2 - b * (1 - Math.cos(th)), Math.sin(th), Math.cos(th)]);
 }
 for (j = S;
 j >= 0;
 j--) { th = j / S * Math.PI / 2;
 prof.push([b * (1 - Math.sin(th)), -t / 2 + b * (1 - Math.cos(th)), Math.sin(th), -Math.cos(th)]);
 }
 var rings = prof.map(function (p) { return rr(w - 2 * p[0], h - 2 * p[0], Math.max(r - p[0], .004), n); });
 var N = rings[0].length, base = [];
 function vtx(px, py, pz, nx, ny, nz, u, v) { V.push(px, py, pz, nx, ny, nz, u, v); return V.length / 8 - 1; }
 rings.forEach(function (ring, jj) {
 var p = prof[jj], row = [];
 ring.forEach(function (q) { row.push(vtx(q[0], q[1], p[1], q[2] * p[2], q[3] * p[2], p[3], -1, -1)); });
 base.push(row);
 });
 for (j = 0; j < base.length - 1; j++) for (i = 0; i < N; i++) {
 i2 = (i + 1) % N;
 I.push(base[j][i], base[j][i2], base[j + 1][i2], base[j][i], base[j + 1][i2], base[j + 1][i]);
 }
 function cap(ring, z, nz, hole) {
 var a = ring.map(function (q) { return vtx(q[0], q[1], z, 0, 0, nz, q[0] / w + .5, .5 - q[1] / h); }), c, hb;
 if (!hole) {
 c = vtx(0, 0, z, 0, 0, nz, .5, .5);
 for (i = 0; i < N; i++) I.push(c, a[i], a[(i + 1) % N]);
 } else {
 hb = hole.map(function (q) { return vtx(q[0], q[1], z, 0, 0, nz, q[0] / w + .5, .5 - q[1] / h); });
 for (i = 0; i < N; i++) { i2 = (i + 1) % N; I.push(a[i], a[i2], hb[i2], a[i], hb[i2], hb[i]); }
 }
 }
 if (rim) {
 var hr = rr(w - 2 * rim, h - 2 * rim, Math.max(r - rim, .03), n), tp = [], bt = [];
 cap(rings[0], t / 2, 1, hr); cap(rings[rings.length - 1], -t / 2, -1, hr);
 hr.forEach(function (q) { tp.push(vtx(q[0], q[1], t / 2, -q[2], -q[3], 0, -1, -1));
 bt.push(vtx(q[0], q[1], -t / 2, -q[2], -q[3], 0, -1, -1));
 });
 for (i = 0; i < N; i++) { i2 = (i + 1) % N; I.push(tp[i], tp[i2], bt[i2], tp[i], bt[i2], bt[i]); }
 } else { cap(rings[0], t / 2, 1); cap(rings[rings.length - 1], -t / 2, -1); }
 return { v: new Float32Array(V), i: new Uint16Array(I) };
 }
 /* ---------- procedural textures (canvas 2D) ---------- */
 function mk(w, h, dw, dh) {
 var c = document.createElement("canvas"); c.width = w; c.height = h;
 var x = c.getContext("2d"); x.scale(w / dw, h / dh); return [c, x];
 }
 function rnd(seed) {
 return function () {
 seed |= 0; seed = seed + 0x6D2B79F5 | 0;
 var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
 return ((t ^ t >>> 14) >>> 0) / 4294967296;
 };
 }
 function rrect(x, a, b, w, h, r) {
 x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
 x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
 }
 function lg(x, x0, y0, x1, y1, st) {
 var g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g;
 }
 function canShape(x, a, b, w, h, lab) {
 x.save(); x.shadowColor = "rgba(0,0,0,.65)"; x.shadowBlur = 16; x.shadowOffsetY = 7;
 rrect(x, a, b, w, h, 1.2);
 x.fillStyle = lg(x, a, b, a + w, b + h, [[0, "#f1f5fb"], [.45, "#9aa6bf"], [1, "#cfd8e8"]]);
 x.fill();
 x.restore();
 x.strokeStyle = "#f7faff"; x.lineWidth = .35; rrect(x, a, b, w, h, 1.2); x.stroke();
 x.fillStyle = "rgba(38,48,72,.55)";
 for (var i = a + 2;
 i < a + w - 1.5;
 i += 1.5) for (var j = b + 2;
 j < b + h - 1.5;
 j += 1.5) { x.beginPath();
 x.arc(i, j, .3, 0, 6.3);
 x.fill();
 }
 if (lab) { x.fillStyle = "rgba(30,40,64,.8)";
 x.font = "bold 2.6px sans-serif";
 x.textAlign = "center";
 x.fillText(lab, a + w / 2, b + h / 2 + 1);
 }
 }
 function chip(x, a, b, w, h, txt) {
 x.save(); x.shadowColor = "rgba(0,0,0,.7)"; x.shadowBlur = 10; x.shadowOffsetY = 4;
 x.fillStyle = lg(x, a, b, a + w, b + h, [[0, "#2c3345"], [1, "#07090f"]]); x.fillRect(a, b, w, h); x.restore();
 x.strokeStyle = "rgba(190,200,225,.8)"; x.lineWidth = .25; x.strokeRect(a, b, w, h);
 x.fillStyle = "#d9b45f";
 for (var i = a + .8; i < a + w - .5; i += 1) { x.fillRect(i, b - .7, .5, .6); x.fillRect(i, b + h + .1, .5, .6); }
 for (var j = b + .8; j < b + h - .5; j += 1) { x.fillRect(a - .7, j, .6, .5); x.fillRect(a + w + .1, j, .6, .5); }
 if (txt) { x.fillStyle = "rgba(235,240,255,.55)";
 x.font = "1.8px monospace";
 x.textAlign = "left";
 x.fillText(txt, a + .8, b + h / 2 + .6);
 }
 }
 function screw(x, cx, cy) {
 var g = x.createRadialGradient(cx - .6, cy - .6, .2, cx, cy, 2.6); g.addColorStop(0, "#f3f6fc"); g.addColorStop(1, "#6d7a96");
 x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 2.4, 0, 6.3); x.fill();
 x.strokeStyle = "#2b3550";
 x.lineWidth = .5;
 x.beginPath();
 x.moveTo(cx - 1.4, cy);
 x.lineTo(cx + 1.4, cy);
 x.moveTo(cx, cy - 1.4);
 x.lineTo(cx, cy + 1.4);
 x.stroke();
 }
 function pcbTex() {
 var o = mk(1024, 2048, 92, 195), c = o[0], x = o[1], R = rnd(7), i, px, py, hz, len, qx, qy, vx, vy;
 x.fillStyle = lg(x, 0, 0, 92, 195, [[0, "#14573f"], [1, "#0a2f26"]]); x.fillRect(0, 0, 92, 195);
 for (i = 0; i < 300; i++) { x.fillStyle = "rgba(255,255,255," + (R() * .025) + ")"; x.fillRect(R() * 92, R() * 195, R() * 6, R() * 6); }
 x.lineCap = "round";
 for (i = 0; i < 460; i++) {
 px = Math.round(R() * 46) * 2; py = Math.round(R() * 97) * 2; hz = R() < .5; len = 4 + R() * 26;
 x.strokeStyle = "rgba(228,176,88," + (.16 + R() * .22) + ")"; x.lineWidth = .25 + R() * .35; x.beginPath(); x.moveTo(px, py);
 qx = px + (hz ? len : 0); qy = py + (hz ? 0 : len); x.lineTo(qx, qy);
 if (R() < .6) x.lineTo(qx + (hz ? 4 : (R() < .5 ? 4 : -4)), qy + (hz ? (R() < .5 ? 4 : -4) : 4));
 x.stroke();
 }
 for (i = 0; i < 240; i++) {
 vx = R() * 92; vy = R() * 195; x.fillStyle = "rgba(236,194,104,.75)"; x.beginPath(); x.arc(vx, vy, .45, 0, 6.3); x.fill();
 x.fillStyle = "#06201a"; x.beginPath(); x.arc(vx, vy, .18, 0, 6.3); x.fill();
 }
 x.fillStyle = "#d9b45f";
 for (i = 0; i < 70; i++) x.fillRect(8 + (i % 14) * 2, 150 + Math.floor(i / 14) * 3, 1.3, 2);
 canShape(x, 6, 8, 36, 36, "SoC"); canShape(x, 50, 12, 26, 26, "RAM"); canShape(x, 6, 62, 28, 22, "5G");
 canShape(x, 52, 54, 32, 20, "PMIC"); canShape(x, 56, 104, 28, 26, ""); canShape(x, 8, 128, 30, 22, "");
 chip(x, 30, 98, 18, 14, "WCN7850"); chip(x, 44, 84, 10, 10, "NFC"); chip(x, 50, 140, 20, 18, "UFS 4.0");
 chip(x, 12, 156, 12, 10, "AUD"); chip(x, 70, 166, 14, 10, "PA");
 x.fillStyle = "#c9a44f";
 for (i = 0; i < 9; i++) { x.fillRect(40 + i * 2.2, 120, 1.4, 2.4); x.fillRect(44 + i * 2.2, 164, 1.4, 2.4); }
 x.save(); x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 8; x.shadowOffsetY = 3;
 x.fillStyle = lg(x, 80, 0, 92, 0, [[0, "#2a1c06"], [.5, "#f1d487"], [1, "#2a1c06"]]);
 x.fillRect(80, 64, 9, 34);
 x.fillRect(3, 100, 8, 24);
 x.restore();
 screw(x, 4, 4); screw(x, 88, 4); screw(x, 4, 168); screw(x, 88, 168);
 x.fillStyle = lg(x, 30, 184, 62, 195, [[0, "#e4eaf5"], [1, "#7f8ca6"]]); rrect(x, 30, 183, 32, 10, 3); x.fill();
 x.fillStyle = "rgba(255,255,255,.55)"; x.font = "2.4px monospace"; x.textAlign = "left"; x.fillText("REV 2.1 MB-5G-U", 8, 178);
 return c;
 }
 function batTex() {
 var o = mk(1024, 1024, 80, 113), c = o[0], x = o[1], i;
 x.fillStyle = lg(x, 0, 0, 80, 113, [[0, "#c9d3e8"], [.5, "#8294b6"], [1, "#d3dcef"]]); x.fillRect(0, 0, 80, 113);
 x.fillStyle = lg(x, 0, 0, 0, 113, [[0, "#173694"], [.5, "#2b61de"], [1, "#16358c"]]); rrect(x, 5, 12, 70, 96, 3); x.fill();
 x.fillStyle = "#f2f5fb"; rrect(x, 11, 30, 58, 60, 2); x.fill();
 x.fillStyle = "#0e1a3a"; x.textAlign = "center"; x.font = "bold 7px Arial, sans-serif"; x.fillText("Li-ion Polymer", 40, 41);
 x.font = "bold 11px Arial, sans-serif"; x.fillText("4500 mAh", 40, 55);
 x.font = "4.2px Arial, sans-serif"; x.fillText("3.87V 17.4Wh TYP 4400mAh", 40, 62);
 x.fillStyle = "#2a3350"; for (i = 0; i < 5; i++) x.fillRect(15, 66 + i * 2.2, 36 - (i % 3) * 5, .9);
 for (i = 0; i < 60; i++) x.fillRect(15 + i * .75, 79, .3 + (i * 7 % 3) * .25, 7);
 x.strokeStyle = "#0e1a3a";
 x.lineWidth = .6;
 x.beginPath();
 x.arc(60, 74, 4, 0, 6.3);
 x.stroke();
 x.font = "bold 3px Arial";
 x.fillText("CE", 60, 75.2);
 x.strokeStyle = "#e0a800"; x.beginPath(); x.moveTo(60, 79); x.lineTo(64, 87); x.lineTo(56, 87); x.closePath(); x.stroke();
 x.fillStyle = lg(x, 0, 0, 80, 0, [[0, "#2a1c06"], [.5, "#f1d487"], [1, "#2a1c06"]]); x.fillRect(26, 2, 28, 7);
 x.fillStyle = "rgba(255,255,255,.8)"; x.fillRect(8, 100, 64, 3);
 return c;
 }
 function scrTex() {
 var o = mk(1024, 2048, 100, 205), c = o[0], x = o[1], i, g;
 x.fillStyle = lg(x, 0, 0, 100, 205, [[0, "#0d2253"], [.5, "#050b20"], [1, "#0c1b44"]]); x.fillRect(0, 0, 100, 205);
 g = x.createRadialGradient(80, 40, 2, 80, 40, 70); g.addColorStop(0, "rgba(70,130,255,.35)"); g.addColorStop(1, "rgba(70," +
 "130,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 100, 205);
 x.fillStyle = "#fff"; x.textAlign = "left"; x.font = "bold 4px Arial"; x.fillText("9:41", 8, 9);
 x.fillStyle = "rgba(255,255,255,.85)"; rrect(x, 78, 5.5, 9, 4, 1.2); x.fill(); x.fillRect(87.4, 6.8, 1, 1.6);
 x.fillStyle = "#000"; x.beginPath(); x.arc(50, 8, 2, 0, 6.3); x.fill(); x.strokeStyle = "rgba(120," +
 "150,220,.5)"; x.lineWidth = .3; x.stroke();
 x.direction = "rtl"; x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "bold 10px Tahoma, Arial," +
 " sans-serif"; x.fillText("AVRAIM  AMGD", 50, 34);
 x.font = "4px Tahoma, Arial, sans-serif";
 x.fillStyle = "rgba(255,255,255,.6)";
 x.fillText("\u0644\u0648\u062d\u0629 \u0627\u0644\u062a\u062d\u0643\u0645", 50, 41);
 ["\u0627\u0644\u0635\u064a\u0627\u0646\u0629",
 "\u0627\u0644\u0628\u064a\u0639",
 "\u0627\u0644\u064a\u0648\u0645"].forEach(function (t, k) {
 rrect(x, 8 + k * 29, 48, 26, 9, 4.5); x.fillStyle = k === 0 ? "rgba(90,160,255,.55)" : "rgba(255," +
 "255,255,.08)"; x.fill();
 x.strokeStyle = "rgba(170,205,255,.35)"; x.lineWidth = .3; x.stroke(); x.fillStyle = "#fff"; x.font = "bold 4px Tahoma," +
 " Arial"; x.fillText(t, 21 + k * 29, 53.8);
 });
 for (i = 0; i < 4; i++) {
 rrect(x, 8, 64 + i * 31, 84, 26, 5); x.fillStyle = "rgba(255,255,255,.07)"; x.fill(); x.strokeStyle = "rgba(170," +
 "205,255,.3)"; x.lineWidth = .3; x.stroke();
 x.fillStyle = lg(x, 0, 0, 14, 14, [[0, "#6fb2ff"], [1, "#2b5fd6"]]); rrect(x, 76, 70 + i * 31, 12, 12, 3.5); x.fill();
 x.fillStyle = "rgba(255,255,255,.8)"; rrect(x, 38, 71 + i * 31, 32, 2.6, 1.3); x.fill(); x.fillStyle = "rgba(255," +
 "255,255,.35)"; rrect(x, 48, 77 + i * 31, 22, 2.2, 1.1); x.fill();
 x.fillStyle = "rgba(120,190,255,.9)"; x.font = "bold 5px Arial"; x.fillText(String(120 + i * 35), 20, 81 + i * 31);
 }
 x.fillStyle = "rgba(255,255,255,.55)"; rrect(x, 33, 196, 34, 1.8, .9); x.fill();
 return c;
 }
 function backTex() {
 var o = mk(1024, 2048, 100, 205), c = o[0], x = o[1], R = rnd(3), i;
 x.fillStyle = lg(x, 0, 0, 100, 205, [[0, "#1d2a45"], [.5, "#0c1324"], [1, "#18233f"]]); x.fillRect(0, 0, 100, 205);
 for (i = 0; i < 160; i++) { x.fillStyle = "rgba(255,255,255," + (R() * .02) + ")"; x.fillRect(R() * 100, R() * 205, R() * 8, R() * 8); }
 x.lineWidth = .55;
 for (i = 0;
 i < 7;
 i++) { x.strokeStyle = "rgba(222,166,84," + (.55 - i * .04) + ")";
 rrect(x, 16 + i * 1.3, 70 + i * 1.3, 68 - i * 2.6, 120 - i * 2.6, 12 - i);
 x.stroke();
 }
 for (i = 0; i < 12; i++) { x.strokeStyle = "rgba(222,166,84,.45)"; x.beginPath(); x.arc(50, 128, 9 + i * 1.3, 0, 6.3); x.stroke(); }
 x.fillStyle = lg(x, 0, 0, 40, 0, [[0, "#2e3b5e"], [1, "#1a2440"]]);
 rrect(x, 8, 176, 30, 12, 2);
 x.fill();
 rrect(x, 70, 152, 20, 24, 2);
 x.fill();
 x.fillStyle = "rgba(190,205,235,.3)"; x.fillRect(0, 22, 100, 1.4); x.fillRect(0, 186, 100, 1.4);
 x.save(); x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = 14; x.shadowOffsetY = 5;
 x.fillStyle = "#04060c"; rrect(x, 50, 6, 44, 48, 11); x.fill(); x.restore();
 x.strokeStyle = "rgba(180,200,240,.6)"; x.lineWidth = .4; rrect(x, 50, 6, 44, 48, 11); x.stroke();
 [[63, 18], [63, 41], [82, 29]].forEach(function (p) {
 var g = x.createRadialGradient(p[0] + 1, p[1] - 1, 1, p[0], p[1], 8);
 g.addColorStop(0, "#8ab8f2");
 g.addColorStop(.35, "#04070f");
 g.addColorStop(.8, "#12347c");
 g.addColorStop(1, "#08183a");
 x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], 8, 0, 6.3); x.fill(); x.strokeStyle = "#97a6c4"; x.lineWidth = 1.1; x.stroke();
 });
 return c;
 }
 /* ---------- shaders ---------- */
 var VS = [
 "attribute vec3 aP; attribute vec3 aN; attribute vec2 aT;",
 "uniform mat4 uM; uniform mat4 uVP; uniform mat3 uNR;",
 "varying vec3 vW; varying vec3 vN; varying vec2 vT;",
 "void main(){ vec4 w = uM * vec4(aP, 1.0); vW = w.xyz; vN = uNR * aN; vT = aT; gl_Position = uVP * w;" +
 " }"
 ].join("\n");
 var FS = [
 "precision highp float;",
 "varying vec3 vW; varying vec3 vN; varying vec2 vT;",
 "uniform sampler2D uTex; uniform vec3 uBase; uniform vec3 uCam;",
 "uniform float uTexOn; uniform float uMetal; uniform float uRough; uniform float uEmis; uniform float uCoat;" +
 " uniform float uA;",
 "vec3 env(vec3 d){",
 " vec3 c = mix(vec3(.015,.02,.045), vec3(.10,.20,.42), smoothstep(-.2,1.,d.y*.5+.5));",
 " c += vec3(1.5,1.6,1.8) * smoothstep(.86,.97, dot(d, normalize(vec3(.35,.75,.55))));",
 " c += vec3(.25,.55,1.3) * smoothstep(.78,.95, dot(d, normalize(vec3(-.8,.15,.5))));",
 " c += vec3(1.0,.9,.8) * .8 * smoothstep(.84,.97, dot(d, normalize(vec3(.9,.2,.35))));",
 " c += vec3(.10,.20,.40) * smoothstep(.0,-.9,d.y) * .8;",
 " return c; }",
 "void main(){",
 " vec3 N = normalize(vN); vec3 V = normalize(uCam - vW); if (dot(N,V) < 0.0) N = -N;",
 " vec4 tx = texture2D(uTex, vT); float tm = step(0., vT.x) * uTexOn;",
 " vec3 tl = pow(tx.rgb, vec3(2.2)); vec3 alb = mix(uBase, tl, tm);",
 " float nv = max(dot(N,V), 0.0); vec3 R = reflect(-V, N);",
 " vec3 F0 = mix(vec3(.04), alb, uMetal); vec3 F = F0 + (vec3(1.0) - F0) * pow(1.0 - nv, 5.0);",
 " vec3 e = env(R); vec3 eb = env(normalize(mix(R, N, .85))) * .6 + vec3(.02,.03,.06);",
 " vec3 refl = mix(e, eb, uRough) * F * (1.0 - uRough * .5);",
 " vec3 L1 = normalize(vec3(.4,.8,.7)); vec3 L2 = normalize(vec3(-.7,.2,.6));",
 " float d1 = max(dot(N,L1), 0.0); float d2 = max(dot(N,L2), 0.0);",
 " vec3 diff = alb * (1.0 - uMetal) * (vec3(.10,.14,.24) + vec3(1.0,.97,.92) * d1 * .9 + vec3(.3,.5," +
 "1.0) * d2 * .6);",
 " vec3 H1 = normalize(L1 + V); float sp = pow(max(dot(N,H1), 0.0), mix(240.0, 20.0, uRough)) * (1.0 - uRough * .6);" +
 "",
 " vec3 col = diff + refl + vec3(1.0,.98,.95) * sp * (.3 + uMetal);",
 " col += tl * uEmis * tm;",
 " col += uCoat * env(R) * pow(1.0 - nv, 3.0) * .5;",
 " col += vec3(.15,.35,.9) * pow(1.0 - nv, 3.0) * .15;",
 " col = 1.0 - exp(-col * 1.3); col = pow(col, vec3(1.0/2.2));",
 " gl_FragColor = vec4(col * uA, uA); }"
 ].join("\n");
 var CSS = ".pe-stage{position:absolute;top:0;left:0;right:0;bottom:0;overflow:hidden;direction:ltr;background:radial-gradient(ellipse at 50% 45%," +
 "#0b1536 0%,#04081a 60%,#01020a 100%)}" +
 ".pe-st{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff}" +
 ".pe-halo{position:absolute;left:50%;top:50%;border-radius:50%;background:radial-gradient(circle,rgba(70," +
 "130,255,.3),rgba(70,130,255,0) 65%);transform:translate(-50%,-50%)}" +
 ".pe-cv{position:absolute;left:0;top:0;width:100%;height:100%}" +
 ".pe-lab{position:absolute;left:0;top:0;padding:.3em .8em;font:500 13px Tahoma,sans-serif;color:#fff;" +
 "background:rgba(20,45,100,.6);border:1px solid rgba(150,200,255,.55);border-radius:99px;opacity:0;" +
 "white-space:nowrap;direction:rtl}" +
 ".pe-dot{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px;border-radius:50%;opacity:0;" +
 "background:radial-gradient(circle,#fff 0 25%,#5fb4ff 60%,#2b6cd6);box-shadow:0 0 18px 6px rgba(90," +
 "160,255,.8),0 0 60px 18px rgba(60,130,255,.45)}" +
 ".pe-ring{position:absolute;left:50%;top:50%;border:2px solid rgba(150,200,255,.9);border-radius:50%;" +
 "opacity:0;transform:translate(-50%,-50%);box-shadow:0 0 30px 6px rgba(80,150,255,.55)}";
 function el(c, p, t) { var d = document.createElement(t || "div"); d.className = c; if (p) p.appendChild(d); return d; }
 function build(host) {
 if (!document.getElementById("pe-css")) {
 var st = document.createElement("style"); st.id = "pe-css"; st.textContent = CSS; document.head.appendChild(st);
 }
 var stage = el("pe-stage", host), i, W = 1, H = 1, last = 0, wide = true, ES = 1, D = 13, asp = 1.7, VP;
 for (i = 0; i < 120; i++) {
 var s = el("pe-st", stage);
 s.style.left = Math.random() * 100 + "%";
 s.style.top = Math.random() * 100 + "%";
 s.style.opacity = (.25 + Math.random() * .6).toFixed(2);
 }
 var halo = el("pe-halo", stage), cv = el("pe-cv", stage, "canvas"), ring = el("pe-ring", stage), dot = el("pe-dot", stage);
 var labs = NAMES.map(function (n) { var d = el("pe-lab", stage); d.textContent = n; return d; });
 var gl = null;
 try { gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true }); } catch (e) { gl = null; }
 if (!gl) return { seek: function () {}, play: function (done) { setTimeout(done, 30); }, stage: stage };
 function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
 var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
 gl.linkProgram(pr); gl.useProgram(pr);
 var U = {}; ["uM",
 "uVP",
 "uNR",
 "uTex",
 "uBase",
 "uCam",
 "uTexOn",
 "uMetal",
 "uRough",
 "uEmis",
 "uCoat",
 "uA"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
 var A = { p: gl.getAttribLocation(pr, "aP"), n: gl.getAttribLocation(pr, "aN"), t: gl.getAttribLocation(pr, "aT") };
 var aniso = gl.getExtension("EXT_texture_filter_anisotropic");
 function tex(c) {
 var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
 gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
 if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 return t;
 }
 function mesh(g) {
 var vb = gl.createBuffer(), ib = gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW);
 return { vb: vb, ib: ib, n: g.i.length };
 }
 var PARTS = [
 { m: mesh(slab(1, 2.05, .12, .045, .014)), t: tex(scrTex()), on: 1, base: [.02, .03, .06], metal: 0, rough: .06, emis: 1.05, coat: 1 },
 { m: mesh(slab(1.04, 2.09, .13, .12, .016, .05)), t: null, on: 0, base: [.8, .78, .74], metal: 1, rough: .34, emis: 0, coat: 0 },
 { m: mesh(slab(.92, 1.95, .05, .02, .004)), t: tex(pcbTex()), on: 1, base: [.1, .3, .2], metal: .25, rough: .42, emis: 0, coat: 0 },
 { m: mesh(slab(.8, 1.1275, .05, .05, .014)), t: tex(batTex()), on: 1, base: [.5, .55, .7], metal: .45, rough: .32, emis: 0, coat: .3 },
 { m: mesh(slab(1, 2.05, .12, .045, .016)), t: tex(backTex()), on: 1, base: [.05, .07, .13], metal: .1, rough: .14, emis: 0, coat: .6 }
 ];
 var blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank);
 gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
 gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
 gl.clearColor(0, 0, 0, 0); gl.uniform1i(U.uTex, 0);
 function layout() {
 var dpr = Math.min(window.devicePixelRatio || 1, 2);
 W = host.clientWidth || window.innerWidth; H = host.clientHeight || window.innerHeight;
 cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
 wide = W >= 700; ES = wide ? 1 : .55; asp = W / H;
 var fov = 11 * Math.PI / 180, Hv = Math.max(3.9, (4.6 * ES + 1.9) / asp);
 D = Hv / (2 * Math.tan(fov / 2));
 VP = mul(persp(fov, asp, 1, 80), tr(0, 0, -D));
 halo.style.width = halo.style.height = Math.min(W, H) * 1.1 + "px";
 seek(last);
 }
 function seek(t) {
 last = t;
 var ap = eout(t / 900), z = [], k, e, p = eio((t - 6350) / 700), shf = eio((t - 900) / 800) * (1 - eio((t - ASM[0]) / 650));
 for (k = 0; k < 5; k++) { e = eio((t - SEP[k]) / 650) * (1 - eio((t - ASM[k]) / 650)); z[k] = L(ZA[k], ZE[k], e) * ES; }
 var s = L(.8, 1, ap) * L(1, .02, p), ry = -(58 - 14 * p) * Math.PI / 180, rx = (-8 + 8 * p + 2 * Math.sin(t / 900)) * Math.PI / 180;
 var bob = .03 * Math.sin(t / 700) * (1 - p), sx = 1.97 * ES * shf * s;
 var Rm = mul(rX(rx), rY(ry)), NR = new Float32Array([Rm[0], Rm[1], Rm[2], Rm[4], Rm[5], Rm[6], Rm[8], Rm[9], Rm[10]]);
 var op = ap * (1 - C((t - 6950) / 250, 0, 1));
 gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
 gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniformMatrix3fv(U.uNR, false, NR); gl.uniform3f(U.uCam, 0, 0, D);
 var sr = stage.getBoundingClientRect(), M, q, px, py, lb, a;
 for (k = 0; k < 5; k++) {
 var P = PARTS[k];
 M = mul(tr(sx, bob, 0), mul(Rm, mul(sc(s), tr(0, 0, z[k]))));
 gl.uniformMatrix4fv(U.uM, false, M);
 gl.uniform3fv(U.uBase, P.base); gl.uniform1f(U.uMetal, P.metal); gl.uniform1f(U.uRough, P.rough); gl.uniform1f(U.uEmis, P.emis);
 gl.uniform1f(U.uCoat, P.coat); gl.uniform1f(U.uTexOn, P.on); gl.uniform1f(U.uA, op);
 gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, P.t || blank);
 gl.bindBuffer(gl.ARRAY_BUFFER, P.m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, P.m.ib);
 gl.enableVertexAttribArray(A.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 32, 0);
 gl.enableVertexAttribArray(A.n); gl.vertexAttribPointer(A.n, 3, gl.FLOAT, false, 32, 12);
 gl.enableVertexAttribArray(A.t); gl.vertexAttribPointer(A.t, 2, gl.FLOAT, false, 32, 24);
 gl.drawElements(gl.TRIANGLES, P.m.n, gl.UNSIGNED_SHORT, 0);
 /* label anchor: bottom centre of this layer */
 q = [M[0] * 0 + M[4] * -1.25 + M[12], M[1] * 0 + M[5] * -1.25 + M[13], M[2] * 0 + M[6] * -1.25 + M[14]];
 var cx = VP[0] * q[0] + VP[4] * q[1] + VP[8] * q[2] + VP[12], cy = VP[1] * q[0] + VP[5] * q[1] + VP[9] * q[2] + VP[13];
 var cw = VP[3] * q[0] + VP[7] * q[1] + VP[11] * q[2] + VP[15];
 px = (cx / cw * .5 + .5) * W; py = (1 - (cy / cw * .5 + .5)) * H;
 lb = labs[k];
 a = C((t - SEP[k] - 500) / 250, 0, 1) * (1 - C((t - 4500) / 250, 0, 1));
 if (wide) lb.style.transform = "translate(" + (px - lb.offsetWidth / 2).toFixed(0) + "px," + (py + 8).toFixed(0) + "px)";
 else {
 a = C((t - SEP[k] - 500) / 200, 0, 1) * (1 - C((t - (k < 4 ? SEP[k + 1] : 4500) - 100) / 200, 0, 1));
 lb.style.transform = "translate(" + ((W - lb.offsetWidth) / 2).toFixed(0) + "px," + (H - 46).toFixed(0) + "px)";
 }
 lb.style.opacity = a.toFixed(3);
 }
 halo.style.opacity = (.9 * ap * (1 - C((t - 6350) / 700, 0, 1))).toFixed(3);
 var hq = C((t - 7150) / 1250, 0, 1), Rr = eout(hq) * (Math.sqrt(W * W + H * H) / 2 + 220), f = 40 + 140 * hq;
 dot.style.opacity = (C((t - 6800) / 300, 0, 1) * (1 - C((t - 7150) / 120, 0, 1))).toFixed(3);
 dot.style.transform = "scale(" + (1 + .25 * Math.sin(t / 90)).toFixed(3) + ")";
 ring.style.width = ring.style.height = 2 * Rr + "px"; ring.style.opacity = hq > 0 && hq < 1 ? (.9 * (1 - hq)).toFixed(3) : 0;
 var mk2 = hq > 0 ? "radial-gradient(circle at 50% 50%,transparent " + Rr.toFixed(0) + "px,#000 " + (Rr + f).toFixed(0) + "px)" : "none";
 stage.style.webkitMaskImage = mk2; stage.style.maskImage = mk2;
 }
 function play(done) {
 var t0 = performance.now();
 (function tick(now) { if (!host.isConnected) return;
 var t = now - t0;
 seek(t);
 if (t < END) requestAnimationFrame(tick);
 else if (done) done();
 })(t0);
 }
 layout(); window.addEventListener("resize", layout);
 return { seek: seek, play: play, stage: stage };
 }
 window.PhoneExplode = { build: build, END: END };
 if (window.__PE_MANUAL) return;
 var host = document.createElement("div");
 host.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483645;pointer-events:none";
 function start() {
 document.documentElement.appendChild(host);
 var api = build(host);
 api.play(function () { host.remove(); document.dispatchEvent(new Event("phone-explode-done")); });
 }
 var fired = false;
 function go() { if (window.__SKIP_INTRO) return; if (!fired) { fired = true; start(); } }
 function decide() {
 if (!document.querySelector('script[src$="intro.js"]') || !document.getElementById("eye-intro")) { go(); return; }
 var mo = new MutationObserver(function () { if (!document.getElementById("eye-intro")) { mo.disconnect(); go(); } });
 mo.observe(document.documentElement, { childList: true, subtree: true });
 document.addEventListener("eye-intro-light", function () { mo.disconnect(); go(); }, { once: true });
 }
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", decide);
 else decide();
})();