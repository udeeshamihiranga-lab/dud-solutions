/*
 * DUD Solutions: automatic birthday card
 *
 * On a team member's birthday (every year) a birthday card opens by itself with
 * confetti, rising balloons and an animated cake. It shows once per day, and a
 * small "birthday" button stays on screen that day so anyone can open it again.
 *
 * To add or change a birthday, edit the BIRTHDAYS list below. Months are 1-12.
 * To preview a card any day of the year, open any page with  ?birthday=desandu
 * To switch the feature off, remove its <script> line from the pages.
 */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     Birthdays: add one block per person
     --------------------------------------------------------------------- */

  var BIRTHDAYS = [
    {
      id: "desandu",
      name: "Desandu Ranmika",
      role: "Creative & AI Solutions",
      photo: "assest/team/member-03.jpg",
      month: 12,
      day: 8,
      message: "Wishing you a year full of bold ideas, big wins and endless creativity. " +
               "Everyone at DUD Solutions is proud to have you on the team!"
    }
  ];
  var COLORS = ["#a99bff", "#7566f7", "#4ee3a4", "#ff7ab8", "#ffd978", "#ffffff", "#e8334a"];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

     {
      id: "udeesha",
      name: "Udeesha Mihiranga",
      role: "Web Designer/System Developer",
      photo: "assest/team/member-01.jpg",
      month: 12,
      day: 09,
      message: "Happy birthday, Udeesha! Here's to clean code, standout interfaces, and bold ideas " +
         "that turn into real impact. Wishing you an unstoppable year ahead from all of us at DUD Solutions!"
    }
  ];
    var COLORS = ["#a99bff", "#7566f7", "#4ee3a4", "#ff7ab8", "#ffd978", "#ffffff", "#e8334a"];
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

     {
      id: "denuwan",
      name: "Denuwan Dulanjana",
      role: "Creative Designer",
      photo: "assest/team/member-03.jpg",
      month: 03,
      day: 29,
      message: "Wishing you a year full of bold ideas, big wins and endless creativity. " +
               "Everyone at DUD Solutions is proud to have you on the team!"
    }
  ];


  var COLORS = ["#a99bff", "#7566f7", "#4ee3a4", "#ff7ab8", "#ffd978", "#ffffff", "#e8334a"];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Who has a birthday today? (or who was asked for with ?birthday=id)
     --------------------------------------------------------------------- */

  function todayKey() {
    var now = new Date();
    return now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
  }

  function findPerson() {
    var asked = null;
    try { asked = new URLSearchParams(window.location.search).get("birthday"); } catch (error) {}

    if (asked) {
      for (var i = 0; i < BIRTHDAYS.length; i++) {
        if (BIRTHDAYS[i].id === asked.toLowerCase()) return { person: BIRTHDAYS[i], preview: true };
      }
    }

    var now = new Date();
    for (var j = 0; j < BIRTHDAYS.length; j++) {
      if (BIRTHDAYS[j].month === now.getMonth() + 1 && BIRTHDAYS[j].day === now.getDate()) {
        return { person: BIRTHDAYS[j], preview: false };
      }
    }
    return null;
  }

  var found = findPerson();
  if (!found) return;

  var person = found.person;
  var seenKey = "dud-bday-" + person.id + "-" + todayKey();

  function wasSeenToday() {
    try { return localStorage.getItem(seenKey) === "1"; } catch (error) { return false; }
  }
  function markSeen() {
    try { localStorage.setItem(seenKey, "1"); } catch (error) {}
  }

  /* ---------------------------------------------------------------------
     CSS
     --------------------------------------------------------------------- */

  var style = document.createElement("style");
  style.textContent =
    ".bd-overlay{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;padding:20px;" +
      "background:radial-gradient(700px 500px at 50% 30%,rgba(117,102,247,.35),rgba(8,6,24,.88));" +
      "backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .5s,visibility .5s;overflow:hidden}" +
    ".bd-overlay.is-open{opacity:1;visibility:visible}" +

    ".bd-card{position:relative;width:min(92vw,440px);max-height:94vh;overflow:auto;text-align:center;color:#f1effc;" +
      "padding:66px 28px 26px;border-radius:30px;font-family:'DM Sans',system-ui,sans-serif;" +
      "background:linear-gradient(160deg,#241f4a,#14112a 60%);" +
      "border:1px solid rgba(169,155,255,.4);box-shadow:0 30px 90px -20px rgba(117,102,247,.7),0 0 0 6px rgba(169,155,255,.08);" +
      "transform:translateY(40px) scale(.9) rotate(-2deg);opacity:0;" +
      "transition:transform .8s cubic-bezier(.2,1.3,.3,1) .15s,opacity .5s .15s}" +
    ".bd-overlay.is-open .bd-card{transform:none;opacity:1}" +

    ".bd-close{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.18);" +
      "background:rgba(255,255,255,.06);color:#fff;font-size:16px;cursor:pointer;line-height:1}" +
    ".bd-close:hover{background:rgba(255,255,255,.16)}" +
    ".bd-close:focus-visible,.bd-btn:focus-visible{outline:2px solid #a99bff;outline-offset:3px}" +

    /* photo with a spinning gradient ring and a party hat */
    ".bd-photo{position:relative;width:132px;height:132px;margin:6px auto 18px}" +
    ".bd-photo::before{content:'';position:absolute;inset:-6px;border-radius:50%;" +
      "background:conic-gradient(#a99bff,#4ee3a4,#ffd978,#ff7ab8,#a99bff);animation:bd-spin 5s linear infinite}" +
    ".bd-photo::after{content:'';position:absolute;inset:-6px;border-radius:50%;filter:blur(14px);opacity:.6;" +
      "background:conic-gradient(#a99bff,#4ee3a4,#ffd978,#ff7ab8,#a99bff);animation:bd-spin 5s linear infinite;z-index:-1}" +
    ".bd-photo img{position:relative;z-index:1;display:block;width:100%;height:100%;object-fit:cover;border-radius:50%;" +
      "border:4px solid #14112a;background:#1d1938}" +
    ".bd-hat{position:absolute;z-index:2;top:-56px;left:50%;width:62px;margin-left:-8px;transform:rotate(12deg);" +
      "filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));animation:bd-hat 2.6s ease-in-out infinite}" +
    "@keyframes bd-spin{to{transform:rotate(360deg)}}" +
    "@keyframes bd-hat{0%,100%{transform:rotate(14deg) translateY(0)}50%{transform:rotate(10deg) translateY(-3px)}}" +

    ".bd-title{margin:0;font:800 clamp(30px,8vw,40px)/1.1 'Manrope',system-ui,sans-serif;letter-spacing:-.02em;" +
      "background:linear-gradient(100deg,#a99bff,#fff 30%,#ffd978 55%,#ff7ab8 80%,#a99bff);background-size:250% 100%;" +
      "-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;" +
      "animation:bd-shimmer 5s linear infinite}" +
    "@keyframes bd-shimmer{to{background-position:-250% 0}}" +
    ".bd-name{margin:12px 0 4px;font:700 24px 'Manrope',system-ui,sans-serif;color:#fff}" +
    ".bd-role{display:inline-block;margin-bottom:16px;padding:5px 14px;border-radius:99px;font-size:11px;letter-spacing:.1em;" +
      "text-transform:uppercase;color:#d8d4f5;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05)}" +
    ".bd-msg{margin:0 auto 18px;max-width:340px;font-size:15px;line-height:1.6;color:#b8b4d6}" +

    /* cake */
    ".bd-cake{display:block;width:120px;margin:0 auto 14px;overflow:visible}" +
    ".bd-flame{transform-origin:50% 100%;transform-box:fill-box;animation:bd-flame .45s ease-in-out infinite alternate}" +
    ".bd-flame:nth-of-type(2n){animation-delay:-.2s}" +
    "@keyframes bd-flame{from{transform:scale(1,1) rotate(-4deg)}to{transform:scale(.85,1.18) rotate(4deg)}}" +

    ".bd-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}" +
    ".bd-btn{border:0;cursor:pointer;border-radius:99px;padding:12px 22px;font:600 14px 'DM Sans',system-ui,sans-serif;" +
      "transition:transform .2s,box-shadow .2s}" +
    ".bd-btn:hover{transform:translateY(-2px)}" +
    ".bd-btn--main{color:#fff;background:linear-gradient(120deg,#7566f7,#ff7ab8);box-shadow:0 10px 26px -8px rgba(255,122,184,.7)}" +
    ".bd-btn--ghost{color:#d8d4f5;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16)}" +

    /* confetti canvas and balloons */
    ".bd-confetti{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}" +
    ".bd-balloon{position:absolute;bottom:-140px;z-index:1;pointer-events:none;animation:bd-rise linear forwards}" +
    ".bd-balloon svg{display:block;animation:bd-sway ease-in-out infinite alternate}" +
    "@keyframes bd-rise{to{transform:translateY(calc(-100vh - 260px))}}" +
    "@keyframes bd-sway{from{transform:translateX(-14px) rotate(-5deg)}to{transform:translateX(14px) rotate(5deg)}}" +

    /* reopen button */
    ".bd-pill{position:fixed;right:16px;bottom:16px;z-index:10000;display:flex;align-items:center;gap:8px;" +
      "padding:11px 16px;border-radius:99px;border:1px solid rgba(255,217,120,.5);cursor:pointer;color:#fff;" +
      "font:600 13px 'DM Sans',system-ui,sans-serif;background:rgba(20,17,42,.88);backdrop-filter:blur(8px);" +
      "box-shadow:0 10px 30px -10px rgba(255,217,120,.5);animation:bd-pop 2.4s ease-in-out infinite}" +
    ".bd-pill:hover{background:rgba(36,31,74,.95)}" +
    "@keyframes bd-pop{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}" +

    "@media (prefers-reduced-motion:reduce){.bd-photo::before,.bd-photo::after,.bd-hat,.bd-title,.bd-flame,.bd-pill{animation:none}" +
      ".bd-balloon{display:none}}";
  document.head.appendChild(style);

  /* ---------------------------------------------------------------------
     Small SVG pieces
     --------------------------------------------------------------------- */

  var HAT_SVG =
    '<svg class="bd-hat" viewBox="0 0 64 70" aria-hidden="true">' +
    '<path d="M8 62Q22 12 36 4Q42 30 56 62Z" fill="#7566f7"/>' +
    '<path d="M16 44L50 44L53 52L12 52Z" fill="#ff7ab8"/>' +
    '<path d="M8 62Q32 70 56 62L56 66Q32 74 8 66Z" fill="#ffd978"/>' +
    '<circle cx="36" cy="5" r="6" fill="#ffd978"/></svg>';

  var CAKE_SVG =
    '<svg class="bd-cake" viewBox="0 0 120 100" aria-hidden="true">' +
    '<ellipse cx="60" cy="92" rx="52" ry="7" fill="rgba(0,0,0,.3)"/>' +
    '<rect x="14" y="58" width="92" height="32" rx="8" fill="#7566f7"/>' +
    '<rect x="26" y="36" width="68" height="26" rx="7" fill="#a99bff"/>' +
    '<path d="M14 66Q24 78 34 66Q44 78 54 66Q64 78 74 66Q84 78 94 66Q100 74 106 66V62H14Z" fill="#fff"/>' +
    '<path d="M26 42Q34 52 42 42Q50 52 58 42Q66 52 74 42Q82 52 90 42V38H26Z" fill="#fff"/>' +
    '<rect x="38" y="20" width="5" height="18" rx="2" fill="#ff7ab8"/>' +
    '<rect x="57.5" y="20" width="5" height="18" rx="2" fill="#4ee3a4"/>' +
    '<rect x="77" y="20" width="5" height="18" rx="2" fill="#ffd978"/>' +
    '<path class="bd-flame" d="M40.5 8Q45 14 40.5 20Q36 14 40.5 8Z" fill="#ffd978"/>' +
    '<path class="bd-flame" d="M60 8Q64.5 14 60 20Q55.5 14 60 8Z" fill="#ffb347"/>' +
    '<path class="bd-flame" d="M79.5 8Q84 14 79.5 20Q75 14 79.5 8Z" fill="#ffd978"/></svg>';

  function balloonSvg(color) {
    return '<svg width="54" height="110" viewBox="0 0 54 110">' +
      '<ellipse cx="27" cy="34" rx="22" ry="28" fill="' + color + '"/>' +
      '<ellipse cx="19" cy="22" rx="6" ry="9" fill="#fff" opacity=".45"/>' +
      '<path d="M23 61H31L27 67Z" fill="' + color + '"/>' +
      '<path d="M27 67Q21 80 27 90Q33 100 27 110" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/></svg>';
  }

  /* ---------------------------------------------------------------------
     Build the card
     --------------------------------------------------------------------- */

  var overlay = document.createElement("div");
  overlay.className = "bd-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Happy birthday " + person.name);

  var firstName = person.name.split(" ")[0];

  overlay.innerHTML =
    '<canvas class="bd-confetti" aria-hidden="true"></canvas>' +
    '<div class="bd-card">' +
      '<button type="button" class="bd-close" aria-label="Close birthday card">✕</button>' +
      '<div class="bd-photo">' + HAT_SVG +
        '<img src="' + person.photo + '" alt="Portrait of ' + person.name + '"></div>' +
      '<h2 class="bd-title">Happy Birthday!</h2>' +
      '<p class="bd-name">' + person.name + '</p>' +
      '<span class="bd-role">' + person.role + '</span>' +
      CAKE_SVG +
      '<p class="bd-msg">' + person.message + '</p>' +
      '<div class="bd-actions">' +
        '<button type="button" class="bd-btn bd-btn--main" data-bd="party">Celebrate 🎉</button>' +
        '<button type="button" class="bd-btn bd-btn--ghost" data-bd="close">Close</button>' +
      '</div>' +
    '</div>';

  var pill = document.createElement("button");
  pill.type = "button";
  pill.className = "bd-pill";
  pill.innerHTML = "🎂 It’s " + firstName + "’s birthday!";
  pill.hidden = true;

  /* ---------------------------------------------------------------------
     Confetti
     --------------------------------------------------------------------- */

  var canvas, ctx, pieces = [], confettiFrame = 0, lastTime = 0, balloonTimer = 0, rainTimer = 0;

  function sizeCanvas() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function burst(x, y, count, spread, power) {
    for (var i = 0; i < count; i++) {
      var angle = -Math.PI / 2 + (Math.random() - 0.5) * spread;
      var speed = power * (0.45 + Math.random() * 0.75);
      pieces.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 5,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 12,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        round: Math.random() < 0.25
      });
    }
    if (pieces.length > 520) pieces.splice(0, pieces.length - 520);
  }

  function drawConfetti(time) {
    var dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    var w = window.innerWidth, h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    for (var i = pieces.length - 1; i >= 0; i--) {
      var p = pieces[i];
      p.vy += 620 * dt;          // gravity
      p.vx *= 0.992;             // air drag
      p.vy *= 0.992;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      if (p.y > h + 30) { pieces.splice(i, 1); continue; }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.28); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    confettiFrame = requestAnimationFrame(drawConfetti);
  }

  function celebrate() {
    var w = window.innerWidth, h = window.innerHeight;
    burst(w * 0.12, h * 0.95, 70, 1.1, 980);
    burst(w * 0.88, h * 0.95, 70, 1.1, 980);
    burst(w * 0.5, h * 0.55, 60, 6.28, 620);
  }

  function launchBalloon() {
    var balloon = document.createElement("div");
    balloon.className = "bd-balloon";
    balloon.style.left = (Math.random() * 92).toFixed(1) + "%";
    balloon.style.animationDuration = (9 + Math.random() * 6).toFixed(1) + "s";
    balloon.innerHTML = balloonSvg(COLORS[Math.floor(Math.random() * 5)]);
    balloon.firstChild.style.animationDuration = (2 + Math.random() * 2).toFixed(1) + "s";
    balloon.addEventListener("animationend", function () { balloon.remove(); });
    overlay.insertBefore(balloon, overlay.firstChild);
  }

  /* ---------------------------------------------------------------------
     Open / close
     --------------------------------------------------------------------- */

  var isOpen = false;
  var previousFocus = null;

  function openCard() {
    if (isOpen) return;
    isOpen = true;
    previousFocus = document.activeElement;
    pill.hidden = true;
    overlay.classList.add("is-open");
    overlay.querySelector(".bd-close").focus({ preventScroll: true });

    if (reduceMotion) return;

    sizeCanvas();
    lastTime = performance.now();
    confettiFrame = requestAnimationFrame(drawConfetti);
    setTimeout(celebrate, 350);
    setTimeout(celebrate, 1500);

    // a gentle shower while the card is open, plus rising balloons
    rainTimer = setInterval(function () {
      burst(Math.random() * window.innerWidth, -10, 4, 0.6, 40);
      pieces.forEach(function (p) { if (p.y < 0 && p.vy < 100) p.vy = 120; });
    }, 700);
    for (var i = 0; i < 5; i++) setTimeout(launchBalloon, i * 500);
    balloonTimer = setInterval(launchBalloon, 1400);
  }

  function closeCard() {
    if (!isOpen) return;
    isOpen = false;
    markSeen();
    overlay.classList.remove("is-open");
    clearInterval(balloonTimer);
    clearInterval(rainTimer);
    setTimeout(function () {
      cancelAnimationFrame(confettiFrame);
      pieces.length = 0;
      if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      overlay.querySelectorAll(".bd-balloon").forEach(function (b) { b.remove(); });
    }, 600);
    pill.hidden = false;
    if (previousFocus && previousFocus.focus) previousFocus.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------------
     Go
     --------------------------------------------------------------------- */

  function init() {
    document.body.appendChild(overlay);
    document.body.appendChild(pill);

    canvas = overlay.querySelector(".bd-confetti");
    ctx = canvas.getContext("2d");

    overlay.querySelector(".bd-close").addEventListener("click", closeCard);
    overlay.querySelector('[data-bd="close"]').addEventListener("click", closeCard);
    overlay.querySelector('[data-bd="party"]').addEventListener("click", function () {
      if (!reduceMotion) { celebrate(); for (var i = 0; i < 3; i++) launchBalloon(); }
    });
    overlay.addEventListener("click", function (event) { if (event.target === overlay) closeCard(); });
    pill.addEventListener("click", openCard);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen) closeCard();
    });
    window.addEventListener("resize", function () { if (isOpen && !reduceMotion) sizeCanvas(); });

    // Opens by itself, unless this visitor already closed it today.
    if (found.preview || !wasSeenToday()) setTimeout(openCard, 900);
    else pill.hidden = false;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
