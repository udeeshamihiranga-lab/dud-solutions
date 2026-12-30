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
    ".qt-fab{position:fixed;right:18px;bottom:18px;z-index:9998;display:flex;align-items:center;gap:12px;height:62px;padding:0 22px 0 9px;border:1.5px solid transparent;border-radius:999px;cursor:pointer;color:#fff;font:inherit;" +
      "background:linear-gradient(rgba(13,15,40,.9),rgba(13,15,40,.9)) padding-box,linear-gradient(135deg,#4ff0a0,#1aa6b7 55%,#7566f7) border-box;" +
      "backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 16px 40px rgba(0,0,0,.45),0 0 28px rgba(60,230,150,.25);transition:transform .25s,box-shadow .25s}" +
    ".qt-fab:hover{transform:translateY(-3px);box-shadow:0 20px 46px rgba(0,0,0,.5),0 0 38px rgba(60,230,150,.45)}" +
    ".qt-badge{position:relative;flex:0 0 44px;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;" +
      "background:radial-gradient(circle at 30% 25%,#7bffc0,#25d366 45%,#0c9b62);box-shadow:inset 0 2px 3px rgba(255,255,255,.55),inset 0 -3px 6px rgba(0,80,40,.35),0 4px 12px rgba(37,211,102,.5)}" +
    ".qt-badge svg{width:26px;height:26px;fill:#fff;filter:drop-shadow(0 1px 1.5px rgba(0,60,30,.45))}" +
    ".qt-badge::after{content:'';position:absolute;inset:-1px;border-radius:50%;border:2px solid #4ff0a0;animation:qt-ring 2.6s ease-out infinite}" +
    "@keyframes qt-ring{0%{transform:scale(1);opacity:.75}100%{transform:scale(1.55);opacity:0}}" +
    ".qt-lbl{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;text-align:left}" +
    ".qt-lbl b{font-size:14.5px;font-weight:700;letter-spacing:.01em}" +
    ".qt-lbl i{font-style:normal;font-size:10.5px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#6df0a8;margin-top:3px}" +
    ".wc-fab{bottom:94px!important}" +
    "@media (max-width:640px){.qt-fab{padding:0 9px;height:62px}.qt-lbl{display:none}}" +
    ".qt-panel{position:fixed;right:16px;bottom:96px;z-index:9998;width:310px;max-width:calc(100vw - 32px);border-radius:20px;overflow:hidden;color:var(--color-text);" +
      "background:var(--color-card);border:1px solid var(--color-border);box-shadow:0 24px 60px rgba(0,0,0,.35);opacity:0;visibility:hidden;transform:translateY(12px) scale(.97);transform-origin:100% 100%;" +
      "transition:opacity .25s,transform .25s,visibility .25s}" +
    ".qt-panel.open{opacity:1;visibility:visible;transform:none}" +
    ".qt-ph{display:flex;align-items:center;gap:12px;padding:16px 18px;color:#fff;background:linear-gradient(135deg,#128c7e,#25d366)}" +
    ".qt-ph img{width:40px;height:auto;flex:0 0 40px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.25))}" +
    ".qt-ph strong{display:block;font-size:15px}.qt-ph span{display:block;font-size:12.5px;opacity:.9}" +
    ".qt-pb{padding:18px}" +
    ".qt-bubble{display:inline-block;padding:11px 14px;border-radius:4px 16px 16px 16px;font-size:14.5px;line-height:1.45;background:var(--color-tint);color:var(--color-text);margin-bottom:16px}" +
    ".qt-act{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;padding:13px 16px;margin-top:10px;border-radius:12px;cursor:pointer;font:inherit;font-size:14.5px;font-weight:700;text-decoration:none;border:0}" +
    ".qt-wa{color:#fff;background:linear-gradient(135deg,#2bd96f,#0f9d63);box-shadow:0 8px 20px rgba(20,170,100,.35)}" +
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
    ".qt-send{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:6px;padding:15px 18px;border:0;border-radius:14px;cursor:pointer;font:inherit;font-size:16px;font-weight:700;color:#fff;background:linear-gradient(135deg,#2bd96f,#0f9d63);box-shadow:0 10px 24px rgba(20,170,100,.35)}" +
    ".qt-send:hover{filter:brightness(1.08)}" +
    ".qt-mail{display:block;width:100%;margin-top:10px;padding:12px;border-radius:12px;cursor:pointer;font:inherit;font-size:14px;font-weight:600;color:var(--color-text);background:transparent;border:1px solid var(--color-border)}" +
    ".qt-note{margin:14px 0 0;text-align:center;font-size:12.5px;color:var(--color-text-muted)}" +
    "@media (max-width:520px){.qt-two{grid-template-columns:1fr}.qt-box{padding:26px 18px 20px}.qt-panel{bottom:84px}}" +
    "@media (prefers-reduced-motion:reduce){.qt-badge::after{animation:none}.qt-panel,.qt-box,.qt-modal{transition:none}}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';

  /* ---------- floating button + panel ---------- */
  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "qt-fab"; fab.setAttribute("aria-label", "Chat with us on WhatsApp"); fab.setAttribute("aria-expanded", "false");
  fab.innerHTML = '<span class="qt-badge">' + WA_ICON + '</span><span class="qt-lbl"><b>Chat with us</b><i>WhatsApp</i></span>';

  var panel = document.createElement("div");
  panel.className = "qt-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Chat with " + CONFIG.brand);
  panel.innerHTML =
    '<div class="qt-ph"><img src="assest/logo.svg" alt=""><div><strong>' + esc(CONFIG.brand) + "</strong><span>Chat with us on WhatsApp</span></div></div>" +
    '<div class="qt-pb"><div class="qt-bubble">' + esc(CONFIG.greeting) + "</div>" +
    '<a class="qt-act qt-wa" target="_blank" rel="noopener" href="https://wa.me/' + CONFIG.whatsapp + "?text=" + encodeURIComponent(CONFIG.hello) + '">' + WA_ICON.replace("<svg ", '<svg style="width:22px;height:22px" ') + "Chat on WhatsApp</a>" +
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
    '<button class="qt-send" type="submit">' + WA_ICON.replace("<svg ", '<svg style="width:24px;height:24px" ') + "Send on WhatsApp</button>" +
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
