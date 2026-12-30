/* DUD Solutions - New Year greeting card generator (auto: Dec 30 -> Jan 5, every year).
   Visitor types a name -> a modern 1080x1350 card with the DUD logo is generated -> Download or Share on WhatsApp.
   Preview any time: ?wish=1     Fake a date: ?wish=2026-12-31 */
(function () {
  "use strict";

  var params = new URLSearchParams(location.search);
  var preview = params.get("wish");
  var fake = 0;
  if (preview && /^\d{4}-\d{2}-\d{2}$/.test(preview)) {
    var pp = preview.split("-");
    fake = new Date(+pp[0], +pp[1] - 1, +pp[2], 9, 0, 0).getTime() - Date.now();
  }
  var today = new Date(Date.now() + fake);
  var m = today.getMonth(), d = today.getDate(), y = today.getFullYear();
  var active = (m === 11 && d >= 30) || (m === 0 && d <= 5);
  if (!active && !preview) return;
  var YEAR = (m === 11) ? y + 1 : (m === 0 ? y : y + 1);

  var W = 1080, H = 1350;
  var SITE = location.host || "dudsolutions";
  var FONT = "'DM Sans','Manrope',system-ui,sans-serif";

  /* ---------- themes ---------- */
  var THEMES = [
    { id: "gold", label: "Midnight Gold",
      bg: ["#070824", "#17155a", "#2a1b63"], blobs: ["rgba(120,90,255,.55)", "rgba(255,160,70,.28)", "rgba(60,170,255,.30)"],
      fw: ["#ffd36b", "#ffb347", "#fff1bd", "#9cc9ff", "#ff7eb6"], gold: ["#fff6d0", "#ffd36b", "#ff9f43"], accent: "#ffd36b", swatch: "linear-gradient(135deg,#17155a,#ffd36b)" },
    { id: "aurora", label: "Aurora",
      bg: ["#041a2b", "#0b3a4a", "#1b2a6b"], blobs: ["rgba(40,220,180,.45)", "rgba(80,120,255,.45)", "rgba(190,90,255,.30)"],
      fw: ["#7dffd8", "#7fb4ff", "#d6a8ff", "#ffffff", "#5eead4"], gold: ["#eafff8", "#8ff5d6", "#5fb7ff"], accent: "#7dffd8", swatch: "linear-gradient(135deg,#0b3a4a,#7dffd8)" },
    { id: "rose", label: "Rose Sunrise",
      bg: ["#1d0a2e", "#4a1456", "#7a1f4f"], blobs: ["rgba(255,90,150,.5)", "rgba(255,170,90,.35)", "rgba(140,90,255,.32)"],
      fw: ["#ff8fc0", "#ffc27a", "#fff0d6", "#c9a6ff", "#ff6f91"], gold: ["#fff0e0", "#ffc2d4", "#ff8fa8"], accent: "#ffb0cc", swatch: "linear-gradient(135deg,#4a1456,#ff8fc0)" },
    { id: "emerald", label: "Royal Emerald",
      bg: ["#03150f", "#0a3a2b", "#12483a"], blobs: ["rgba(30,200,130,.45)", "rgba(255,200,90,.25)", "rgba(20,120,110,.4)"],
      fw: ["#ffd98a", "#7dffc0", "#fff4d1", "#ffc857", "#a8ffe0"], gold: ["#fff3c4", "#f2c35a", "#c8912f"], accent: "#f2c35a", swatch: "linear-gradient(135deg,#0a3a2b,#f2c35a)" },
    { id: "ice", label: "Ice Silver",
      bg: ["#0a1630", "#1c2d5a", "#34456f"], blobs: ["rgba(150,190,255,.45)", "rgba(220,230,255,.3)", "rgba(120,140,255,.35)"],
      fw: ["#ffffff", "#cfe1ff", "#a9c4ff", "#e8f0ff", "#9fb7ff"], gold: ["#ffffff", "#dfe9ff", "#9fb4e6"], accent: "#cfe1ff", swatch: "linear-gradient(135deg,#34456f,#e8f0ff)" }
  ];

  var MESSAGES = [
    "Wishing you a year filled with success, joy and new beginnings.",
    "May every day of the new year bring you health, happiness and peace.",
    "Here's to bold ideas, big wins and brighter days ahead."
  ];
  var LAYOUTS = ["Fireworks", "Midnight"];
  var state = { name: "", theme: 0, seed: 7, layout: 0, msg: 0 };

  /* ---------- helpers ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function spaced(ctx, text, cx, y, spacing) {
    var widths = [], total = 0, i;
    for (i = 0; i < text.length; i++) { widths[i] = ctx.measureText(text[i]).width; total += widths[i] + (i < text.length - 1 ? spacing : 0); }
    var x = cx - total / 2, prev = ctx.textAlign;
    ctx.textAlign = "left";
    for (i = 0; i < text.length; i++) { ctx.fillText(text[i], x, y); x += widths[i] + spacing; }
    ctx.textAlign = prev;
    return total;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function star(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath();
    ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * .12, -r * .12, r, 0); ctx.quadraticCurveTo(r * .12, r * .12, 0, r);
    ctx.quadraticCurveTo(-r * .12, r * .12, -r, 0); ctx.quadraticCurveTo(-r * .12, -r * .12, 0, -r); ctx.closePath(); ctx.fill(); ctx.restore();
  }

  var LOGO_PATHS = null;
  function drawLogo(ctx, cx, cy, width, color) {
    if (!LOGO_PATHS) LOGO_PATHS = [
      new Path2D("M0 24L22 10V58L0 44ZM6 28V40L16 46V22Z"),
      new Path2D("M100 24L78 10V58L100 44ZM94 28V40L84 46V22Z"),
      new Path2D("M28 4L36 0V50L50 59L64 50V0L72 4V58L50 72L28 58Z")
    ];
    var s = width / 100;
    ctx.save(); ctx.translate(cx - width / 2, cy - 36 * s); ctx.scale(s, s); ctx.fillStyle = color;
    ctx.fill(LOGO_PATHS[0], "evenodd"); ctx.fill(LOGO_PATHS[1], "evenodd"); ctx.fill(LOGO_PATHS[2]);
    ctx.restore();
  }

  /* ---------- the card ---------- */
  function drawCard(canvas, st) {
    var T = THEMES[st.theme], ctx = canvas.getContext("2d"), r = rng(st.seed * 977 + st.theme * 131), i, k;
    canvas.width = W; canvas.height = H;

    /* background */
    var g = ctx.createLinearGradient(0, 0, W * .35, H);
    g.addColorStop(0, T.bg[0]); g.addColorStop(.55, T.bg[1]); g.addColorStop(1, T.bg[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    [[.15, .18, 620], [.88, .42, 560], [.35, .78, 640]].forEach(function (b, idx) {
      var rg = ctx.createRadialGradient(W * b[0], H * b[1], 0, W * b[0], H * b[1], b[2]);
      rg.addColorStop(0, T.blobs[idx]); rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    });

    /* fine dot grid */
    ctx.fillStyle = "rgba(255,255,255,.05)";
    for (var gx = 30; gx < W; gx += 54) for (var gy = 30; gy < H; gy += 54) { ctx.beginPath(); ctx.arc(gx, gy, 1.6, 0, 7); ctx.fill(); }

    /* midnight clock ring (layout 2) */
    if (st.layout === 1) {
      var ccx = W / 2, ccy = 640, cr = 395;
      ctx.save(); ctx.strokeStyle = T.accent; ctx.lineCap = "round";
      ctx.globalAlpha = .55; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ccx, ccy, cr, 0, 7); ctx.stroke();
      ctx.globalAlpha = .25; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ccx, ccy, cr - 62, 0, 7); ctx.stroke();
      for (i = 0; i < 60; i++) {
        var ta = i / 60 * Math.PI * 2 - Math.PI / 2, big = i % 5 === 0, r1 = cr - (big ? 40 : 22), r2 = cr - 8;
        ctx.globalAlpha = big ? .9 : .4; ctx.lineWidth = big ? 5 : 2;
        ctx.beginPath(); ctx.moveTo(ccx + Math.cos(ta) * r1, ccy + Math.sin(ta) * r1); ctx.lineTo(ccx + Math.cos(ta) * r2, ccy + Math.sin(ta) * r2); ctx.stroke();
      }
      ctx.globalAlpha = .9; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ccx, ccy); ctx.lineTo(ccx, ccy - 108); ctx.stroke();
      ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(ccx - 4, ccy); ctx.lineTo(ccx - 4, ccy - 70); ctx.stroke();
      ctx.fillStyle = T.accent; ctx.beginPath(); ctx.arc(ccx, ccy, 14, 0, 7); ctx.fill();
      ctx.restore();
    }

    /* fireworks */
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    var bursts = st.layout === 1 ? [[105, 330, 150], [975, 360, 160], [95, 880, 100], [985, 870, 105]] : [[170, 330, 215], [905, 340, 235], [540, 350, 105], [95, 790, 135], [975, 770, 140], [150, 905, 75]];
    bursts.forEach(function (b, bi) {
      var col = T.fw[(bi + st.seed) % T.fw.length], col2 = T.fw[(bi + st.seed + 2) % T.fw.length];
      var cx = b[0] + (r() - .5) * 60, cy = b[1] + (r() - .5) * 50, R = b[2] * (.85 + r() * .3), n = 46 + Math.floor(r() * 26);
      var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * .9);
      glow.addColorStop(0, col + "55"); glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * .9, 0, 7); ctx.fill();
      for (i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2 + r() * .08, len = R * (.55 + r() * .45), s0 = len * (.35 + r() * .25);
        var x0 = cx + Math.cos(a) * s0, y0 = cy + Math.sin(a) * s0, x1 = cx + Math.cos(a) * len, y1 = cy + Math.sin(a) * len;
        var lg = ctx.createLinearGradient(x0, y0, x1, y1);
        lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(1, (i % 4 === 0 ? col2 : col));
        ctx.strokeStyle = lg; ctx.lineWidth = 2 + r() * 2.4;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.fillStyle = (i % 4 === 0 ? col2 : col); ctx.beginPath(); ctx.arc(x1, y1, 2.6 + r() * 2.2, 0, 7); ctx.fill();
        if (r() < .35) { /* droplet trail */
          var dd = len + 26 + r() * 30; ctx.globalAlpha = .6; ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * dd, cy + Math.sin(a) * dd + 10, 2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
        }
      }
    });
    /* bokeh */
    for (i = 0; i < 26; i++) {
      var bx = r() * W, by = r() * H, br = 10 + r() * 38;
      var bg2 = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg2.addColorStop(0, "rgba(255,255,255,.14)"); bg2.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill();
    }
    ctx.restore();

    /* sparkles */
    ctx.fillStyle = "#fff";
    for (i = 0; i < 38; i++) { ctx.globalAlpha = .3 + r() * .7; star(ctx, r() * W, r() * H * .9, 3 + r() * 7, r() * 1.5); }
    ctx.globalAlpha = 1;

    /* confetti */
    for (i = 0; i < 40; i++) {
      ctx.save(); ctx.translate(r() * W, r() * H); ctx.rotate(r() * 6.28);
      ctx.fillStyle = T.fw[Math.floor(r() * T.fw.length)]; ctx.globalAlpha = .55 + r() * .4;
      ctx.fillRect(-5, -9, 10 + r() * 4, 16 + r() * 6); ctx.restore();
    }
    ctx.globalAlpha = 1;

    /* vignette */
    var vg = ctx.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .5, H * .85);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(3,3,20,.55)");
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    /* soft dark scrims so the text always stays readable */
    [[W / 2, 150, 430, 130], [W / 2, 500, 560, 90]].forEach(function (z) {
      ctx.save(); ctx.translate(z[0], z[1]); ctx.scale(1, z[3] / z[2]);
      var sg = ctx.createRadialGradient(0, 0, 0, 0, 0, z[2]);
      sg.addColorStop(0, "rgba(4,5,28,.72)"); sg.addColorStop(1, "rgba(4,5,28,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, z[2], 0, 7); ctx.fill(); ctx.restore();
    });

    /* header: logo + brand */
    drawLogo(ctx, W / 2, 112, 92, "#f3f1ff");
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#ffffff"; ctx.font = "700 30px " + FONT; spaced(ctx, "DUD SOLUTIONS", W / 2, 200, 11);

    /* HAPPY NEW YEAR */
    ctx.shadowColor = "rgba(160,200,255,.65)"; ctx.shadowBlur = 30;
    ctx.fillStyle = "#ffffff"; ctx.font = "700 62px " + FONT; spaced(ctx, "HAPPY NEW YEAR", W / 2, 520, 16);
    ctx.shadowBlur = 0;

    /* big year */
    var yr = String(YEAR), yg = ctx.createLinearGradient(0, 560, 0, 900);
    yg.addColorStop(0, T.gold[0]); yg.addColorStop(.5, T.gold[1]); yg.addColorStop(1, T.gold[2]);
    ctx.font = "800 410px " + FONT;
    var fs = 410; while (ctx.measureText(yr).width > W - 120 && fs > 200) { fs -= 10; ctx.font = "800 " + fs + "px " + FONT; }
    ctx.shadowColor = T.gold[2] + "aa"; ctx.shadowBlur = 60; ctx.fillStyle = yg; ctx.fillText(yr, W / 2, 560 + fs * .8);
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.strokeText(yr, W / 2, 560 + fs * .8);

    /* ribbon banner with name */
    var ry = 1012, rh = 112, rx1 = 112, rx2 = W - 112;
    ctx.fillStyle = T.accent; ctx.font = "700 22px " + FONT; spaced(ctx, "WITH BEST WISHES FROM", W / 2, ry - 26, 8);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    [[1, 62], [-1, W - 62]].forEach(function (t) {           /* swallow tails */
      var dir = t[0], x0 = t[1], x1 = dir === 1 ? rx1 + 50 : rx2 - 50;
      ctx.beginPath(); ctx.moveTo(x0, ry + 26); ctx.lineTo(x1, ry + 26); ctx.lineTo(x1, ry + rh + 26); ctx.lineTo(x0, ry + rh + 26);
      ctx.lineTo(x0 + dir * 38, ry + rh / 2 + 26); ctx.closePath();
      var tg = ctx.createLinearGradient(0, ry, 0, ry + rh + 26); tg.addColorStop(0, T.gold[2]); tg.addColorStop(1, "rgba(0,0,0,.55)");
      ctx.fillStyle = T.gold[2]; ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fill();
    });
    ctx.restore();
    [[rx1, 1], [rx2, -1]].forEach(function (f) {              /* folds */
      ctx.beginPath(); ctx.moveTo(f[0], ry + rh); ctx.lineTo(f[0] + f[1] * 50, ry + rh); ctx.lineTo(f[0] + f[1] * 50, ry + rh + 26); ctx.closePath();
      ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fill();
    });
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    var rg2 = ctx.createLinearGradient(0, ry, 0, ry + rh); rg2.addColorStop(0, T.gold[0]); rg2.addColorStop(.5, T.gold[1]); rg2.addColorStop(1, T.gold[2]);
    ctx.fillStyle = rg2; ctx.fillRect(rx1, ry, rx2 - rx1, rh); ctx.restore();
    var gl = ctx.createLinearGradient(rx1, 0, rx2, 0);        /* glossy sweep */
    gl.addColorStop(0, "rgba(255,255,255,0)"); gl.addColorStop(.35, "rgba(255,255,255,.35)"); gl.addColorStop(.5, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gl; ctx.fillRect(rx1, ry, rx2 - rx1, rh);
    ctx.strokeStyle = "rgba(60,30,0,.35)"; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.strokeRect(rx1 + 12, ry + 12, rx2 - rx1 - 24, rh - 24); ctx.setLineDash([]);

    var nm = st.name.trim(), has = !!nm; if (!has) nm = "Your name";
    var nfs = 80; ctx.font = "700 " + nfs + "px " + FONT;
    while (ctx.measureText(nm).width > rx2 - rx1 - 90 && nfs > 34) { nfs -= 3; ctx.font = "700 " + nfs + "px " + FONT; }
    ctx.fillStyle = has ? "#1c1238" : "rgba(28,18,56,.4)";
    ctx.textBaseline = "middle"; ctx.fillText(nm, W / 2, ry + rh / 2 + 3); ctx.textBaseline = "alphabetic";

    /* wish message */
    ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.font = "500 29px " + FONT;
    var words = MESSAGES[st.msg].split(" "), line = "", lines = [];
    words.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > W - 260 && line) { lines.push(line); line = w; } else line = test;
    });
    lines.push(line);
    lines.forEach(function (ln, li) { ctx.fillText(ln, W / 2, 1196 + li * 40); });

    /* footer */
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "500 22px " + FONT; ctx.fillText("Crafted with care by DUD Solutions", W / 2, 1284);
    ctx.fillStyle = T.accent; ctx.font = "700 21px " + FONT; spaced(ctx, SITE.toUpperCase(), W / 2, 1318, 5);

    /* gold double frame + corner ornaments */
    ctx.save(); ctx.strokeStyle = T.accent;
    ctx.globalAlpha = .75; ctx.lineWidth = 2.5; ctx.strokeRect(26, 26, W - 52, H - 52);
    ctx.globalAlpha = .35; ctx.lineWidth = 1.2; ctx.strokeRect(38, 38, W - 76, H - 76);
    ctx.globalAlpha = 1; ctx.fillStyle = T.accent;
    [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26], [W / 2, 26]].forEach(function (c) {
      ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18);
      ctx.fillStyle = T.bg[0]; ctx.fillRect(-4, -4, 8, 8); ctx.restore(); ctx.fillStyle = T.accent;
    });
    ctx.restore();
  }

  /* ---------- UI ---------- */
  var css =
    ".wc-fab{position:fixed;right:16px;bottom:76px;z-index:9997;display:inline-flex;align-items:center;gap:9px;height:46px;padding:0 18px;border:0;border-radius:999px;cursor:pointer;" +
      "font:inherit;font-size:13px;font-weight:700;letter-spacing:.05em;color:#1a1238;background:linear-gradient(100deg,#fff1bd,#ffc85a 55%,#ff9f43);" +
      "box-shadow:0 10px 26px rgba(255,170,70,.45);animation:wc-pop 2.8s ease-in-out infinite}" +
    ".wc-fab svg{width:18px;height:18px}" +
    "@keyframes wc-pop{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}" +
    ".wc-modal{position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s;" +
      "background:rgba(4,5,26,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}" +
    ".wc-modal.is-open{opacity:1;visibility:visible}" +
    ".wc-box{position:relative;display:grid;grid-template-columns:minmax(0,420px) minmax(0,380px);gap:34px;align-items:center;max-height:100%;overflow:auto;padding:30px;border-radius:28px;color:#fff;" +
      "background:linear-gradient(160deg,#14143f,#0d1030);border:1px solid rgba(160,200,255,.3);box-shadow:0 30px 80px rgba(0,0,0,.55);" +
      "transform:translateY(18px) scale(.97);transition:transform .45s cubic-bezier(.2,.9,.2,1)}" +
    ".wc-modal.is-open .wc-box{transform:none}" +
    ".wc-prev{width:100%;border-radius:18px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.5);line-height:0}" +
    ".wc-prev canvas{width:100%;height:auto;display:block}" +
    ".wc-ctl h3{margin:0 0 6px;font-size:26px;font-weight:700;letter-spacing:.01em}" +
    ".wc-ctl p{margin:0 0 22px;color:rgba(255,255,255,.7);font-size:15px;line-height:1.5}" +
    ".wc-ctl label{display:block;margin:0 0 8px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#e6c27a;font-weight:700}" +
    ".wc-ctl input{width:100%;box-sizing:border-box;padding:14px 16px;border-radius:14px;font:inherit;font-size:17px;color:#fff;background:rgba(255,255,255,.08);" +
      "border:1px solid rgba(255,255,255,.28);outline:0}" +
    ".wc-ctl input:focus{border-color:#ffd36b;box-shadow:0 0 0 3px rgba(255,211,107,.2)}" +
    ".wc-row{display:flex;gap:10px;align-items:center;margin:0 0 22px;flex-wrap:wrap}" +
    ".wc-sw{width:44px;height:44px;border-radius:50%;cursor:pointer;border:2px solid rgba(255,255,255,.35);padding:0}" +
    ".wc-sw[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.25)}" +
    ".wc-shuf{margin-left:auto;padding:10px 14px;border-radius:999px;cursor:pointer;font:inherit;font-size:12px;font-weight:600;letter-spacing:.06em;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3)}" +
    ".wc-chip{padding:10px 16px;border-radius:12px;cursor:pointer;font:inherit;font-size:13px;font-weight:600;color:rgba(255,255,255,.85);background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.25);text-align:left;line-height:1.4}" +
    ".wc-chip[aria-pressed=true]{color:#1a1238;background:linear-gradient(100deg,#fff1bd,#ffc85a);border-color:transparent}" +
    ".wc-msg{font-weight:500}" +
    ".wc-acts{display:grid;gap:10px;margin-top:6px}" +
    ".wc-btn{display:flex;align-items:center;justify-content:center;gap:10px;padding:15px 20px;border-radius:14px;cursor:pointer;font:inherit;font-size:15px;font-weight:700;letter-spacing:.04em;border:0;transition:transform .2s,opacity .2s}" +
    ".wc-btn:hover:not(:disabled){transform:translateY(-2px)}" +
    ".wc-btn:disabled{opacity:.4;cursor:not-allowed}" +
    ".wc-dl{color:#1a1238;background:linear-gradient(100deg,#fff1bd,#ffc85a 55%,#ff9f43)}" +
    ".wc-wa{color:#fff;background:#1fa855}" +
    ".wc-note{margin-top:14px;font-size:12px;color:rgba(255,255,255,.5);text-align:center}" +
    ".wc-x{position:absolute;top:12px;right:12px;z-index:2;width:38px;height:38px;border-radius:50%;cursor:pointer;color:#fff;font-size:20px;line-height:1;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3)}" +
    "@media (max-width:820px){.wc-box{grid-template-columns:1fr;gap:20px;padding:56px 18px 22px;max-width:440px;width:100%}.wc-prev{max-width:300px;margin:0 auto}.wc-ctl h3{font-size:22px}.wc-ctl p{margin-bottom:16px}.wc-fab{bottom:70px}}" +
    "@media (prefers-reduced-motion:reduce){.wc-fab{animation:none}.wc-box{transition:none}}";
  var style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

  var sparkleSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 5.4L19 9l-5.2 1.6L12 16l-1.8-5.4L5 9l5.2-1.6zM19 14l.9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9zM5 15l.7 2 2 .7-2 .7L5 20.5l-.7-2.1-2-.7 2-.7z"/></svg>';

  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "wc-fab"; fab.innerHTML = sparkleSvg + "Create your wish card";
  document.body.appendChild(fab);

  var modal = document.createElement("div");
  modal.className = "wc-modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "New Year greeting card");
  modal.innerHTML =
    '<div class="wc-box"><button class="wc-x" type="button" aria-label="Close">&times;</button>' +
    '<div class="wc-prev"><canvas></canvas></div>' +
    '<div class="wc-ctl"><h3>Your New Year card</h3><p>Type your name, pick a style, then save the card or send it to your friends and family.</p>' +
    '<label for="wc-name">Your name</label><input id="wc-name" type="text" maxlength="28" placeholder="e.g. Kasun &amp; Family" autocomplete="off" style="margin-bottom:20px">' +
    '<label>Style</label><div class="wc-row" id="wc-themes"></div>' +
    '<label>Layout</label><div class="wc-row" id="wc-layouts"></div>' +
    '<label>Wish message</label><div class="wc-row" id="wc-msgs" style="flex-direction:column;align-items:stretch"></div>' +
    '<div class="wc-acts"><button class="wc-btn wc-dl" type="button" disabled>Download card</button>' +
    '<button class="wc-btn wc-wa" type="button" disabled>Share on WhatsApp</button></div>' +
    '<div class="wc-note">Free from DUD Solutions. Happy New Year ' + YEAR + '!</div></div></div>';
  document.body.appendChild(modal);

  var canvas = modal.querySelector("canvas"), input = modal.querySelector("#wc-name"), themesEl = modal.querySelector("#wc-themes");
  var dlBtn = modal.querySelector(".wc-dl"), waBtn = modal.querySelector(".wc-wa");

  THEMES.forEach(function (t, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "wc-sw"; b.title = t.label; b.setAttribute("aria-label", t.label);
    b.style.background = t.swatch; b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.addEventListener("click", function () {
      state.theme = i;
      themesEl.querySelectorAll(".wc-sw").forEach(function (x, j) { x.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      redraw();
    });
    themesEl.appendChild(b);
  });
  var shuf = document.createElement("button");
  shuf.type = "button"; shuf.className = "wc-shuf"; shuf.textContent = "Shuffle fireworks";
  shuf.addEventListener("click", function () { state.seed = (state.seed * 7 + 3) % 9973; redraw(); });
  themesEl.appendChild(shuf);

  var layoutsEl = modal.querySelector("#wc-layouts"), msgsEl = modal.querySelector("#wc-msgs");
  LAYOUTS.forEach(function (name, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "wc-chip"; b.textContent = name; b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.addEventListener("click", function () {
      state.layout = i;
      layoutsEl.querySelectorAll(".wc-chip").forEach(function (x, j) { x.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      redraw();
    });
    layoutsEl.appendChild(b);
  });
  MESSAGES.forEach(function (text, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "wc-chip wc-msg"; b.textContent = text; b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.addEventListener("click", function () {
      state.msg = i;
      msgsEl.querySelectorAll(".wc-chip").forEach(function (x, j) { x.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      redraw();
    });
    msgsEl.appendChild(b);
  });

  var raf = 0;
  function redraw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { drawCard(canvas, state); }); }

  input.addEventListener("input", function () {
    state.name = input.value;
    var ok = !!input.value.trim(); dlBtn.disabled = !ok; waBtn.disabled = !ok; redraw();
  });

  function fileName() { return "happy-new-year-" + YEAR + "-" + (state.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "card") + ".png"; }
  function getBlob(cb) { canvas.toBlob(cb, "image/png"); }

  dlBtn.addEventListener("click", function () {
    getBlob(function (blob) {
      var url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = fileName(); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    });
  });

  waBtn.addEventListener("click", function () {
    var text = "Happy New Year " + YEAR + "! \uD83C\uDF86 Wishing you a bright and successful year ahead. Make your own greeting card here: " + location.origin + location.pathname;
    getBlob(function (blob) {
      var file = null;
      try { file = new File([blob], fileName(), { type: "image/png" }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], text: text }).catch(function () {});
      } else {
        dlBtn.click(); /* desktop: save the image, then open WhatsApp with the message to attach it */
        setTimeout(function () { window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener"); }, 400);
      }
    });
  });

  function open() {
    modal.classList.add("is-open"); document.body.style.overflow = "hidden";
    drawCard(canvas, state);
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 350);
  }
  function close() { modal.classList.remove("is-open"); document.body.style.overflow = ""; }

  fab.addEventListener("click", open);
  modal.querySelector(".wc-x").addEventListener("click", close);
  modal.addEventListener("pointerdown", function (e) { if (e.target === modal) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("is-open")) close(); });
  window.addEventListener("dud:wishcard", open);

  /* button inside the New Year celebration overlay (if newyear.js is on the page) */
  var nyBtn = document.querySelector(".ny-overlay .ny-btn");
  if (nyBtn) {
    var cta = document.createElement("button");
    cta.type = "button"; cta.className = "ny-btn"; cta.style.cssText = "margin:12px auto 0;display:flex;width:max-content;background:rgba(255,255,255,.12);color:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.4) inset";
    cta.textContent = "Create your wish card";
    cta.addEventListener("click", function () { var x = document.querySelector(".ny-overlay .ny-x"); if (x) x.click(); setTimeout(open, 450); });
    nyBtn.parentNode.insertBefore(cta, nyBtn.nextSibling);
  }

  /* fonts: make sure the page font is ready before first draw */
  if (document.fonts && document.fonts.load) {
    Promise.all(["700 40px 'DM Sans'", "500 20px 'DM Sans'", "800 100px 'DM Sans'"].map(function (f) { return document.fonts.load(f); })).then(function () {
      if (modal.classList.contains("is-open")) redraw();
    }).catch(function () {});
  }
})();
