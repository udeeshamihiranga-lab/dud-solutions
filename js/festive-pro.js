/*
 * DUD Solutions: advanced festive effects (works together with snow.js and festive.js)
 *
 *   1. Aurora lights and twinkling stars behind every hero
 *   2. Swinging Christmas baubles hanging from the header
 *   3. Snow resting on top of every service and project card
 *   4. Sparkle trail that follows the mouse (desktop only)
 *   5. Shimmering gradient on the highlighted hero word
 *   6. Glowing pulse on the main call-to-action buttons
 *   7. Cards that float in softly as you scroll
 *
 * Everything is added by this one file, including its own CSS, so a page only
 * needs:   <script src="js/festive-pro.js" defer></script>
 * Put it AFTER the festive.js line. To switch it all off, remove that one line.
 */

(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SPARKLE_COLORS = ["#ffffff", "#a99bff", "#4ee3a4", "#ff7ab8", "#ffd978"];
  var BAUBLE_COLORS = ["#e8334a", "#f3b63f", "#7566f7", "#4ee3a4", "#ff7ab8"];

  /* A tile of bumpy snow, repeated along the top edge of each card. */
  var SNOW_EDGE = "M0 8Q6 5 16 9Q24 5 32 9Q40 15 48 10Q56 6 62 10Q72 17 80 10Q88 6 94 11Q102 17 110 11Q118 8 124 12Q134 19 140 11Q146 7 150 8";
  var SNOW_TILE =
    "data:image/svg+xml," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="20" viewBox="0 0 150 20">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cddbff"/></linearGradient></defs>' +
      '<path d="' + SNOW_EDGE + 'V0H0Z" fill="url(#g)"/>' +
      '<path d="' + SNOW_EDGE + '" fill="none" stroke="#a9bcf0" stroke-width="1.1" stroke-linejoin="round"/></svg>'
    );

  /* ---------------------------------------------------------------------
     CSS
     --------------------------------------------------------------------- */

  var css =
    /* 1. aurora + stars */
    ".hero{position:relative}" +
    ".hero>.container{position:relative;z-index:1}" +
    ".fp-aurora{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}" +
    ".fp-aurora i{position:absolute;border-radius:50%;filter:blur(70px);mix-blend-mode:screen;opacity:.5;" +
      "width:min(60vw,820px);height:min(34vw,460px);animation:fp-drift 20s ease-in-out infinite alternate}" +
    ".fp-aurora i:nth-child(1){left:-12%;top:-18%;background:radial-gradient(closest-side,rgba(78,227,164,.55),transparent)}" +
    ".fp-aurora i:nth-child(2){right:-10%;top:-12%;background:radial-gradient(closest-side,rgba(117,102,247,.75),transparent);animation-duration:24s;animation-delay:-6s}" +
    ".fp-aurora i:nth-child(3){left:28%;bottom:-26%;background:radial-gradient(closest-side,rgba(255,122,184,.38),transparent);animation-duration:28s;animation-delay:-12s}" +
    "@keyframes fp-drift{0%{transform:translate3d(-4%,0,0) scale(1)}50%{transform:translate3d(6%,8%,0) scale(1.15)}100%{transform:translate3d(-2%,-6%,0) scale(.95)}}" +
    ".fp-star{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;opacity:.2;" +
      "animation:fp-twinkle 3s ease-in-out infinite}" +
    "@keyframes fp-twinkle{0%,100%{opacity:.12;transform:scale(.8)}50%{opacity:.95;transform:scale(1.6)}}" +

    /* 2. baubles */
    ".fp-baubles{position:absolute;left:0;right:0;top:100%;height:0;overflow:visible;pointer-events:none;z-index:-1}" +
    ".fp-baubles svg{display:block;overflow:visible}" +
    ".fp-bauble{animation:fp-swing 3.6s ease-in-out infinite alternate}" +
    "@keyframes fp-swing{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}" +

    /* lights and baubles fade out once you scroll past the hero (the snow lip stays) */
    ".fp-baubles,.festive-garland svg>path:first-of-type,.festive-garland svg>g{transition:opacity .5s}" +
    ".fp-scrolled .fp-baubles,.fp-scrolled .festive-garland svg>path:first-of-type,.fp-scrolled .festive-garland svg>g{opacity:0}" +

    /* 3. snow on cards */
    ".project-card{position:relative}" +
    ".fp-cardsnow{position:absolute;left:0;right:0;top:0;height:20px;z-index:2;pointer-events:none;" +
      "background:url(\"" + SNOW_TILE + "\") repeat-x 0 0/150px 20px;" +
      "filter:drop-shadow(0 1px 1px rgba(110,130,210,.28))}" +

    /* 4. sparkle trail */
    ".fp-sparkle{position:fixed;left:0;top:0;width:12px;height:12px;pointer-events:none;z-index:10001;" +
      "margin:-6px 0 0 -6px;animation:fp-spark .85s ease-out forwards}" +
    ".fp-sparkle svg{display:block;width:100%;height:100%}" +
    "@keyframes fp-spark{0%{opacity:1;transform:translate(var(--x),var(--y)) scale(.4) rotate(0)}" +
      "100%{opacity:0;transform:translate(calc(var(--x) + var(--dx)),calc(var(--y) + var(--dy))) scale(1.1) rotate(120deg)}}" +

    /* 5. shimmering hero word */
    ".hero h1 em{background:linear-gradient(100deg,#a99bff 0%,#ffffff 25%,#7566f7 50%,#4ee3a4 75%,#a99bff 100%);" +
      "background-size:260% 100%;-webkit-background-clip:text;background-clip:text;" +
      "-webkit-text-fill-color:transparent;color:transparent;animation:fp-shimmer 7s linear infinite}" +
    "@keyframes fp-shimmer{to{background-position:-260% 0}}" +

    /* 6. glowing call-to-action buttons */
    ".hero .btn--primary,.cta-band .btn--light{animation:fp-pulse 2.6s ease-out infinite}" +
    "@keyframes fp-pulse{0%{box-shadow:0 0 0 0 rgba(169,155,255,.55)}70%,100%{box-shadow:0 0 0 14px rgba(169,155,255,0)}}" +

    /* 7. soft scroll reveal (uses the separate 'translate' property so card hovers still work) */
    ".fp-reveal{opacity:0;translate:0 26px;transition:opacity .7s ease,translate .7s ease,transform .3s,box-shadow .3s,background .3s}" +
    ".fp-reveal.fp-in{opacity:1;translate:0 0}" +

    "@media (prefers-reduced-motion:reduce){" +
      ".fp-aurora i,.fp-star,.fp-bauble,.hero h1 em,.hero .btn--primary,.cta-band .btn--light{animation:none}" +
      ".fp-reveal{opacity:1;translate:none}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function el(name, attrs) {
    var node = document.createElementNS(SVG_NS, name);
    for (var key in attrs) node.setAttribute(key, attrs[key]);
    return node;
  }

  /* ---------------------------------------------------------------------
     1. Aurora and stars
     --------------------------------------------------------------------- */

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


  /* ---------------------------------------------------------------------
     4. Sparkle trail (only for devices with a real mouse)
     --------------------------------------------------------------------- */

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
      // a four-pointed star
      spark.innerHTML =
        '<svg viewBox="0 0 24 24"><path fill="' + color + '" d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z"/></svg>';
      spark.addEventListener("animationend", function () { spark.remove(); });
      document.body.appendChild(spark);
    }, { passive: true });
  }

  /* ---------------------------------------------------------------------
     7. Soft reveal on scroll
     --------------------------------------------------------------------- */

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
      // Cards already on screen are left alone, so nothing flashes at page load.
      var box = target.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) return;

      target.classList.add("fp-reveal");
      target.style.transitionDelay = ((index % 3) * 0.08).toFixed(2) + "s, " + ((index % 3) * 0.08).toFixed(2) + "s, 0s, 0s, 0s";
      observer.observe(target);
    });
  }

  /* ---------------------------------------------------------------------
     Fade the lights while reading further down the page
     --------------------------------------------------------------------- */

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

  /* ---------------------------------------------------------------------
     Go
     --------------------------------------------------------------------- */

  function init() {
    watchScroll();
    addAurora();
    addBaubles();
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
function init() {
  watchScroll();
  addAurora();
  addCardSnow();
  addSparkleTrail();
  addScrollReveal();
}
