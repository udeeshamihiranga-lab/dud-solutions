/* DUD Solutions - WhatsApp chat button + "Request a free quote" form.
   The quote form builds a ready-to-send WhatsApp message (and an email option). No server needed.
   Pricing buttons (links containing ?package=...) open the form with that package pre-selected.
   >>> Edit the CONFIG block below. <<< */
(function () {
  "use strict";

  var CONFIG = {
    whatsapp: "94722719887",              /* international format, no + or spaces */
    whatsappDisplay: "+94 72 271 9887",
    email: "solutiondud@gmail.com",
    brand: "DUD Solutions",
    greeting: "Hi! \uD83D\uDC4B How can we help you today?",
    hello: "Hello DUD Solutions! I would like to chat about a project.",
    businessTypes: ["Restaurant / Cafe", "Salon / Beauty", "Shop / Retail", "Clinic / Health", "Education / Classes", "Company / Corporate", "Personal / Portfolio", "Other"],
    services: ["Website", "Online store", "Logo / Branding", "Graphic Design", "UI/UX Design", "Digital Marketing", "POS / Business system"],
    packages: ["Starter", "Business", "Custom", "Not sure yet"]
  };

  if (document.querySelector(".qt-fab")) return;

  var css =
    ".qt-fab{position:fixed;right:16px;bottom:16px;z-index:9998;width:58px;height:58px;border:0;border-radius:50%;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;" +
      "background:linear-gradient(135deg,#25d366,#128c7e);box-shadow:0 10px 26px rgba(18,140,126,.5);transition:transform .2s}" +
    ".qt-fab:hover{transform:scale(1.08)}" +
    ".qt-fab svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}" +
    ".qt-fab::before{content:'';position:absolute;inset:0;border-radius:50%;border:2px solid #25d366;animation:qt-ring 2.4s ease-out infinite}" +
    "@keyframes qt-ring{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.7);opacity:0}}" +
    ".qt-panel{position:fixed;right:16px;bottom:86px;z-index:9998;width:310px;max-width:calc(100vw - 32px);border-radius:20px;overflow:hidden;color:var(--color-text);" +
      "background:var(--color-card);border:1px solid var(--color-border);box-shadow:0 24px 60px rgba(0,0,0,.35);opacity:0;visibility:hidden;transform:translateY(12px) scale(.97);transform-origin:100% 100%;" +
      "transition:opacity .25s,transform .25s,visibility .25s}" +
    ".qt-panel.open{opacity:1;visibility:visible;transform:none}" +
    ".qt-ph{display:flex;align-items:center;gap:12px;padding:16px 18px;color:#fff;background:linear-gradient(135deg,#128c7e,#25d366)}" +
    ".qt-ph img{width:40px;height:auto;flex:0 0 40px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.25))}" +
    ".qt-ph strong{display:block;font-size:15px}.qt-ph span{display:block;font-size:12.5px;opacity:.9}" +
    ".qt-pb{padding:18px}" +
    ".qt-bubble{display:inline-block;padding:11px 14px;border-radius:4px 16px 16px 16px;font-size:14.5px;line-height:1.45;background:var(--color-tint);color:var(--color-text);margin-bottom:16px}" +
    ".qt-act{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;padding:13px 16px;margin-top:10px;border-radius:12px;cursor:pointer;font:inherit;font-size:14.5px;font-weight:700;text-decoration:none;border:0}" +
    ".qt-wa{color:#fff;background:#1fa855}" +
    ".qt-qt{color:var(--color-text);background:transparent;border:1.5px solid var(--color-violet)}" +
    ".qt-qt:hover{color:#fff;background:var(--color-violet)}" +
    ".qt-num{margin-top:12px;text-align:center;font-size:12.5px;color:var(--color-text-muted)}" +

    ".qt-modal{position:fixed;inset:0;z-index:100002;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,6,28,.72);" +
      "backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}" +
    ".qt-modal.open{opacity:1;visibility:visible}" +
    ".qt-box{position:relative;width:100%;max-width:560px;max-height:100%;overflow:auto;padding:30px 28px 26px;border-radius:24px;color:var(--color-text);background:var(--color-card);" +
      "border:1px solid var(--color-border);box-shadow:0 30px 80px rgba(0,0,0,.5);transform:translateY(16px) scale(.97);transition:transform .35s cubic-bezier(.2,.9,.2,1)}" +
    ".qt-modal.open .qt-box{transform:none}" +
    ".qt-box h3{margin:0 0 4px;font-size:24px}" +
    ".qt-box>p{margin:0 0 20px;font-size:14.5px;color:var(--color-text-muted);line-height:1.5}" +
    ".qt-x{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:20px;line-height:1;color:var(--color-text);background:var(--color-tint);border:1px solid var(--color-border)}" +
    ".qt-f{margin-bottom:16px}" +
    ".qt-f label,.qt-f .qt-l{display:block;margin-bottom:7px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--color-violet)}" +
    ".qt-f input,.qt-f select,.qt-f textarea{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;font:inherit;font-size:15px;color:var(--color-text);background:var(--color-surface,var(--color-tint));border:1px solid var(--color-border);outline:0}" +
    ".qt-f textarea{min-height:84px;resize:vertical}" +
    ".qt-f input:focus,.qt-f select:focus,.qt-f textarea:focus{border-color:var(--color-violet);box-shadow:0 0 0 3px rgba(117,102,247,.22)}" +
    ".qt-f.err input{border-color:#e5484d}" +
    ".qt-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}" +
    ".qt-chips{display:flex;flex-wrap:wrap;gap:8px}" +
    ".qt-chip{padding:8px 14px;border-radius:999px;cursor:pointer;font:inherit;font-size:13px;font-weight:600;color:var(--color-text);background:var(--color-tint);border:1px solid var(--color-border)}" +
    ".qt-chip[aria-pressed=true]{color:#fff;background:var(--color-violet);border-color:var(--color-violet)}" +
    ".qt-send{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:6px;padding:15px 18px;border:0;border-radius:14px;cursor:pointer;font:inherit;font-size:16px;font-weight:700;color:#fff;background:#1fa855}" +
    ".qt-send:hover{filter:brightness(1.08)}" +
    ".qt-mail{display:block;width:100%;margin-top:10px;padding:12px;border-radius:12px;cursor:pointer;font:inherit;font-size:14px;font-weight:600;color:var(--color-text);background:transparent;border:1px solid var(--color-border)}" +
    ".qt-note{margin:14px 0 0;text-align:center;font-size:12.5px;color:var(--color-text-muted)}" +
    "@media (max-width:520px){.qt-two{grid-template-columns:1fr}.qt-box{padding:26px 18px 20px}.qt-panel{bottom:84px}}" +
    "@media (prefers-reduced-motion:reduce){.qt-fab::before{animation:none}.qt-panel,.qt-box,.qt-modal{transition:none}}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12z"/><path d="M9 8.5c.4 2.7 2.8 5.1 5.5 5.5l1.3-1.3-2.1-1.1-.9.9c-.9-.4-1.8-1.3-2.2-2.2l.9-.9-1.1-2.1z"/></svg>';

  /* ---------- floating button + panel ---------- */
  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "qt-fab"; fab.setAttribute("aria-label", "Chat with us on WhatsApp"); fab.setAttribute("aria-expanded", "false");
  fab.innerHTML = WA_ICON;

  var panel = document.createElement("div");
  panel.className = "qt-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Chat with " + CONFIG.brand);
  panel.innerHTML =
    '<div class="qt-ph"><img src="assest/logo.svg" alt=""><div><strong>' + esc(CONFIG.brand) + "</strong><span>Chat with us on WhatsApp</span></div></div>" +
    '<div class="qt-pb"><div class="qt-bubble">' + esc(CONFIG.greeting) + "</div>" +
    '<a class="qt-act qt-wa" target="_blank" rel="noopener" href="https://wa.me/' + CONFIG.whatsapp + "?text=" + encodeURIComponent(CONFIG.hello) + '">' + WA_ICON.replace("<svg ", '<svg style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2" ') + "Chat on WhatsApp</a>" +
    '<button class="qt-act qt-qt" type="button" data-qt="open">Request a free quote</button>' +
    '<div class="qt-num">' + esc(CONFIG.whatsappDisplay) + "</div></div>";

  document.body.appendChild(panel);
  document.body.appendChild(fab);

  function togglePanel(force) {
    var open = typeof force === "boolean" ? force : !panel.classList.contains("open");
    panel.classList.toggle("open", open); fab.setAttribute("aria-expanded", open ? "true" : "false");
  }
  fab.addEventListener("click", function () { togglePanel(); });
  document.addEventListener("pointerdown", function (e) {
    if (panel.classList.contains("open") && !panel.contains(e.target) && !fab.contains(e.target)) togglePanel(false);
  });

  /* ---------- quote modal ---------- */
  var modal = document.createElement("div");
  modal.className = "qt-modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "Request a free quote");
  function opts(arr, ph) { return (ph ? '<option value="">' + ph + "</option>" : "") + arr.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join(""); }
  modal.innerHTML =
    '<form class="qt-box" novalidate><button class="qt-x" type="button" aria-label="Close">&times;</button>' +
    "<h3>Request a free quote</h3><p>Tell us a little about your project. We will send it to us on WhatsApp and reply with advice and a clear quote.</p>" +
    '<div class="qt-f" id="qt-fn"><label for="qt-name">Your name *</label><input id="qt-name" maxlength="60" autocomplete="name" placeholder="e.g. Kasun Perera"></div>' +
    '<div class="qt-two"><div class="qt-f"><label for="qt-biz">Business type</label><select id="qt-biz">' + opts(CONFIG.businessTypes, "Select...") + "</select></div>" +
    '<div class="qt-f"><label for="qt-pkg">Package</label><select id="qt-pkg">' + opts(CONFIG.packages) + "</select></div></div>" +
    '<div class="qt-f"><span class="qt-l">What do you need?</span><div class="qt-chips" id="qt-svc"></div></div>' +
    '<div class="qt-two"><div class="qt-f"><label for="qt-when">When do you need it?</label><input id="qt-when" maxlength="40" placeholder="e.g. within 1 month"></div>' +
    '<div class="qt-f"><label for="qt-bud">Budget (optional)</label><input id="qt-bud" maxlength="40" placeholder="e.g. LKR 50,000"></div></div>' +
    '<div class="qt-f"><label for="qt-msg">Tell us about your idea</label><textarea id="qt-msg" maxlength="600" placeholder="What is your business? What should the website or design do for you?"></textarea></div>' +
    '<button class="qt-send" type="submit">' + WA_ICON.replace("<svg ", '<svg style="width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2" ') + "Send on WhatsApp</button>" +
    '<button class="qt-mail" type="button">Send by email instead</button>' +
    '<p class="qt-note">Free consultation, no obligation. Your details are only used to reply to you.</p></form>';
  document.body.appendChild(modal);

  var form = modal.querySelector("form"), svcWrap = modal.querySelector("#qt-svc"), selected = {};
  CONFIG.services.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "qt-chip"; b.textContent = s; b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () {
      selected[s] = !selected[s]; b.setAttribute("aria-pressed", selected[s] ? "true" : "false");
    });
    svcWrap.appendChild(b);
  });

  function val(id) { return (modal.querySelector(id).value || "").trim(); }
  function build() {
    var svc = CONFIG.services.filter(function (s) { return selected[s]; }).join(", ");
    var lines = ["Hello " + CONFIG.brand + "! I would like a free quote.", "",
      "Name: " + val("#qt-name")];
    if (val("#qt-biz")) lines.push("Business: " + val("#qt-biz"));
    if (svc) lines.push("Needs: " + svc);
    if (val("#qt-pkg") && val("#qt-pkg") !== "Not sure yet") lines.push("Package: " + val("#qt-pkg"));
    if (val("#qt-when")) lines.push("Needed by: " + val("#qt-when"));
    if (val("#qt-bud")) lines.push("Budget: " + val("#qt-bud"));
    if (val("#qt-msg")) lines.push("", "Details: " + val("#qt-msg"));
    lines.push("", "(Sent from " + (location.host || "the website") + ")");
    return lines.join("\n");
  }
  function valid() {
    var ok = !!val("#qt-name"); modal.querySelector("#qt-fn").classList.toggle("err", !ok);
    if (!ok) modal.querySelector("#qt-name").focus(); return ok;
  }
  modal.querySelector("#qt-name").addEventListener("input", function () { modal.querySelector("#qt-fn").classList.remove("err"); });
  form.addEventListener("submit", function (e) {
    e.preventDefault(); if (!valid()) return;
    window.open("https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(build()), "_blank", "noopener");
    closeModal();
  });
  modal.querySelector(".qt-mail").addEventListener("click", function () {
    if (!valid()) return;
    location.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Quote request from " + val("#qt-name")) + "&body=" + encodeURIComponent(build());
  });

  function openModal(pkg) {
    togglePanel(false);
    if (pkg) {
      var sel = modal.querySelector("#qt-pkg"), want = pkg.charAt(0).toUpperCase() + pkg.slice(1).toLowerCase();
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].text === want) sel.selectedIndex = i;
    }
    modal.classList.add("open"); document.body.style.overflow = "hidden";
    setTimeout(function () { try { modal.querySelector("#qt-name").focus({ preventScroll: true }); } catch (e) {} }, 300);
  }
  function closeModal() { modal.classList.remove("open"); document.body.style.overflow = ""; }

  modal.querySelector(".qt-x").addEventListener("click", closeModal);
  modal.addEventListener("pointerdown", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (modal.classList.contains("open")) closeModal(); else togglePanel(false);
  });
  panel.querySelector('[data-qt="open"]').addEventListener("click", function () { openModal(); });

  /* pricing buttons / links with ?package=xxx open the form (works for links added later too) */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="package="]');
    if (!a) return;
    var m = /[?&]package=([a-z]+)/i.exec(a.getAttribute("href"));
    if (!m) return;
    e.preventDefault(); openModal(m[1]);
  });
  /* arrived on a page with ?package=... -> open straight away */
  var q = /[?&]package=([a-z]+)/i.exec(location.search);
  if (q) setTimeout(function () { openModal(q[1]); }, 600);

  window.addEventListener("dud:quote", function () { openModal(); });
})();
