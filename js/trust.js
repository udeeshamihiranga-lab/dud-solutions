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
/* DUD Solutions - Pricing packages section (3 cards + trust strip).
   Sits under the "Why clients trust us" section (or above the call-to-action band).
   >>> Edit the CONFIG block: the prices below are PLACEHOLDERS, set your real starting prices. <<< */
(function () {
  "use strict";

  var CONFIG = {
    eyebrow: "Packages",
    title: "Simple, honest pricing",
    sub: "Starting prices in LKR. We confirm your final quote after a free consultation, so there are never surprises.",
    currency: "LKR",
    plans: [
      {
        name: "Starter",
        tag: "Perfect for a first online presence",
        from: "5000",
        popular: false,
        features: [
          "1-page modern website",
          "Mobile friendly design",
          "Contact form and WhatsApp button",
          "Basic SEO setup",
          "1 round of changes"
        ],
        cta: "Get Starter",
        link: "contact.html?package=starter"
      },
      {
        name: "Business",
        tag: "Our most chosen package",
        from: "10,000",
        popular: true,
        features: [
          "Up to 5 pages",
          "Custom design with your branding",
          "Contact form, map and social links",
          "SEO setup and speed optimisation",
          "3 rounds of changes",
          "1 month free support"
        ],
        cta: "Get Business",
        link: "contact.html?package=business"
      },
      {
        name: "Custom",
        tag: "Systems, e-commerce and web apps","Graphic Designing and AI Video Development"
        from: null,
        popular: false,
        features: [
          "Online store with payments",
          "POS, booking or inventory systems",
          "Admin dashboard",
          "Branding, UI/UX and digital marketing",
          "Priority support"
        ],
        cta: "Request a quote",
        link: "contact.html?package=custom"
      }
    ],
    trust: [
      ["50 / 50 payment", "Pay half to start, half when we finish."],
      ["Free consultation", "Tell us your idea, we advise you at no cost."],
      ["Free design preview", "See a preview of your design before you commit."],
      ["Support after launch", "We stay with you after your site goes live."]
    ],
    note: "Prices are starting prices and depend on the pages, features and content you need."
  };

  var anchor = document.querySelector(".tr-section");
  var host = anchor ? anchor.nextSibling : (document.querySelector(".cta-band") || document.querySelector("footer"));
  var parent = anchor ? anchor.parentNode : (host && host.parentNode);
  if (!parent || document.querySelector(".pr-section")) return;

  var css =
    ".pr-section{position:relative}" +
    ".pr-head{text-align:center;max-width:680px;margin:0 auto 46px}" +
    ".pr-head .eyebrow{justify-content:center;margin-bottom:14px}" +
    ".pr-head h2{margin:0 0 14px}" +
    ".pr-head p{margin:0;font-size:17px;line-height:1.65;color:var(--color-text-muted)}" +
    ".pr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;align-items:stretch;max-width:1100px;margin:0 auto}" +
    ".pr-card{position:relative;display:flex;flex-direction:column;padding:34px 28px 28px;border-radius:24px;background:var(--color-card);border:1px solid var(--color-border);" +
      "transition:transform .3s,box-shadow .3s,border-color .3s}" +
    ".pr-card:hover{transform:translateY(-6px);box-shadow:0 22px 48px rgba(117,102,247,.2);border-color:var(--color-violet)}" +
    ".pr-card.pop{border:2px solid transparent;background:linear-gradient(var(--color-card),var(--color-card)) padding-box,linear-gradient(135deg,var(--color-violet),#4fd1c5) border-box;" +
      "box-shadow:0 22px 52px rgba(117,102,247,.26);transform:translateY(-10px)}" +
    ".pr-card.pop:hover{transform:translateY(-14px)}" +
    ".pr-pop{position:absolute;top:-14px;left:50%;transform:translateX(-50%);padding:6px 16px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;" +
      "color:#fff;background:linear-gradient(100deg,var(--color-violet),#5a4be0);white-space:nowrap;box-shadow:0 8px 20px rgba(117,102,247,.4)}" +
    ".pr-name{margin:0 0 4px;font-size:22px;font-weight:700;color:var(--color-text)}" +
    ".pr-tag{margin:0 0 22px;font-size:14px;color:var(--color-text-muted)}" +
    ".pr-price{margin:0 0 6px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;color:var(--color-text)}" +
    ".pr-price small{font-size:13px;color:var(--color-text-muted);font-weight:500}" +
    ".pr-price b{font-size:40px;line-height:1;font-weight:700;letter-spacing:-.01em}" +
    ".pr-price em{font-style:normal;font-size:15px;font-weight:600;color:var(--color-text-muted)}" +
    ".pr-price.talk b{font-size:30px}" +
    ".pr-line{height:1px;margin:22px 0;background:var(--color-border)}" +
    ".pr-feat{list-style:none;margin:0 0 28px;padding:0;display:grid;gap:12px;flex:1}" +
    ".pr-feat li{display:flex;gap:11px;align-items:flex-start;font-size:15px;line-height:1.45;color:var(--color-text)}" +
    ".pr-feat svg{flex:0 0 20px;width:20px;height:20px;margin-top:1px;padding:3px;box-sizing:border-box;border-radius:50%;fill:none;stroke:#fff;stroke-width:3;" +
      "stroke-linecap:round;stroke-linejoin:round;background:var(--color-violet)}" +
    ".pr-card .btn{width:100%;justify-content:center;text-align:center}" +
    ".pr-card .btn--outline{color:var(--color-text);background:transparent;border:1.5px solid var(--color-violet)}" +
    ".pr-card .btn--outline:hover{color:#fff;background:var(--color-violet)}" +
    ".pr-trust{max-width:1100px;margin:46px auto 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}" +
    ".pr-t{padding:18px 18px;border-radius:16px;background:var(--color-tint);border:1px solid var(--color-border)}" +
    ".pr-t strong{display:flex;align-items:center;gap:9px;margin-bottom:5px;font-size:15px;color:var(--color-text)}" +
    ".pr-t strong svg{flex:0 0 18px;width:18px;height:18px;fill:none;stroke:var(--color-violet);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}" +
    ".pr-t span{display:block;font-size:13.5px;line-height:1.5;color:var(--color-text-muted)}" +
    ".pr-note{margin:22px auto 0;text-align:center;font-size:13.5px;color:var(--color-text-muted)}" +
    ".pr-rv{opacity:0;transform:translateY(28px);transition:opacity .8s ease,transform .8s cubic-bezier(.2,.8,.2,1)}" +
    ".pr-rv.pr-in{opacity:1;transform:none}" +
    ".pr-card.pr-rv.pop.pr-in{transform:translateY(-10px)}" +
    ".pr-rv.d1{transition-delay:.12s}.pr-rv.d2{transition-delay:.24s}" +
    "@media (max-width:960px){.pr-grid{grid-template-columns:1fr;max-width:460px}.pr-card.pop,.pr-card.pr-rv.pop.pr-in{transform:none}.pr-card.pop:hover{transform:translateY(-6px)}" +
      ".pr-trust{grid-template-columns:repeat(2,minmax(0,1fr))}}" +
    "@media (max-width:520px){.pr-trust{grid-template-columns:1fr}.pr-price b{font-size:36px}}" +
    "@media (prefers-reduced-motion:reduce){.pr-rv{opacity:1;transform:none;transition:none}.pr-card{transition:none}}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var ARROW = '<svg class="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  var cards = CONFIG.plans.map(function (p, i) {
    var price = p.from
      ? '<div class="pr-price"><small>from</small><b>' + esc(p.from) + "</b><em>" + esc(CONFIG.currency) + "</em></div>"
      : '<div class="pr-price talk"><b>Custom quote</b></div>';
    return '<article class="pr-card pr-rv d' + i + (p.popular ? " pop" : "") + '">' +
      (p.popular ? '<div class="pr-pop">Most popular</div>' : "") +
      '<h3 class="pr-name">' + esc(p.name) + '</h3><p class="pr-tag">' + esc(p.tag) + "</p>" + price +
      '<div class="pr-line"></div><ul class="pr-feat">' +
      p.features.map(function (f) { return "<li>" + CHECK + "<span>" + esc(f) + "</span></li>"; }).join("") + "</ul>" +
      '<a class="btn ' + (p.popular ? "btn--primary" : "btn--outline") + '" href="' + esc(p.link) + '">' + esc(p.cta) + " " + ARROW + "</a></article>";
  }).join("");

  var trust = CONFIG.trust.map(function (t) {
    return '<div class="pr-t pr-rv"><strong>' + CHECK.replace("<svg ", '<svg ') + esc(t[0]) + "</strong><span>" + esc(t[1]) + "</span></div>";
  }).join("");

  var section = document.createElement("section");
  section.className = "pr-section";
  section.setAttribute("aria-label", "Pricing packages");
  section.innerHTML =
    '<div class="container">' +
      '<div class="pr-head"><div class="eyebrow pr-rv">' + esc(CONFIG.eyebrow) + '</div><h2 class="pr-rv d1">' + esc(CONFIG.title) + '</h2><p class="pr-rv d1">' + esc(CONFIG.sub) + "</p></div>" +
      '<div class="pr-grid">' + cards + "</div>" +
      '<div class="pr-trust">' + trust + "</div>" +
      '<p class="pr-note pr-rv">' + esc(CONFIG.note) + "</p>" +
    "</div>";
  parent.insertBefore(section, host);

  /* scroll reveal */
  var items = section.querySelectorAll(".pr-rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("pr-in"); io.unobserve(e.target); } });
    }, { threshold: .12 });
    items.forEach(function (n) { io.observe(n); });
  } else items.forEach(function (n) { n.classList.add("pr-in"); });
})();
