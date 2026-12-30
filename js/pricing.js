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
        tag: "Systems, e-commerce and web apps","Graphic Designing" and "AI video generation"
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
