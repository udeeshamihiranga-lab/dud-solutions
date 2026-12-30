/* DUD Solutions - "Why clients trust us" section (team photo + message + promise list + share buttons).
   Injects itself just above the call-to-action band on any page that has one. Edit the CONFIG block below. */
(function () {
  "use strict";

  var CONFIG = {
    image: "assest/dud-team.jpg",
    imageAlt: "The DUD Solutions team at work, Imagine, Create, Inspire",
    eyebrow: "Why clients trust us",
    title: "Real people. Honest work. Results you can trust.",
    message:
      "We are a small, focused team of designers and developers who treat every project as our own. " +
      "You will always know who is working on your idea, what is happening and when it will be ready, " +
      "and we stay by your side long after launch.",
    signature: "The DUD Solutions Team",
    badge: "Imagine \u00B7 Create \u00B7 Inspire",
    promises: [
      ["Clear communication", "Regular updates in plain language. No jargon, no surprises."],
      ["Honest pricing", "A clear quote upfront, with no hidden costs added later."],
      ["On-time delivery", "We agree the timeline together and we stick to it."],
      ["Support after launch", "We are only a message away when you need changes or help."]
    ],
    services: ["Graphic Design", "Web Development", "UI/UX Design", "Digital Marketing", "Creative Solutions"],
    primaryCta: ["Start a project", "contact.html"],
    shareTitle: "Know someone who needs a website or a brand?",
    shareText: "Check out DUD Solutions. Web design, development and creative solutions that turn ideas into reality: "
  };

  var anchor = document.querySelector(".cta-band") || document.querySelector("footer");
  if (!anchor || document.querySelector(".tr-section")) return;

  var css =
    ".tr-section{overflow:hidden}" +
    ".tr-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:64px;align-items:center}" +
    ".tr-fig{position:relative;margin:0}" +
    ".tr-fig::before{content:'';position:absolute;inset:-14px;border-radius:34px;z-index:0;" +
      "background:linear-gradient(135deg,var(--color-violet),#4fd1c5 55%,var(--color-violet-light));opacity:.55;filter:blur(26px)}" +
    ".tr-fig img{position:relative;z-index:1;display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:cover;border-radius:28px;" +
      "border:1px solid var(--color-border);box-shadow:0 30px 70px rgba(20,12,70,.35)}" +
    ".tr-badge{position:absolute;z-index:2;left:22px;bottom:-18px;padding:12px 20px;border-radius:999px;font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;" +
      "color:#fff;background:rgba(18,14,50,.78);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}" +
    ".tr-copy .eyebrow{margin-bottom:14px}" +
    ".tr-copy h2{margin:0 0 18px}" +
    ".tr-msg{margin:0 0 6px;font-size:18px;line-height:1.7;color:var(--color-text-muted)}" +
    ".tr-sign{margin:0 0 28px;font-weight:600;color:var(--color-text)}" +
    ".tr-sign::before{content:'';display:inline-block;width:28px;height:2px;margin-right:10px;vertical-align:middle;background:var(--color-violet)}" +
    ".tr-list{list-style:none;margin:0 0 26px;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}" +
    ".tr-item{display:flex;gap:14px;align-items:flex-start;padding:16px;border-radius:16px;background:var(--color-card);border:1px solid var(--color-border);" +
      "transition:transform .25s,box-shadow .25s,border-color .25s}" +
    ".tr-item:hover{transform:translateY(-3px);border-color:var(--color-violet);box-shadow:0 14px 30px rgba(117,102,247,.18)}" +
    ".tr-ic{flex:0 0 38px;width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(135deg,var(--color-violet),#5a4be0)}" +
    ".tr-ic svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}" +
    ".tr-item strong{display:block;font-size:15px;margin-bottom:3px;color:var(--color-text)}" +
    ".tr-item span{display:block;font-size:13.5px;line-height:1.5;color:var(--color-text-muted)}" +
    ".tr-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 28px}" +
    ".tr-chips b{font-weight:600;font-size:12.5px;padding:7px 14px;border-radius:999px;color:var(--color-text);background:var(--color-tint);border:1px solid var(--color-border)}" +
    ".tr-cta{display:flex;flex-wrap:wrap;gap:12px;align-items:center}" +
    ".tr-share{margin-top:34px;padding:22px 24px;border-radius:20px;display:flex;flex-wrap:wrap;gap:16px 24px;align-items:center;justify-content:space-between;" +
      "background:var(--color-tint);border:1px solid var(--color-border)}" +
    ".tr-share p{margin:0;font-weight:600;color:var(--color-text)}" +
    ".tr-share p small{display:block;margin-top:3px;font-weight:400;font-size:13.5px;color:var(--color-text-muted)}" +
    ".tr-btns{display:flex;gap:10px;flex-wrap:wrap}" +
    ".tr-sbtn{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:12px;cursor:pointer;font:inherit;font-size:14px;font-weight:600;border:1px solid var(--color-border);" +
      "color:var(--color-text);background:var(--color-card);transition:transform .2s,box-shadow .2s}" +
    ".tr-sbtn:hover{transform:translateY(-2px);box-shadow:0 10px 22px rgba(0,0,0,.15)}" +
    ".tr-sbtn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    ".tr-wa{background:#1fa855;border-color:#1fa855;color:#fff}" +
    ".tr-rv{opacity:0;transform:translateY(26px);transition:opacity .8s ease,transform .8s cubic-bezier(.2,.8,.2,1)}" +
    ".tr-rv.tr-in{opacity:1;transform:none}" +
    ".tr-rv.d1{transition-delay:.12s}.tr-rv.d2{transition-delay:.24s}" +
    "@media (max-width:900px){.tr-grid{grid-template-columns:1fr;gap:48px}.tr-fig{max-width:520px;margin:0 auto}}" +
    "@media (max-width:560px){.tr-list{grid-template-columns:1fr}.tr-msg{font-size:16.5px}.tr-share{padding:18px}.tr-badge{left:14px;font-size:11.5px}}" +
    "@media (prefers-reduced-motion:reduce){.tr-rv{opacity:1;transform:none;transition:none}.tr-item,.tr-sbtn{transition:none}}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var ICONS = [
    '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h6M9 14h4"/>',
    '<path d="M12 3v18"/><path d="M16.5 7.5c0-1.7-2-2.8-4.5-2.8s-4.5 1.1-4.5 3c0 4.3 9 2 9 6.3 0 1.9-2 3-4.5 3s-4.5-1.1-4.5-2.8"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>'
  ];

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var list = CONFIG.promises.map(function (p, i) {
    return '<li class="tr-item"><div class="tr-ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[i % ICONS.length] + "</svg></div>" +
           "<div><strong>" + esc(p[0]) + "</strong><span>" + esc(p[1]) + "</span></div></li>";
  }).join("");
  var chips = CONFIG.services.map(function (s) { return "<b>" + esc(s) + "</b>"; }).join("");

  var section = document.createElement("section");
  section.className = "tr-section";
  section.setAttribute("aria-label", "Why clients trust DUD Solutions");
  section.innerHTML =
    '<div class="container"><div class="tr-grid">' +
      '<figure class="tr-fig tr-rv"><img src="' + esc(CONFIG.image) + '" alt="' + esc(CONFIG.imageAlt) + '" loading="lazy" width="1000" height="1000">' +
        '<figcaption class="tr-badge">' + esc(CONFIG.badge) + "</figcaption></figure>" +
      '<div class="tr-copy">' +
        '<div class="eyebrow tr-rv">' + esc(CONFIG.eyebrow) + "</div>" +
        '<h2 class="tr-rv d1">' + esc(CONFIG.title) + "</h2>" +
        '<p class="tr-msg tr-rv d1">' + esc(CONFIG.message) + "</p>" +
        '<p class="tr-sign tr-rv d1">' + esc(CONFIG.signature) + "</p>" +
        '<ul class="tr-list">' + list + "</ul>" +
        '<div class="tr-chips tr-rv">' + chips + "</div>" +
        '<div class="tr-cta tr-rv"><a class="btn btn--primary" href="' + esc(CONFIG.primaryCta[1]) + '">' + esc(CONFIG.primaryCta[0]) +
          ' <svg class="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>' +
      "</div></div>" +
      '<div class="tr-share tr-rv"><p>' + esc(CONFIG.shareTitle) + "<small>Share DUD Solutions with them. It takes one tap.</small></p>" +
        '<div class="tr-btns">' +
          '<button class="tr-sbtn tr-wa" type="button" data-act="wa"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12z"/><path d="M9 9c.5 2.5 2.5 4.5 5 5l1.2-1.2-2-1-.8.8c-.8-.4-1.6-1.2-2-2l.8-.8-1-2z"/></svg>Share on WhatsApp</button>' +
          '<button class="tr-sbtn" type="button" data-act="copy"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg><span>Copy link</span></button>' +
        "</div></div></div>";
  anchor.parentNode.insertBefore(section, anchor);

  /* share buttons */
  var url = location.origin + "/";
  if (location.protocol === "file:") url = location.href;
  section.querySelector('[data-act="wa"]').addEventListener("click", function () {
    window.open("https://wa.me/?text=" + encodeURIComponent(CONFIG.shareText + url), "_blank", "noopener");
  });
  var copyBtn = section.querySelector('[data-act="copy"]');
  copyBtn.addEventListener("click", function () {
    var label = copyBtn.querySelector("span");
    function done() { label.textContent = "Link copied!"; setTimeout(function () { label.textContent = "Copy link"; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fallback);
    else fallback();
    function fallback() {
      var t = document.createElement("textarea"); t.value = url; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) {} t.remove();
    }
  });

  /* image missing? hide it so the layout never breaks */
  var img = section.querySelector(".tr-fig img");
  img.addEventListener("error", function () {
    section.querySelector(".tr-fig").style.display = "none";
    section.querySelector(".tr-grid").style.gridTemplateColumns = "1fr";
  });

  /* scroll reveal */
  var items = section.querySelectorAll(".tr-rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("tr-in"); io.unobserve(e.target); } });
    }, { threshold: .15 });
    items.forEach(function (n) { io.observe(n); });
  } else items.forEach(function (n) { n.classList.add("tr-in"); });
})();
