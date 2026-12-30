/* DUD Solutions - New Year celebration (auto every year: Dec 30 -> Jan 5).
   Opens automatically (once per day per visitor) with fireworks, confetti and "Happy New Year <year>".
   Preview any time: ?newyear=1     Fake a date: ?newyear=2026-12-31 */
(function () {
  "use strict";

  var START = { month: 11, day: 30 };  /* Dec 30 */
  var END = { month: 0, day: 5 };      /* Jan 5  */
  var LOGO = "assest/logo.svg";

  var params = new URLSearchParams(location.search);
  var preview = params.get("newyear");
  var fake = 0;
  if (preview && /^\d{4}-\d{2}-\d{2}$/.test(preview)) {
    var pp = preview.split("-");
    fake = new Date(+pp[0], +pp[1] - 1, +pp[2], 9, 0, 0).getTime() - Date.now();
  }
  var today = new Date(Date.now() + fake);
  var m = today.getMonth(), d = today.getDate(), y = today.getFullYear();

  var active = (m === START.month && d >= START.day) || (m === END.month && d <= END.day);
  if (!active && !preview) return;
  var YEAR = (m === 11) ? y + 1 : (m === 0 ? y : y + 1);

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seenKey = "dud-ny-" + YEAR + "-" + y + "-" + (m + 1) + "-" + d;
  function seen() { try { return localStorage.getItem(seenKey) === "1"; } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(seenKey, "1"); } catch (e) {} }

  var css =
    ".ny-overlay{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;overflow:hidden;" +
      "color:#fff;text-align:center;opacity:0;visibility:hidden;transition:opacity .6s ease,visibility .6s;" +
      "background:radial-gradient(120% 90% at 50% 110%,#3a1d6e 0%,#161448 45%,#070824 100%)}" +
    ".ny-overlay.is-open{opacity:1;visibility:visible}" +
    ".ny-stars{position:absolute;inset:0;pointer-events:none;opacity:.9;" +
      "background-image:radial-gradient(circle at 12% 18%,#fff 0 1px,transparent 2px),radial-gradient(circle at 78% 12%,#fff 0 1.2px,transparent 2px)," +
      "radial-gradient(circle at 42% 34%,#cfe6ff 0 1px,transparent 2px),radial-gradient(circle at 91% 46%,#fff 0 1px,transparent 2px)," +
      "radial-gradient(circle at 24% 62%,#fff 0 1.2px,transparent 2px),radial-gradient(circle at 63% 72%,#cfe6ff 0 1px,transparent 2px);" +
      "background-size:260px 260px,340px 340px,210px 210px,300px 300px,380px 380px,240px 240px;animation:ny-twinkle 4s ease-in-out infinite alternate}" +
    "@keyframes ny-twinkle{from{opacity:.45}to{opacity:1}}" +
    ".ny-overlay canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}" +
    ".ny-skyline{position:absolute;left:0;right:0;bottom:0;height:90px;pointer-events:none;opacity:.55;" +
      "background:linear-gradient(0deg,#05061a,transparent)}" +

    ".ny-content{position:relative;z-index:3;padding:24px;max-width:1000px;width:100%}" +
    ".ny-logo{display:flex;flex-direction:column;align-items:center;gap:10px;opacity:0;animation:ny-fade .9s .2s ease forwards}" +
    ".ny-logo img{width:62px;height:auto;display:block;filter:drop-shadow(0 0 14px rgba(160,210,255,.6))}" +
    ".ny-logo span{font-size:13px;letter-spacing:.34em;text-transform:uppercase;color:#9cc9ff;padding-left:.34em}" +
    ".ny-hny{margin:30px 0 0;font-size:clamp(30px,6.4vw,74px);font-weight:700;letter-spacing:.14em;text-transform:uppercase;line-height:1.05;" +
      "display:flex;flex-wrap:wrap;justify-content:center;gap:0 .45em}" +
    ".ny-word{display:inline-flex}" +
    ".ny-hny .ch{display:inline-block;opacity:0;transform:translateY(46px) scale(.8);filter:blur(10px);" +
      "animation:ny-letter .8s cubic-bezier(.2,.9,.2,1) forwards;text-shadow:0 0 22px rgba(170,215,255,.55)}" +
    "@keyframes ny-letter{to{opacity:1;transform:none;filter:blur(0)}}" +
    ".ny-year{margin:4px 0 0;display:flex;justify-content:center;gap:.02em;font-size:clamp(96px,23vw,260px);font-weight:800;line-height:1;letter-spacing:.02em;perspective:700px}" +
    ".ny-year .dg{display:inline-block;opacity:0;transform:rotateX(-90deg) translateY(40px);transform-origin:50% 100%;" +
      "background:linear-gradient(100deg,#fff4c9 0%,#ffd36b 30%,#ff9f43 55%,#ffe9a8 75%,#fff 100%);background-size:220% 100%;" +
      "-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 26px rgba(255,190,90,.55));" +
      "animation:ny-digit .9s cubic-bezier(.2,.9,.25,1.2) forwards,ny-shine 4.5s 1.6s linear infinite}" +
    "@keyframes ny-digit{to{opacity:1;transform:none}}" +
    "@keyframes ny-shine{to{background-position:-220% 0}}" +
    ".ny-sub{margin:14px auto 0;max-width:620px;font-size:clamp(15px,2vw,19px);line-height:1.6;color:rgba(255,255,255,.78);opacity:0;animation:ny-fade 1s 2.1s ease forwards}" +
    "@keyframes ny-fade{to{opacity:1}}" +
    ".ny-btn{margin-top:30px;display:inline-flex;align-items:center;gap:10px;padding:14px 34px;border-radius:999px;cursor:pointer;" +
      "font:inherit;font-size:15px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#1a1238;border:0;" +
      "background:linear-gradient(100deg,#fff1bd,#ffc85a 55%,#ff9f43);box-shadow:0 10px 30px rgba(255,170,70,.35),0 0 0 1px rgba(255,255,255,.4) inset;" +
      "opacity:0;animation:ny-fade .9s 2.6s ease forwards;transition:transform .2s,box-shadow .2s}" +
    ".ny-btn:hover{transform:translateY(-2px);box-shadow:0 14px 36px rgba(255,170,70,.5),0 0 0 1px rgba(255,255,255,.5) inset}" +
    ".ny-hint{margin-top:14px;font-size:12px;letter-spacing:.12em;color:rgba(255,255,255,.45);opacity:0;animation:ny-fade 1s 3.2s ease forwards}" +
    ".ny-x{position:absolute;top:18px;right:20px;z-index:4;width:42px;height:42px;border-radius:50%;cursor:pointer;color:#fff;font-size:22px;line-height:1;" +
      "background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}" +
    ".ny-x:hover{background:rgba(255,255,255,.2)}" +
    ".ny-bar{position:absolute;left:0;bottom:0;height:3px;width:100%;z-index:4;transform-origin:0 50%;" +
      "background:linear-gradient(90deg,#9cc9ff,#ffd36b);transform:scaleX(1)}" +
    ".ny-pill{position:fixed;left:68px;bottom:16px;z-index:9998;display:none;align-items:center;gap:8px;padding:0 16px;height:44px;border-radius:999px;cursor:pointer;" +
      "font:inherit;font-size:13px;font-weight:600;letter-spacing:.06em;color:#1a1238;border:0;" +
      "background:linear-gradient(100deg,#fff1bd,#ffc85a 55%,#ff9f43);box-shadow:0 8px 22px rgba(255,170,70,.4)}" +
    ".ny-pill.show{display:inline-flex}" +
    "body.ny-lock{overflow:hidden}" +
    "@media (max-width:560px){.ny-hny{letter-spacing:.08em;margin-top:22px}.ny-btn{padding:13px 28px}.ny-pill{left:68px}}" +
    "@media (prefers-reduced-motion:reduce){.ny-stars{animation:none}.ny-hny .ch,.ny-year .dg,.ny-logo,.ny-sub,.ny-btn,.ny-hint{animation:none!important;opacity:1!important;transform:none!important;filter:none!important}" +
      ".ny-year .dg{color:#ffd36b;background:none}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function letters(text, startDelay) {
    var out = "", i = 0;
    text.split(" ").forEach(function (w) {
      out += '<span class="ny-word">';
      w.split("").forEach(function (c) {
        out += '<span class="ch" style="animation-delay:' + (startDelay + i * 0.05).toFixed(2) + 's">' + c + "</span>";
        i++;
      });
      out += "</span>";
    });
    return out;
  }
  function digits(text, startDelay) {
    return text.split("").map(function (c, i) {
      return '<span class="dg" style="animation-delay:' + (startDelay + i * 0.16).toFixed(2) + "s," + (1.6 + i * .2).toFixed(2) + 's">' + c + "</span>";
    }).join("");
  }

  var overlay = document.createElement("div");
  overlay.className = "ny-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Happy New Year " + YEAR);
  overlay.innerHTML =
    '<div class="ny-stars"></div><canvas class="ny-fw"></canvas><canvas class="ny-cf"></canvas><div class="ny-skyline"></div>' +
    '<button class="ny-x" type="button" aria-label="Close">&times;</button>' +
    '<div class="ny-content">' +
      '<div class="ny-logo"><img src="' + LOGO + '" alt="DUD Solutions"><span>DUD Solutions wishes you</span></div>' +
      '<h2 class="ny-hny" aria-hidden="true">' + letters("Happy New Year", 0.5) + "</h2>" +
      '<div class="ny-year" aria-hidden="true">' + digits(String(YEAR), 1.3) + "</div>" +
      '<p class="ny-sub">May the new year bring you success, great ideas and everything you are building towards. Thank you for being part of the DUD Solutions journey.</p>' +
      '<button class="ny-btn" type="button">Enter the site</button>' +
      '<div class="ny-hint">Tap anywhere for fireworks</div>' +
    "</div>" +
    '<div class="ny-bar"></div>';
  document.body.appendChild(overlay);

  var pill = document.createElement("button");
  pill.type = "button";
  pill.className = "ny-pill";
  pill.setAttribute("aria-label", "Replay New Year greeting");
  pill.textContent = "Happy New Year " + YEAR;
  document.body.appendChild(pill);

  /* ---------- fireworks + confetti ---------- */
  var fwC = overlay.querySelector(".ny-fw"), cfC = overlay.querySelector(".ny-cf");
  var fx = fwC.getContext("2d"), cx = cfC.getContext("2d");
  var W = 0, H = 0, dpr = 1, rockets = [], sparks = [], confetti = [], raf = 0, nextLaunch = 0, running = false, autoTimer = 0, barRaf = 0;
  var COLORS = ["#ffd36b", "#ff9f43", "#9cc9ff", "#ff6fae", "#7dffc5", "#ffffff", "#b69cff"];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = overlay.clientWidth; H = overlay.clientHeight;
    [fwC, cfC].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; });
    fx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function launch(tx, ty) {
    rockets.push({ x: tx != null ? tx : rnd(W * .12, W * .88), y: H + 10, tx: tx, ty: ty != null ? ty : rnd(H * .12, H * .48), vy: -rnd(9, 13), c: pick(COLORS), vx: 0 });
    var r = rockets[rockets.length - 1];
    if (tx != null) r.x = tx + rnd(-30, 30);
  }

  function explode(x, y, color) {
    var type = Math.random(), n = 90 + Math.floor(Math.random() * 40), i, a, s;
    var c2 = pick(COLORS);
    for (i = 0; i < n; i++) {
      a = Math.random() * Math.PI * 2;
      if (type < .35) s = rnd(1.5, 6.2);                       /* burst */
      else if (type < .7) s = 5 + rnd(-.25, .25);              /* ring */
      else s = rnd(1, 4.2);                                    /* willow */
      sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: type >= .7 ? rnd(.006, .011) : rnd(.011, .02),
        g: type >= .7 ? .05 : .045, c: (i % 3 === 0) ? c2 : color, size: rnd(1.4, 2.6) });
    }
  }

  function loop(t) {
    if (!running) return;
    fx.globalCompositeOperation = "destination-out";
    fx.fillStyle = "rgba(0,0,0,.22)";
    fx.fillRect(0, 0, W, H);
    fx.globalCompositeOperation = "lighter";

    if (t > nextLaunch) { launch(); nextLaunch = t + rnd(450, 1000); }

    rockets = rockets.filter(function (r) {
      r.y += r.vy; r.vy += .12;
      fx.beginPath(); fx.fillStyle = r.c; fx.arc(r.x, r.y, 2.2, 0, 7); fx.fill();
      fx.beginPath(); fx.fillStyle = "rgba(255,230,180,.35)"; fx.arc(r.x, r.y + 7, 1.6, 0, 7); fx.fill();
      if (r.vy >= -1.2 || r.y <= r.ty) { explode(r.x, r.y, r.c); return false; }
      return true;
    });

    sparks = sparks.filter(function (s) {
      s.x += s.vx; s.y += s.vy; s.vx *= .985; s.vy = s.vy * .985 + s.g; s.life -= s.decay;
      if (s.life <= 0) return false;
      fx.globalAlpha = Math.max(0, s.life);
      fx.beginPath(); fx.fillStyle = s.c; fx.arc(s.x, s.y, s.size * (.6 + s.life * .4), 0, 7); fx.fill();
      return true;
    });
    fx.globalAlpha = 1;

    cx.clearRect(0, 0, W, H);
    confetti.forEach(function (p) {
      p.y += p.vy; p.x += Math.sin((p.y + p.ph) / 38) * .8 + p.vx; p.rot += p.vr;
      if (p.y > H + 20) { p.y = -20; p.x = rnd(0, W); }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, Math.abs(Math.cos(p.rot * 1.3)) * .9 + .1);
      cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
    });
    raf = requestAnimationFrame(loop);
  }

  function startFx() {
    if (reduceMotion || running) return;
    resize();
    confetti = [];
    var count = W < 600 ? 55 : 110;
    for (var i = 0; i < count; i++) confetti.push({ x: rnd(0, W), y: rnd(-H, 0), w: rnd(6, 11), h: rnd(10, 18), vy: rnd(.9, 2.2), vx: rnd(-.25, .25),
      rot: rnd(0, 6), vr: rnd(-.06, .06), ph: rnd(0, 100), c: pick(["#ffd36b", "#ff9f43", "#ffffff", "#cfe6ff", "#ff6fae", "#9cc9ff"]) });
    running = true; nextLaunch = 0;
    setTimeout(function () { launch(W * .3, H * .3); launch(W * .7, H * .25); }, 400);
    raf = requestAnimationFrame(loop);
  }
  function stopFx() { running = false; cancelAnimationFrame(raf); rockets = []; sparks = []; }

  /* ---------- open / close ---------- */
  var AUTO_MS = 16000;
  function open() {
    if (overlay.classList.contains("is-open")) return;
    pill.classList.remove("show");
    overlay.classList.add("is-open");
    document.body.classList.add("ny-lock");
    startFx();
    /* auto-dismiss progress bar */
    var bar = overlay.querySelector(".ny-bar"), t0 = performance.now();
    clearTimeout(autoTimer);
    if (!reduceMotion) {
      (function tick(now) {
        var k = 1 - (now - t0) / AUTO_MS;
        bar.style.transform = "scaleX(" + Math.max(0, k) + ")";
        if (k > 0 && overlay.classList.contains("is-open")) barRaf = requestAnimationFrame(tick);
      })(t0);
      autoTimer = setTimeout(close, AUTO_MS);
    } else bar.style.display = "none";
  }
  function close() {
    clearTimeout(autoTimer); cancelAnimationFrame(barRaf);
    markSeen();
    overlay.classList.remove("is-open");
    document.body.classList.remove("ny-lock");
    pill.classList.add("show");
    setTimeout(stopFx, 700);
  }

  overlay.querySelector(".ny-x").addEventListener("click", close);
  overlay.querySelector(".ny-btn").addEventListener("click", close);
  pill.addEventListener("click", open);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && overlay.classList.contains("is-open")) close(); });
  overlay.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".ny-btn,.ny-x") || reduceMotion || !running) return;
    var r = overlay.getBoundingClientRect();
    launch(e.clientX - r.left, e.clientY - r.top);
    launch(e.clientX - r.left + rnd(-90, 90), e.clientY - r.top + rnd(-60, 60));
  });
  window.addEventListener("resize", function () { if (running) resize(); });

  if (seen()) pill.classList.add("show");
  else setTimeout(open, 500);
})();
