/* ===== snow.js ===== */
/*
 * DUD Solutions: December snow
 *
 *   1. Falling snow         (a transparent canvas laid over the whole page)
 *   2. Snow caps            (a little pile of snow on every DUD logo)
 *   3. Snow on/off button   (bottom-left corner, remembers the visitor's choice)
 *
 * Everything is added by this one file, including its own CSS, so a page only
 * needs:   <script src="js/snow.js" defer></script>
 *
 * To switch the whole effect off, remove that one line from the page.
 */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     Settings: change these to taste
     --------------------------------------------------------------------- */

  var SNOW = {
    maxFlakes: 140,        // upper limit on desktop screens
    flakesPer100kPx: 7,    // density: flakes per 100,000 px of screen area
    minSize: 1.2,          // smallest flake radius (px)
    maxSize: 3.6,          // biggest flake radius (px)
    minSpeed: 28,          // slowest fall speed (px per second)
    maxSpeed: 85,          // fastest fall speed (px per second)
    wind: 14               // gentle sideways drift (px per second)
  };

  var STORAGE_KEY = "dud-snow";

  /* Snow cap shapes, drawn in the logo's own 100 x 72 coordinate space.
     One piece for each slanted top edge: left wing, right wing, two horns. */
  var CAP_PATHS = [
    "M-0.7 27Q-5.1 20 -4.5 18.8L19.2 3.7Q20.6 3.7 25 10.7Q27 19.4 19.9 13.9Q19.3 18.6 14.8 17.2Q18.2 28.3 9.6 20.5Q9.2 25.5 4.5 23.8Q6.6 32.8 -0.7 27Z",
    "M75 10.7Q79.4 3.7 80.8 3.7L104.5 18.8Q105.1 20 100.7 27Q93.4 32.8 95.5 23.8Q90.8 25.5 90.4 20.5Q81.8 28.3 85.2 17.2Q80.7 18.6 80.1 13.9Q73 19.4 75 10.7Z",
    "M27.3 7Q23.6 -0.3 24.4 -1.4L33.9 -6.1Q35.2 -6 38.9 1.3Q40.1 10.9 33.1 4.1Q33 11.3 27.3 7Z",
    "M61.1 1.3Q64.8 -6 66.1 -6.1L75.6 -1.4Q76.4 -0.3 72.7 7Q67 11.3 66.9 4.1Q59.9 10.9 61.1 1.3Z"
  ];

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* ---------------------------------------------------------------------
     Small helpers
     --------------------------------------------------------------------- */

  function readSetting() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (error) { return null; }
  }

  function saveSetting(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch (error) { /* private mode: fine */ }
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Snow is on unless the visitor switched it off. Visitors who ask their
  // device for reduced motion start with it off (they can still turn it on).
  var snowOn = readSetting() === null ? !reduceMotion.matches : readSetting() === "on";

  /* ---------------------------------------------------------------------
     CSS for the canvas, the caps and the button
     --------------------------------------------------------------------- */

  var style = document.createElement("style");
  style.textContent =
    ".snow-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999}" +
    ".snow-canvas[hidden]{display:none}" +
    // The logo svg must not clip the cap, which sits slightly outside its box.
    "svg.has-snow-cap{overflow:visible}" +
    // the Santa hat from festive.js would cover the snow cap, so keep it hidden
    ".santa-hat{display:none}" +
    ".snow-cap{fill:#fff;stroke:#a9b8f0;stroke-width:.6;stroke-linejoin:round;" +
      "filter:drop-shadow(0 0 1.2px rgba(255,255,255,.55))}" +
    ".snow-icicle{fill:#d6e4ff;stroke:#9fb4ee;stroke-width:.4;stroke-linejoin:round}" +
    ".snow-sparkle{fill:#fff;stroke:none;transform-box:fill-box;transform-origin:center;" +
      "animation:snow-twinkle 2.6s ease-in-out infinite}" +
    ".snow-drip{fill:#bcd2ff;stroke:none;transform-box:fill-box;transform-origin:center;" +
      "animation:snow-drip 3.6s ease-in infinite}" +
    "@keyframes snow-twinkle{0%,100%{opacity:.15;transform:scale(.3) rotate(0deg)}" +
      "50%{opacity:1;transform:scale(1) rotate(45deg)}}" +
    "@keyframes snow-drip{0%,55%{opacity:0;transform:translateY(0) scale(.6)}" +
      "62%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(14px) scale(.8)}}" +
    "@media (prefers-reduced-motion:reduce){.snow-sparkle,.snow-drip{animation:none}" +
      ".snow-sparkle{opacity:.9}.snow-drip{display:none}}" +
    ".snow-toggle{position:fixed;left:16px;bottom:16px;z-index:10000;width:44px;height:44px;" +
      "display:grid;place-items:center;border-radius:50%;border:1px solid rgba(169,155,255,.45);" +
      "background:rgba(15,12,34,.82);color:#fff;font-size:20px;line-height:1;cursor:pointer;" +
      "backdrop-filter:blur(8px);transition:transform .2s,opacity .2s}" +
    ".snow-toggle:hover{transform:scale(1.08)}" +
    ".snow-toggle:focus-visible{outline:2px solid #a99bff;outline-offset:3px}" +
    ".snow-toggle[aria-pressed=false]{opacity:.6}";
  document.head.appendChild(style);

  /* ---------------------------------------------------------------------
     2. Snow caps on every DUD logo
     A logo is any inline svg with viewBox "0 0 100 72" (header, footer,
     hero card and the quote panel), so new pages get a cap automatically.
     --------------------------------------------------------------------- */

  // Hanging icicle: x, top y, width, length
  function icicle(x, y, w, len) {
    return "M" + (x - w / 2) + " " + y + "Q" + (x - w / 4) + " " + (y + len * 0.6) + " " + x + " " + (y + len) +
           "Q" + (x + w / 4) + " " + (y + len * 0.6) + " " + (x + w / 2) + " " + y + "Z";
  }

  // Four-pointed sparkle star
  function sparkle(x, y, r) {
    return "M" + x + " " + (y - r) + "Q" + x + " " + y + " " + (x + r) + " " + y +
           "Q" + x + " " + y + " " + x + " " + (y + r) + "Q" + x + " " + y + " " + (x - r) + " " + y +
           "Q" + x + " " + y + " " + x + " " + (y - r) + "Z";
  }

  var ICICLES = [
    icicle(6.8, 21.6, 3.2, 9),   icicle(14.5, 16.8, 3.2, 8),   icicle(22.4, 11.6, 3, 7),     // left wing
    icicle(93.2, 21.6, 3.2, 9),  icicle(85.5, 16.8, 3.2, 8),   icicle(77.6, 11.6, 3, 7),     // right wing
    icicle(30.4, 6.6, 2.8, 8),   icicle(69.6, 6.6, 2.8, 8)                                   // top points
  ];

  // x, y, radius, animation delay (seconds)
  var SPARKLES = [
    [-9, 10, 4.2, 0], [109, 8, 3.4, 0.9], [50, -10, 4, 1.6], [14, -6, 2.4, 0.5], [86, -5, 2.6, 1.3]
  ];

  // x, y of an icicle tip, animation delay
  var DRIPS = [[6.8, 30.6, 0.4], [93.2, 30.6, 2.2]];

  var gradientCount = 0;

  function addSnowCaps() {
    var logos = document.querySelectorAll('svg[viewBox="0 0 100 72"]');

    logos.forEach(function (logo) {
      if (logo.classList.contains("has-snow-cap")) return;

      // a soft white-to-ice-blue shading for the snow
      var gradientId = "snow-grad-" + (++gradientCount);
      var defs = document.createElementNS(SVG_NS, "defs");
      var gradient = document.createElementNS(SVG_NS, "linearGradient");
      gradient.setAttribute("id", gradientId);
      gradient.setAttribute("x1", "0"); gradient.setAttribute("y1", "0");
      gradient.setAttribute("x2", "0"); gradient.setAttribute("y2", "1");
      [["0", "#ffffff"], ["0.55", "#f3f7ff"], ["1", "#cddcff"]].forEach(function (stop) {
        var node = document.createElementNS(SVG_NS, "stop");
        node.setAttribute("offset", stop[0]);
        node.setAttribute("stop-color", stop[1]);
        gradient.appendChild(node);
      });
      defs.appendChild(gradient);
      logo.appendChild(defs);

      var group = document.createElementNS(SVG_NS, "g");
      group.setAttribute("class", "snow-cap");
      group.setAttribute("aria-hidden", "true");

      function add(d, className, extra) {
        var piece = document.createElementNS(SVG_NS, "path");
        piece.setAttribute("d", d);
        if (className) piece.setAttribute("class", className);
        if (extra) for (var key in extra) piece.setAttribute(key, extra[key]);
        group.appendChild(piece);
        return piece;
      }

      // order matters: icicles first, so the snow covers the top of each one
      ICICLES.forEach(function (d) { add(d, "snow-icicle"); });
      CAP_PATHS.forEach(function (d) { add(d, null, { fill: "url(#" + gradientId + ")" }); });

      SPARKLES.forEach(function (item) {
        var star = add(sparkle(item[0], item[1], item[2]), "snow-sparkle");
        star.style.animationDelay = item[3] + "s";
      });

      DRIPS.forEach(function (item) {
        var drip = add(icicle(item[0], item[1] - 0.6, 1.6, 2.4), "snow-drip");
        drip.style.animationDelay = item[2] + "s";
      });

      logo.appendChild(group);
      logo.classList.add("has-snow-cap");
    });
  }

  /* ---------------------------------------------------------------------
     1. Falling snow
     --------------------------------------------------------------------- */

  var canvas = document.createElement("canvas");
  canvas.className = "snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  var ctx = canvas.getContext("2d");

  var flakes = [];
  var width = 0;
  var height = 0;
  var frameId = 0;
  var lastTime = 0;

  function makeFlake(startAnywhere) {
    var size = SNOW.minSize + Math.random() * (SNOW.maxSize - SNOW.minSize);
    var depth = (size - SNOW.minSize) / (SNOW.maxSize - SNOW.minSize); // 0 far, 1 near

    return {
      x: Math.random() * width,
      y: startAnywhere ? Math.random() * height : -size * 2,
      size: size,
      speed: SNOW.minSpeed + depth * (SNOW.maxSpeed - SNOW.minSpeed) * (0.8 + Math.random() * 0.4),
      alpha: 0.45 + depth * 0.5,
      swayRange: 8 + Math.random() * 22,
      swaySpeed: 0.4 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2
    };
  }

  function resize() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    var wanted = Math.min(SNOW.maxFlakes, Math.round((width * height / 100000) * SNOW.flakesPer100kPx));
    while (flakes.length < wanted) flakes.push(makeFlake(true));
    flakes.length = Math.min(flakes.length, wanted);
  }

  function draw(time) {
    var delta = Math.min((time - lastTime) / 1000, 0.05); // seconds, capped after tab switches
    lastTime = time;

    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 0.8;

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed * delta;
      f.phase += f.swaySpeed * delta;
      f.x += SNOW.wind * (f.size / SNOW.maxSize) * delta;

      var drawX = f.x + Math.sin(f.phase) * f.swayRange;

      // Off the bottom: recycle at the top. Off the right: wrap to the left.
      if (f.y - f.size > height) {
        flakes[i] = f = makeFlake(false);
        drawX = f.x;
      }
      if (f.x > width + f.swayRange + f.size) f.x = -f.swayRange - f.size;

      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + (f.alpha + 0.1).toFixed(2) + ")";
      ctx.strokeStyle = "rgba(130,145,230," + (f.alpha * 0.8).toFixed(2) + ")";
      ctx.arc(drawX, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    frameId = requestAnimationFrame(draw);
  }

  function start() {
    if (frameId) return;
    canvas.hidden = false;
    lastTime = performance.now();
    frameId = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    ctx.clearRect(0, 0, width, height);
    canvas.hidden = true;
  }

  /* ---------------------------------------------------------------------
     3. On / off button
     --------------------------------------------------------------------- */

  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "snow-toggle";
  toggle.textContent = "❄";

  function updateToggle() {
    toggle.setAttribute("aria-pressed", String(snowOn));
    toggle.setAttribute("aria-label", snowOn ? "Turn snow off" : "Turn snow on");
    toggle.title = snowOn ? "Turn snow off" : "Turn snow on";
  }

  toggle.addEventListener("click", function () {
    snowOn = !snowOn;
    saveSetting(snowOn ? "on" : "off");
    updateToggle();
    if (snowOn) start(); else stop();
  });

  // Save battery: pause while the tab is in the background.
  document.addEventListener("visibilitychange", function () {
    if (!snowOn) return;
    if (document.hidden) { cancelAnimationFrame(frameId); frameId = 0; }
    else start();
  });

  window.addEventListener("resize", resize);

  /* ---------------------------------------------------------------------
     Go
     --------------------------------------------------------------------- */

  function init() {
    addSnowCaps();
    document.body.appendChild(canvas);
    document.body.appendChild(toggle);
    updateToggle();
    resize();
    if (snowOn) start(); else canvas.hidden = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ===== festive.js ===== */
/*
 * DUD Solutions: festive decorations (works together with snow.js)
 *
 *   1. Snow lip on the bottom edge of the header
 *   2. Twinkling Christmas lights hanging from it (violet, mint, pink)
 *   3. Flakes that land on the lip
 *   4. Santa hat on every DUD logo
 *   5. Frosted, icy cards (service cards and project cards)
 *
 * Everything is added by this one file, including its own CSS, so a page only
 * needs:   <script src="js/festive.js" defer></script>
 * Put it AFTER the snow.js line. To switch it all off, remove that one line.
 */

(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var STORAGE_KEY = "dud-snow"; // same switch as the snow button
  var BULB_COLORS = ["#a99bff", "#4ee3a4", "#ff7ab8"];

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Same rule as snow.js, so flakes land only while snow is falling. */
  function snowIsOn() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (error) {}
    return saved === null ? !reduceMotion.matches : saved === "on";
  }

  /* ---------------------------------------------------------------------
     CSS
     --------------------------------------------------------------------- */

  var style = document.createElement("style");
  style.textContent =
    /* garland: sits just under the header and never blocks clicks */
    ".festive-garland{position:absolute;left:0;right:0;top:100%;height:44px;margin-top:-2px;" +
      "pointer-events:none;z-index:-1;overflow:visible}" +
    ".festive-garland svg{display:block;width:100%;height:44px;overflow:visible}" +
    ".festive-glow{opacity:.35}" +
    ".festive-bulb,.festive-glow{animation:festive-twinkle 2.4s ease-in-out infinite}" +
    ".festive-glow.t1,.festive-bulb.t1{animation-delay:-.8s}" +
    ".festive-glow.t2,.festive-bulb.t2{animation-delay:-1.6s}" +
    "@keyframes festive-twinkle{0%,100%{opacity:1}50%{opacity:.35}}" +
    ".festive-glow{animation-name:festive-twinkle-glow}" +
    "@keyframes festive-twinkle-glow{0%,100%{opacity:.5}50%{opacity:.08}}" +

    /* flakes that land on the lip */
    ".festive-flake{position:absolute;top:calc(var(--festive-fall) * -1);width:4px;height:4px;" +
      "border-radius:50%;background:#fff;opacity:0;pointer-events:none;" +
      "animation:festive-land 1.7s cubic-bezier(.35,.1,.7,1) forwards}" +
    "@keyframes festive-land{0%{opacity:0;transform:translateY(0)}" +
      "12%{opacity:.95}80%{opacity:.95;transform:translateY(var(--festive-fall))}" +
      "100%{opacity:0;transform:translateY(calc(var(--festive-fall) + 3px)) scale(1.8,.6)}}" +

    /* santa hat */
    "svg.has-santa-hat{overflow:visible}" +

    /* frosted cards */
    ".service-card::after,.project-card::after{content:'';position:absolute;inset:0;" +
      "pointer-events:none;border-radius:inherit;z-index:1;opacity:.9;" +
      "background:radial-gradient(120px 90px at 0 0,rgba(205,225,255,.38),transparent 70%)," +
      "radial-gradient(90px 70px at 100% 100%,rgba(205,225,255,.22),transparent 70%)}" +
    ".project-card{box-shadow:0 0 0 1px rgba(170,195,255,.35)}" +
    ".service-card:hover{border-color:rgba(170,195,255,.6);" +
      "box-shadow:0 24px 50px -20px rgba(117,102,247,.45),0 0 26px rgba(170,195,255,.30)," +
      "inset 0 0 0 1px rgba(205,225,255,.45)}" +
    ".project-card:hover{box-shadow:0 30px 60px -24px rgba(0,0,0,.45),0 0 0 1px rgba(205,225,255,.75)," +
      "0 0 34px rgba(150,175,255,.38)}" +

    "@media (prefers-reduced-motion:reduce){.festive-bulb,.festive-glow{animation:none}}";
  document.head.appendChild(style);

  /* ---------------------------------------------------------------------
     1 + 2. Snow lip and Christmas lights (drawn as one svg, rebuilt on resize)
     --------------------------------------------------------------------- */

  var header = document.querySelector(".site-header");
  var garland = null;

  // A fixed list of lump sizes, so the snow looks the same on every visit.
  var LUMPS = [34, 22, 40, 28, 46, 24, 36, 30, 42, 26];
  var DEPTHS = [8, 5, 10, 6, 11, 5, 9, 7, 10, 6];

  function el(name, attrs) {
    var node = document.createElementNS(SVG_NS, name);
    for (var key in attrs) node.setAttribute(key, attrs[key]);
    return node;
  }

  function lipPath(width) {
    // Flat top, bumpy bottom edge, running the full width of the header.
    var d = "M0 0H" + width + "V3";
    var points = [], x = 0, i = 0;
    while (x < width) {
      var w = LUMPS[i % LUMPS.length];
      points.push({ x0: x, x1: Math.min(x + w, width), depth: DEPTHS[i % DEPTHS.length] });
      x += w;
      i++;
    }
    for (var p = points.length - 1; p >= 0; p--) {
      var s = points[p];
      d += "Q" + ((s.x0 + s.x1) / 2) + " " + (3 + s.depth * 2) + " " + s.x0 + " 3";
    }
    return d + "Z";
  }

  function buildGarland() {
    var width = header.clientWidth;
    var swag = width < 600 ? 56 : 84;     // distance between pins
    var sag = 13;                          // how far each swag droops
    var pinY = 7;                          // where the wire hangs from the lip

    var svg = el("svg", { viewBox: "0 0 " + width + " 44", width: width, height: 44, "aria-hidden": "true" });

    // Wire and bulbs (the snow lip is added after the wire so it covers the pins)
    var wire = "", bulbs = [], colorIndex = 0;
    for (var x = 0; x < width; x += swag) {
      var x1 = Math.min(x + swag, width + swag * 0.5);
      var cx = (x + x1) / 2, cy = pinY + sag * 2;
      wire += "M" + x + " " + pinY + "Q" + cx + " " + cy + " " + x1 + " " + pinY;

      [0.2, 0.5, 0.8].forEach(function (t) {
        var px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * x1;
        var py = (1 - t) * (1 - t) * pinY + 2 * (1 - t) * t * cy + t * t * pinY;
        bulbs.push({ x: px, y: py, color: BULB_COLORS[colorIndex % 3], phase: colorIndex % 3 });
        colorIndex++;
      });
    }
    svg.appendChild(el("path", { d: wire, fill: "none", stroke: "#2f2a55", "stroke-width": "1.3", "stroke-linecap": "round" }));

    // Snow lip, drawn over the wire
    svg.appendChild(el("path", {
      d: lipPath(width), fill: "#fff", stroke: "#b9c7f5", "stroke-width": "0.8", "stroke-linejoin": "round"
    }));

    bulbs.forEach(function (b) {
      var group = el("g", {});
      group.appendChild(el("circle", { cx: b.x, cy: b.y + 7, r: 8, fill: b.color, "class": "festive-glow t" + b.phase }));
      group.appendChild(el("rect", { x: b.x - 1.6, y: b.y - 0.5, width: 3.2, height: 3.4, rx: 0.8, fill: "#2f2a55" }));
      group.appendChild(el("ellipse", { cx: b.x, cy: b.y + 6, rx: 2.9, ry: 3.8, fill: b.color, "class": "festive-bulb t" + b.phase }));
      svg.appendChild(group);
    });

    var old = garland.querySelector("svg");
    if (old) garland.replaceChild(svg, old); else garland.appendChild(svg);
  }

  /* ---------------------------------------------------------------------
     3. Flakes landing on the lip
     --------------------------------------------------------------------- */

  function dropLandingFlake() {
    if (document.hidden || !snowIsOn() || reduceMotion.matches) return;

    var flake = document.createElement("i");
    flake.className = "festive-flake";
    flake.style.left = Math.round(Math.random() * header.clientWidth) + "px";
    flake.style.animationDuration = (1.3 + Math.random() * 0.9).toFixed(2) + "s";
    flake.style.setProperty("--festive-fall", (header.clientHeight + 2) + "px");
    flake.addEventListener("animationend", function () { flake.remove(); });
    garland.appendChild(flake);
  }

  /* ---------------------------------------------------------------------
     4. Santa hat on every DUD logo
     The hat sits across the two top points of the centre "U".
     --------------------------------------------------------------------- */

  function addSantaHats() {
    document.querySelectorAll('svg[viewBox="0 0 100 72"]').forEach(function (logo) {
      if (logo.classList.contains("has-santa-hat")) return;

      var hat = el("g", { "class": "santa-hat", "aria-hidden": "true" });
      // red cone, bending to the right
      hat.appendChild(el("path", {
        d: "M32 -3Q36 -17 56 -21Q64 -23 71 -29Q73 -14 68 -3Z",
        fill: "#e8334a", stroke: "#b81f36", "stroke-width": "0.6", "stroke-linejoin": "round"
      }));
      // white fur trim across both horns
      hat.appendChild(el("rect", {
        x: 28, y: -6.5, width: 44, height: 8, rx: 4, fill: "#fff", stroke: "#b9c7f5", "stroke-width": "0.6"
      }));
      // pompom
      hat.appendChild(el("circle", { cx: 71, cy: -29.5, r: 4.6, fill: "#fff", stroke: "#b9c7f5", "stroke-width": "0.6" }));

      logo.appendChild(hat);
      logo.classList.add("has-santa-hat");
    });
  }

  /* ---------------------------------------------------------------------
     Go
     --------------------------------------------------------------------- */

  function init() {
    addSantaHats();

    if (header) {
      garland = document.createElement("div");
      garland.className = "festive-garland";
      garland.setAttribute("aria-hidden", "true");
      header.appendChild(garland);
      buildGarland();

      var resizeTimer = 0;
      window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildGarland, 150);
      });

      setInterval(dropLandingFlake, 650);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ===== festive-pro.js ===== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SPARKLE_COLORS = ["#ffffff", "#a99bff", "#4ee3a4", "#ff7ab8", "#ffd978"];

  var SNOW_EDGE = "M0 8Q6 5 16 9Q24 5 32 9Q40 15 48 10Q56 6 62 10Q72 17 80 10Q88 6 94 11Q102 17 110 11Q118 8 124 12Q134 19 140 11Q146 7 150 8";
  var SNOW_TILE =
    "data:image/svg+xml," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="20" viewBox="0 0 150 20">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cddbff"/></linearGradient></defs>' +
      '<path d="' + SNOW_EDGE + 'V0H0Z" fill="url(#g)"/>' +
      '<path d="' + SNOW_EDGE + '" fill="none" stroke="#a9bcf0" stroke-width="1.1" stroke-linejoin="round"/></svg>'
    );

  var css =
    ".hero{position:relative}" +
    ".hero>.container{position:relative;z-index:1}" +
    ".fp-aurora{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}" +
    ".fp-aurora i{position:absolute;border-radius:50%;filter:blur(70px);mix-blend-mode:screen;opacity:.5;width:min(60vw,820px);height:min(34vw,460px);animation:fp-drift 20s ease-in-out infinite alternate}" +
    ".fp-aurora i:nth-child(1){left:-12%;top:-18%;background:radial-gradient(closest-side,rgba(78,227,164,.55),transparent)}" +
    ".fp-aurora i:nth-child(2){right:-10%;top:-12%;background:radial-gradient(closest-side,rgba(117,102,247,.75),transparent);animation-duration:24s;animation-delay:-6s}" +
    ".fp-aurora i:nth-child(3){left:28%;bottom:-26%;background:radial-gradient(closest-side,rgba(255,122,184,.38),transparent);animation-duration:28s;animation-delay:-12s}" +
    "@keyframes fp-drift{0%{transform:translate3d(-4%,0,0) scale(1)}50%{transform:translate3d(6%,8%,0) scale(1.15)}100%{transform:translate3d(-2%,-6%,0) scale(.95)}}" +
    ".fp-star{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;opacity:.2;animation:fp-twinkle 3s ease-in-out infinite}" +
    "@keyframes fp-twinkle{0%,100%{opacity:.12;transform:scale(.8)}50%{opacity:.95;transform:scale(1.6)}}" +

    ".festive-garland svg>path:first-of-type,.festive-garland svg>g{transition:opacity .5s}" +
    ".fp-scrolled .festive-garland svg>path:first-of-type,.fp-scrolled .festive-garland svg>g{opacity:0}" +

    ".project-card{position:relative}" +
    ".fp-cardsnow{position:absolute;left:0;right:0;top:0;height:20px;z-index:2;pointer-events:none;background:url(\"" + SNOW_TILE + "\") repeat-x 0 0/150px 20px;filter:drop-shadow(0 1px 1px rgba(110,130,210,.28))}" +

    ".fp-sparkle{position:fixed;left:0;top:0;width:12px;height:12px;pointer-events:none;z-index:10001;margin:-6px 0 0 -6px;animation:fp-spark .85s ease-out forwards}" +
    ".fp-sparkle svg{display:block;width:100%;height:100%}" +
    "@keyframes fp-spark{0%{opacity:1;transform:translate(var(--x),var(--y)) scale(.4) rotate(0)}100%{opacity:0;transform:translate(calc(var(--x) + var(--dx)),calc(var(--y) + var(--dy))) scale(1.1) rotate(120deg)}}" +

    ".hero h1 em{background:linear-gradient(100deg,#a99bff 0%,#ffffff 25%,#7566f7 50%,#4ee3a4 75%,#a99bff 100%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:fp-shimmer 7s linear infinite}" +
    "@keyframes fp-shimmer{to{background-position:-260% 0}}" +

    ".hero .btn--primary,.cta-band .btn--light{animation:fp-pulse 2.6s ease-out infinite}" +
    "@keyframes fp-pulse{0%{box-shadow:0 0 0 0 rgba(169,155,255,.55)}70%,100%{box-shadow:0 0 0 14px rgba(169,155,255,0)}}" +

    ".fp-reveal{opacity:0;translate:0 26px;transition:opacity .7s ease,translate .7s ease,transform .3s,box-shadow .3s,background .3s}" +
    ".fp-reveal.fp-in{opacity:1;translate:0 0}" +

    "@media (prefers-reduced-motion:reduce){.fp-aurora i,.fp-star,.hero h1 em,.hero .btn--primary,.cta-band .btn--light{animation:none}.fp-reveal{opacity:1;translate:none}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var header = document.querySelector(".site-header");

  /* 1. Aurora and stars */
  function addAurora() {
    document.querySelectorAll(".hero").forEach(function (hero) {
      if (hero.querySelector(".fp-aurora")) return;
      var aurora = document.createElement("div");
      aurora.className = "fp-aurora";
      aurora.setAttribute("aria-hidden", "true");
      aurora.innerHTML = "<i></i><i></i><i></i>";
      for (var s = 0; s < 34; s++) {
        var star = document.createElement("span");
        star.className = "fp-star";
        star.style.left = (Math.random() * 100).toFixed(1) + "%";
        star.style.top = (Math.random() * 100).toFixed(1) + "%";
        star.style.animationDelay = (-Math.random() * 3).toFixed(2) + "s";
        star.style.animationDuration = (2.2 + Math.random() * 3).toFixed(2) + "s";
        aurora.appendChild(star);
      }
      hero.insertBefore(aurora, hero.firstChild);
    });
  }

  /* 2. Snow on top of cards */
  function addCardSnow() {
    document.querySelectorAll(".service-card, .project-card").forEach(function (card) {
      if (card.querySelector(".fp-cardsnow")) return;
      var snow = document.createElement("span");
      snow.className = "fp-cardsnow";
      snow.setAttribute("aria-hidden", "true");
      card.appendChild(snow);
    });
  }

  /* 3. Sparkle trail (mouse devices only) */
  function addSparkleTrail() {
    if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var lastTime = 0;

    document.addEventListener("mousemove", function (event) {
      var now = performance.now();
      if (now - lastTime < 45) return;
      lastTime = now;

      var color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
      var spark = document.createElement("span");
      spark.className = "fp-sparkle";
      spark.style.setProperty("--x", event.clientX + "px");
      spark.style.setProperty("--y", event.clientY + "px");
      spark.style.setProperty("--dx", (Math.random() * 30 - 15).toFixed(0) + "px");
      spark.style.setProperty("--dy", (10 + Math.random() * 24).toFixed(0) + "px");
      spark.innerHTML = '<svg viewBox="0 0 24 24"><path fill="' + color + '" d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z"/></svg>';
      spark.addEventListener("animationend", function () { spark.remove(); });
      document.body.appendChild(spark);
    }, { passive: true });
  }

  /* 4. Soft reveal on scroll */
  function addScrollReveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    var targets = document.querySelectorAll(".service-card, .project-card, .process-step");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("fp-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    targets.forEach(function (target, index) {
      var box = target.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) return;
      target.classList.add("fp-reveal");
      target.style.transitionDelay = ((index % 3) * 0.08).toFixed(2) + "s, " + ((index % 3) * 0.08).toFixed(2) + "s, 0s, 0s, 0s";
      observer.observe(target);
    });
  }

  /* 5. Fade the Christmas lights while reading further down the page */
  function watchScroll() {
    if (!header) return;
    var ticking = false;
    function update() {
      header.classList.toggle("fp-scrolled", window.scrollY > 140);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function init() {
    watchScroll();
    addAurora();
    addCardSnow();
    addSparkleTrail();
    addScrollReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ===== birthday.js ===== */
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

