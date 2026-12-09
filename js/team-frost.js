/* DUD Solutions - December team cards: frosted glass + cracking flip.
   Only runs in December (preview any time with ?frost=1). Only affects pages with .team-card. */
(function () {
  "use strict";

  var params = new URLSearchParams(location.search);
  var isDecember = new Date().getMonth() === 11;
  if (!isDecember && params.get("frost") !== "1") return;

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  var css =
    ".team-card-face{border-color:rgba(190,230,255,.75)!important;" +
      "box-shadow:0 0 0 1px rgba(190,230,255,.35),0 0 26px rgba(140,205,255,.45),0 24px 56px rgba(54,40,160,.35)!important}" +
    "@media (prefers-reduced-motion:no-preference){.team-card-inner{transition-delay:.3s!important}}" +
    ".tf-frost{position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;" +
      "background:" +
        "radial-gradient(120% 70% at 50% 108%,rgba(255,255,255,.85) 0%,rgba(225,243,255,.55) 28%,rgba(225,243,255,0) 62%)," +
        "radial-gradient(60% 40% at 0% 0%,rgba(255,255,255,.7),rgba(255,255,255,0) 70%)," +
        "radial-gradient(60% 40% at 100% 0%,rgba(255,255,255,.6),rgba(255,255,255,0) 70%)," +
        "linear-gradient(135deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,0) 38%,rgba(190,225,255,.14) 100%);" +
      "box-shadow:inset 0 0 0 2px rgba(255,255,255,.55),inset 0 0 38px 8px rgba(215,238,255,.65);" +
      "transition:opacity .9s ease}" +
    ".tf-frost::before{content:'';position:absolute;inset:0;border-radius:inherit;opacity:.55;" +
      "background-image:" +
        "radial-gradient(circle at 20% 30%,rgba(255,255,255,.9) 0 1px,transparent 2px)," +
        "radial-gradient(circle at 70% 22%,rgba(255,255,255,.9) 0 1px,transparent 2px)," +
        "radial-gradient(circle at 44% 66%,rgba(255,255,255,.8) 0 1px,transparent 2px)," +
        "radial-gradient(circle at 86% 58%,rgba(255,255,255,.9) 0 1px,transparent 2px)," +
        "radial-gradient(circle at 12% 80%,rgba(255,255,255,.8) 0 1px,transparent 2px);" +
      "background-size:90px 90px,120px 120px,70px 70px,100px 100px,80px 80px}" +
    ".tf-frost::after{content:'';position:absolute;top:-30%;left:-60%;width:40%;height:160%;" +
      "background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent);" +
      "transform:rotate(12deg);animation:tf-glint 6s ease-in-out infinite}" +
    "@keyframes tf-glint{0%,60%{left:-60%}100%{left:140%}}" +
    "@media (hover:hover){.team-card:hover .tf-frost{opacity:.35}}" +

    ".tf-crack{position:absolute;inset:0;z-index:6;transform:translateZ(2px);backface-visibility:hidden;-webkit-backface-visibility:hidden;pointer-events:none;border-radius:32px;overflow:hidden}" +
    ".tf-crack svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}" +
    ".tf-crack path{fill:none;stroke:#fff;stroke-linecap:round;stroke-linejoin:round;" +
      "stroke-dasharray:1;stroke-dashoffset:1;filter:drop-shadow(0 0 2px #9fd8ff) drop-shadow(0 0 5px #6cc2ff)}" +
    ".tf-crack.go path{animation:tf-draw .38s cubic-bezier(.2,.7,.2,1) forwards}" +
    "@keyframes tf-draw{to{stroke-dashoffset:0}}" +
    ".tf-crack .tf-flash{position:absolute;inset:0;opacity:0;" +
      "background:radial-gradient(circle at var(--cx,50%) var(--cy,50%),rgba(255,255,255,.95),rgba(190,230,255,.35) 35%,transparent 65%)}" +
    ".tf-crack.go .tf-flash{animation:tf-flash .55s ease-out forwards}" +
    "@keyframes tf-flash{0%{opacity:0}18%{opacity:1}100%{opacity:0}}" +
    ".tf-crack.out{animation:tf-out .7s ease forwards}" +
    "@keyframes tf-out{to{opacity:0}}" +
    ".tf-crack.go ~ .team-card-inner,.team-card.tf-hit .team-card-inner{animation:tf-shake .38s ease}" +
    "@keyframes tf-shake{0%,100%{translate:0 0}20%{translate:-3px 1px}40%{translate:3px -1px}60%{translate:-2px 0}80%{translate:2px 1px}}" +

    ".tf-flake{position:absolute;z-index:7;backface-visibility:hidden;width:9px;height:9px;pointer-events:none;opacity:0;" +
      "background:linear-gradient(135deg,#fff,#bfe6ff);clip-path:polygon(50% 0,100% 60%,60% 100%,0 40%);" +
      "animation:tf-shard .9s ease-out forwards}" +
    "@keyframes tf-shard{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;" +
      "transform:translate(var(--dx),var(--dy)) rotate(var(--rot))}}" +

    "@media (prefers-reduced-motion:reduce){.tf-frost::after{animation:none}.tf-crack,.tf-flake{display:none}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* jagged crack line from (x,y) heading at angle for len, returns [path d, end point list] */
  function crackPath(x, y, angle, len, branches) {
    var d = "M" + x.toFixed(1) + " " + y.toFixed(1);
    var steps = Math.max(4, Math.round(len / 7));
    var px = x, py = y, a = angle, pts = [];
    for (var i = 0; i < steps; i++) {
      a += rnd(-0.5, 0.5);
      var seg = len / steps;
      px += Math.cos(a) * seg;
      py += Math.sin(a) * seg;
      d += "L" + px.toFixed(1) + " " + py.toFixed(1);
      pts.push([px, py, a]);
    }
    return { d: d, pts: pts };
  }

  function buildCrack(card, ox, oy) {
    var w = card.clientWidth, h = card.clientHeight;
    var wrap = document.createElement("div");
    wrap.className = "tf-crack";
    wrap.style.setProperty("--cx", (ox / w * 100) + "%");
    wrap.style.setProperty("--cy", (oy / h * 100) + "%");

    var flash = document.createElement("div");
    flash.className = "tf-flash";
    wrap.appendChild(flash);

    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("preserveAspectRatio", "none");

    var rays = 9, base = rnd(0, Math.PI * 2);
    var reach = Math.max(w, h) * 0.75;
    for (var i = 0; i < rays; i++) {
      var ang = base + (i / rays) * Math.PI * 2 + rnd(-0.25, 0.25);
      var len = reach * rnd(0.45, 1);
      var main = crackPath(ox, oy, ang, len);
      add(main.d, rnd(1.4, 2.2), i * 0.012);
      var nb = 1 + Math.floor(Math.random() * 2);
      for (var b = 0; b < nb; b++) {
        var p = main.pts[Math.floor(rnd(1, main.pts.length - 1))];
        var br = crackPath(p[0], p[1], p[2] + (Math.random() < 0.5 ? -1 : 1) * rnd(0.5, 1.1), len * rnd(0.2, 0.4));
        add(br.d, rnd(0.8, 1.3), 0.12 + i * 0.01);
      }
    }
    /* a few concentric splinter rings for the "shattered glass" look */
    for (var r = 1; r <= 2; r++) {
      var rad = r * Math.min(w, h) * 0.13, dd = "";
      for (var k = 0; k <= 9; k++) {
        var aa = base + (k / 9) * Math.PI * 2 * 0.9 + r;
        var rr = rad * rnd(0.85, 1.15);
        dd += (k ? "L" : "M") + (ox + Math.cos(aa) * rr).toFixed(1) + " " + (oy + Math.sin(aa) * rr).toFixed(1);
      }
      add(dd, 0.9, 0.1 + r * 0.05);
    }

    function add(d, sw, delay) {
      var path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("pathLength", "1");
      path.setAttribute("stroke-width", sw);
      path.style.animationDelay = delay + "s";
      svg.appendChild(path);
    }
    wrap.appendChild(svg);
    return wrap;
  }

  function shards(card, ox, oy) {
    for (var i = 0; i < 12; i++) {
      var f = document.createElement("span");
      f.className = "tf-flake";
      var ang = Math.random() * Math.PI * 2, dist = rnd(50, 150);
      f.style.left = ox + "px";
      f.style.top = oy + "px";
      f.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      f.style.setProperty("--dy", Math.sin(ang) * dist + 40 + "px");
      f.style.setProperty("--rot", rnd(-240, 240) + "deg");
      f.style.width = f.style.height = rnd(5, 11) + "px";
      (card.querySelector(".team-card-inner")||card).appendChild(f);
      (function (el) { setTimeout(function () { el.remove(); }, 1000); })(f);
    }
  }

  function playCrack(card, ox, oy) {
    if (reduceMotion) return;
    var old = card.querySelector(".tf-crack");
    if (old) old.remove();
    var crack = buildCrack(card, ox, oy);
    (card.querySelector(".team-card-inner")||card).appendChild(crack);
    void crack.offsetWidth;
    crack.classList.add("go");
    card.classList.add("tf-hit");
    shards(card, ox, oy);
    setTimeout(function () { card.classList.remove("tf-hit"); }, 420);
    setTimeout(function () { crack.classList.add("out"); }, 750);
    setTimeout(function () { crack.remove(); }, 1500);
  }

  function setup() {
    var cards = document.querySelectorAll(".team-card");
    if (!cards.length) return;
    cards.forEach(function (card) {
      card.querySelectorAll(".team-card-face").forEach(function (face) {
        if (!face.querySelector(".tf-frost")) {
          var fr = document.createElement("div");
          fr.className = "tf-frost";
          fr.setAttribute("aria-hidden", "true");
          face.appendChild(fr);
        }
      });
      var last = null;
      card.addEventListener("pointerdown", function (e) {
        var r = card.getBoundingClientRect();
        last = { x: e.clientX - r.left, y: e.clientY - r.top };
      }, true);
      card.addEventListener("keydown", function () { last = null; }, true);
      var was = card.classList.contains("is-flipped");
      new MutationObserver(function () {
        var now = card.classList.contains("is-flipped");
        if (now === was) return;
        was = now;
        var o = last || { x: card.clientWidth / 2, y: card.clientHeight / 2 };
        last = null;
        playCrack(card, o.x, o.y);
      }).observe(card, { attributes: true, attributeFilter: ["class"] });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
