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
    "M-0.5 26.2Q-3.6 21.4 -2.8 20.3L19.9 5.9Q21.1 5.6 24.2 10.5Q25 17.1 19.3 13.6Q18.1 17.2 14.3 16.8Q16.2 25.1 9.4 19.9Q8.4 23.9 4.4 23.1Q5.4 30 -0.5 26.2Z",
    "M75.8 10.5Q78.9 5.6 80.1 5.9L102.8 20.3Q103.6 21.4 100.5 26.2Q94.6 30 95.6 23.1Q91.6 23.9 90.6 19.9Q83.8 25.1 85.7 16.8Q81.9 17.2 80.7 13.6Q75 17.1 75.8 10.5Z",
    "M27.6 6.2Q25 1.1 25.9 0.2L34.2 -4Q35.5 -4.2 38.1 1Q38.3 8 32.8 3.6Q32.1 8.9 27.6 6.2Z",
    "M61.9 1Q64.5 -4.2 65.8 -4L74.1 0.2Q75 1.1 72.4 6.2Q67.9 8.9 67.2 3.6Q61.7 8 61.9 1Z"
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
    ".snow-cap{fill:#fff;stroke:#a9b8f0;stroke-width:.5;stroke-linejoin:round;" +
      "filter:drop-shadow(0 0 1.2px rgba(255,255,255,.55))}" +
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

  function addSnowCaps() {
    var logos = document.querySelectorAll('svg[viewBox="0 0 100 72"]');

    logos.forEach(function (logo) {
      if (logo.classList.contains("has-snow-cap")) return;

      var group = document.createElementNS(SVG_NS, "g");
      group.setAttribute("class", "snow-cap");
      group.setAttribute("aria-hidden", "true");

      CAP_PATHS.forEach(function (d) {
        var piece = document.createElementNS(SVG_NS, "path");
        piece.setAttribute("d", d);
        group.appendChild(piece);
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
