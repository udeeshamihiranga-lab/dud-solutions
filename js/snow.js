(function () {
  "use strict";

  var SNOW = {
    maxFlakes: 140,
    flakesPer100kPx: 7,
    minSize: 1.2,
    maxSize: 3.6,
    minSpeed: 28,
    maxSpeed: 85,
    wind: 14
  };

  var STORAGE_KEY = "dud-snow";

  var CAP_PATHS = [
    "M-0.7 27Q-5.1 20 -4.5 18.8L19.2 3.7Q20.6 3.7 25 10.7Q27 19.4 19.9 13.9Q19.3 18.6 14.8 17.2Q18.2 28.3 9.6 20.5Q9.2 25.5 4.5 23.8Q6.6 32.8 -0.7 27Z",
    "M75 10.7Q79.4 3.7 80.8 3.7L104.5 18.8Q105.1 20 100.7 27Q93.4 32.8 95.5 23.8Q90.8 25.5 90.4 20.5Q81.8 28.3 85.2 17.2Q80.7 18.6 80.1 13.9Q73 19.4 75 10.7Z",
    "M27.3 7Q23.6 -0.3 24.4 -1.4L33.9 -6.1Q35.2 -6 38.9 1.3Q40.1 10.9 33.1 4.1Q33 11.3 27.3 7Z",
    "M61.1 1.3Q64.8 -6 66.1 -6.1L75.6 -1.4Q76.4 -0.3 72.7 7Q67 11.3 66.9 4.1Q59.9 10.9 61.1 1.3Z"
  ];

  var SVG_NS = "http://www.w3.org/2000/svg";

  function readSetting() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (error) { return null; }
  }

  function saveSetting(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch (error) {}
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var snowOn = readSetting() === null ? !reduceMotion.matches : readSetting() === "on";

  /* CSS */
  var style = document.createElement("style");
  style.textContent =
    ".snow-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999}" +
    ".snow-canvas[hidden]{display:none}" +
    "svg.has-snow-cap{overflow:visible}" +
    ".santa-hat{display:none}" +
    ".xmas-hat{stroke:none;filter:drop-shadow(0 1px 1.2px rgba(0,0,0,.35));animation:xmas-bob 3.4s ease-in-out infinite;" +
      "transform-origin:50px -4px}" +
    ".xmas-pom{animation:xmas-pom 2.4s ease-in-out infinite alternate;transform-origin:80px -22px}" +
    "@keyframes xmas-bob{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.4deg)}}" +
    "@keyframes xmas-pom{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}" +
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
    "@media (prefers-reduced-motion:reduce){.snow-sparkle,.snow-drip,.xmas-hat,.xmas-pom{animation:none}" +
      ".snow-sparkle{opacity:.9}.snow-drip{display:none}}" +
    ".snow-toggle{position:fixed;left:16px;bottom:16px;z-index:10000;width:44px;height:44px;" +
      "display:grid;place-items:center;border-radius:50%;border:1px solid rgba(169,155,255,.45);" +
      "background:rgba(15,12,34,.82);color:#fff;font-size:20px;line-height:1;cursor:pointer;" +
      "backdrop-filter:blur(8px);transition:transform .2s,opacity .2s}" +
    ".snow-toggle:hover{transform:scale(1.08)}" +
    ".snow-toggle:focus-visible{outline:2px solid #a99bff;outline-offset:3px}" +
    ".snow-toggle[aria-pressed=false]{opacity:.6}";
  document.head.appendChild(style);

  /* Snow caps + Christmas cap on every DUD logo */
  function icicle(x, y, w, len) {
    return "M" + (x - w / 2) + " " + y + "Q" + (x - w / 4) + " " + (y + len * 0.6) + " " + x + " " + (y + len) +
           "Q" + (x + w / 4) + " " + (y + len * 0.6) + " " + (x + w / 2) + " " + y + "Z";
  }

  function sparkle(x, y, r) {
    return "M" + x + " " + (y - r) + "Q" + x + " " + y + " " + (x + r) + " " + y +
           "Q" + x + " " + y + " " + x + " " + (y + r) + "Q" + x + " " + y + " " + (x - r) + " " + y +
           "Q" + x + " " + y + " " + x + " " + (y - r) + "Z";
  }

  var ICICLES = [
    icicle(6.8, 21.6, 3.2, 9),   icicle(14.5, 16.8, 3.2, 8),   icicle(22.4, 11.6, 3, 7),
    icicle(93.2, 21.6, 3.2, 9),  icicle(85.5, 16.8, 3.2, 8),   icicle(77.6, 11.6, 3, 7),
    icicle(30.4, 6.6, 2.8, 8),   icicle(69.6, 6.6, 2.8, 8)
  ];

  var SPARKLES = [
    [-9, 10, 4.2, 0], [109, 8, 3.4, 0.9], [20, -26, 2.6, 0.5], [68, -42, 3.2, 1.4]
  ];

  // true = Christmas cap on the logo. false = snow caps only.
  var CHRISTMAS_HAT = true;

  var DRIPS = [[6.8, 30.6, 0.4], [93.2, 30.6, 2.2]];

  function furTrim(group, add) {
    add("M27 -9H73Q78.5 -9 78.5 -3.5Q78.5 2 73 2H27Q21.5 2 21.5 -3.5Q21.5 -9 27 -9Z", "xmas-fur");
    for (var i = 0; i < 7; i++) {
      var x = 25.5 + i * 8.2;
      add("M" + (x - 4.2) + " -8.4A4.2 4.2 0 0 1 " + (x + 4.2) + " -8.4Z", "xmas-fur");
      add("M" + (x - 4.2) + " 1.4A4.2 4.2 0 0 0 " + (x + 4.2) + " 1.4Z", "xmas-fur");
    }
  }

  var gradientCount = 0;

  function addSnowCaps() {
    var logos = document.querySelectorAll('svg[viewBox="0 0 100 72"]');

    logos.forEach(function (logo) {
      if (logo.classList.contains("has-snow-cap")) return;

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

      var red = document.createElementNS(SVG_NS, "linearGradient");
      red.setAttribute("id", gradientId + "r");
      red.setAttribute("x1", "0"); red.setAttribute("y1", "0");
      red.setAttribute("x2", "1"); red.setAttribute("y2", "1");
      [["0", "#ff5b70"], ["1", "#c41e3a"]].forEach(function (stop) {
        var node = document.createElementNS(SVG_NS, "stop");
        node.setAttribute("offset", stop[0]);
        node.setAttribute("stop-color", stop[1]);
        red.appendChild(node);
      });
      defs.appendChild(red);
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

      ICICLES.forEach(function (d, index) {
        if (CHRISTMAS_HAT && index >= 6) return;
        add(d, "snow-icicle");
      });
      CAP_PATHS.forEach(function (d, index) {
        if (CHRISTMAS_HAT && index >= 2) return;
        add(d, null, { fill: "url(#" + gradientId + ")" });
      });

      if (CHRISTMAS_HAT) {
        var hat = document.createElementNS(SVG_NS, "g");
        hat.setAttribute("class", "xmas-hat");

        function addHat(d, className, extra) {
          var piece = document.createElementNS(SVG_NS, "path");
          piece.setAttribute("d", d);
          if (className) piece.setAttribute("class", className);
          if (extra) for (var key in extra) piece.setAttribute(key, extra[key]);
          hat.appendChild(piece);
          return piece;
        }

        addHat("M28 -7C29 -23 42 -35 58 -34C72 -33 82 -26 87 -14C79 -19 73 -16 72 -7Z", null, { fill: "url(#" + gradientId + "r)" });
        addHat("M72 -7C73 -15 79 -19 87 -14C80 -13 76 -9 75 -7Z", null, { fill: "#a5162f", opacity: ".55" });
        addHat("M33 -12C35 -23 44 -31 55 -31", null, { fill: "none", stroke: "#ff8a9a", "stroke-width": "1.6", "stroke-linecap": "round", opacity: ".7" });

        furTrim(hat, function (d, className) { return addHat(d, className, { fill: "#fff" }); });
        addHat("M23 -1Q50 5 77 -1", null, { fill: "none", stroke: "#cdd9f7", "stroke-width": "1.2", opacity: ".8" });

        var pom = document.createElementNS(SVG_NS, "g");
        pom.setAttribute("class", "xmas-pom");
        [[87, -13, 5.6], [83.6, -15.4, 3.2], [90, -10.6, 3]].forEach(function (c) {
          var dot = document.createElementNS(SVG_NS, "circle");
          dot.setAttribute("cx", c[0]); dot.setAttribute("cy", c[1]); dot.setAttribute("r", c[2]);
          dot.setAttribute("fill", "#fff");
          pom.appendChild(dot);
        });
        hat.appendChild(pom);
        group.appendChild(hat);
      }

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

  /* Falling snow */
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
    var depth = (size - SNOW.minSize) / (SNOW.maxSize - SNOW.minSize);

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
    var delta = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 0.8;

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed * delta;
      f.phase += f.swaySpeed * delta;
      f.x += SNOW.wind * (f.size / SNOW.maxSize) * delta;

      var drawX = f.x + Math.sin(f.phase) * f.swayRange;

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

  /* On / off button */
  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "snow-toggle";
  toggle.textContent = "\u2744";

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

  document.addEventListener("visibilitychange", function () {
    if (!snowOn) return;
    if (document.hidden) { cancelAnimationFrame(frameId); frameId = 0; }
    else start();
  });

  window.addEventListener("resize", resize);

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
