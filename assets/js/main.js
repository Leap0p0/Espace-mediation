/* Espace Médiation — interactions (sans dépendance) */
(function () {
  "use strict";

  var doc = document;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };

  /* ---------- En-tête : ombre au défilement ---------- */
  var header = $(".header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Méga-menu « Pour qui ? » ---------- */
  $$(".nav__item--mega").forEach(function (item) {
    var btn = $(".nav__link", item);
    var panel = $(".mega", item);
    var timer;
    var setOpen = function (open) { btn.setAttribute("aria-expanded", open ? "true" : "false"); };

    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });

    if (window.matchMedia("(hover: hover)").matches) {
      item.addEventListener("mouseenter", function () { clearTimeout(timer); setOpen(true); });
      item.addEventListener("mouseleave", function () { timer = setTimeout(function () { setOpen(false); }, 160); });
    }
    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setOpen(false); btn.focus(); }
    });
    item.addEventListener("focusout", function (e) {
      if (!item.contains(e.relatedTarget)) setOpen(false);
    });
    doc.addEventListener("click", function (e) { if (!item.contains(e.target)) setOpen(false); });
    if (panel) panel.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  });

  /* ---------- Menu mobile ---------- */
  var drawer = $("#menu-mobile");
  var openBtn = $("[data-drawer-open]");
  if (drawer && openBtn) {
    var panel = $(".drawer__panel", drawer);
    var lastFocus;
    var focusables = function () {
      return $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', panel)
        .filter(function (el) { return el.offsetParent !== null; });
    };
    var openDrawer = function () {
      lastFocus = doc.activeElement;
      drawer.hidden = false;
      void drawer.offsetWidth; // force le rendu pour que la transition d'ouverture s'applique
      drawer.classList.add("is-open");
      doc.body.classList.add("no-scroll");
      openBtn.setAttribute("aria-expanded", "true");
      var closeBtn = $(".drawer__head [data-drawer-close]", drawer);
      if (closeBtn) closeBtn.focus();
    };
    var closeDrawer = function () {
      drawer.classList.remove("is-open");
      doc.body.classList.remove("no-scroll");
      openBtn.setAttribute("aria-expanded", "false");
      setTimeout(function () { if (!drawer.classList.contains("is-open")) drawer.hidden = true; }, 350);
      if (lastFocus) lastFocus.focus();
    };
    openBtn.addEventListener("click", openDrawer);
    $$("[data-drawer-close]", drawer).forEach(function (el) { el.addEventListener("click", closeDrawer); });
    drawer.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeDrawer(); return; }
      if (e.key !== "Tab") return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    $$("[data-sub-toggle]", drawer).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sub = doc.getElementById(btn.getAttribute("aria-controls"));
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        sub.hidden = open;
      });
    });
    window.matchMedia("(min-width: 1200px)").addEventListener("change", function (e) {
      if (e.matches && drawer.classList.contains("is-open")) closeDrawer();
    });
  }

  /* ---------- Apparitions au défilement ---------- */
  var reveals = $$("[data-reveal]");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* ---------- Année courante ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Barre d'appel mobile (ELPE 35) ---------- */
  var callbar = $(".mobile-callbar");
  var callTrigger = $("[data-callbar-trigger]");
  if (callbar && callTrigger && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      callbar.classList.toggle("is-visible", !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0);
    }).observe(callTrigger);
  }

  /* ---------- Gestion des cookies ---------- */
  $$("[data-cookie-settings]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (window.EMConsent) window.EMConsent.open();
      else window.location.href = new URL("../../politique-de-cookies-eu/", document.querySelector('script[src*="assets/js/main.js"]').src).href;
    });
  });

  /* ---------- Formulaire de contact ---------- */
  var form = $("#contact-form");
  if (form) {
    var topic = $("#f-objet");
    var requested = new URLSearchParams(location.search).get("objet");
    if (requested === "adp" || requested === "formations") {
      topic.value = topic.querySelector('[data-topic="' + requested + '"]').value;
    }
    var heading = $(".page-hero h1");
    var introduction = $(".page-hero .lead");
    var hint = $("#f-message-hint");
    var defaults = [heading.textContent, introduction.textContent, hint.textContent];
    function updateTopic() {
      var service = topic.selectedOptions[0].dataset.topic;
      var pro = !!service;
      $("#family-location").hidden = pro;
      $("#f-lieu").disabled = pro;
      $(".info-card--elpe").hidden = pro;
      heading.textContent = pro ? (service === "adp" ? "Votre projet d’analyse des pratiques" : "Votre projet de formation") : defaults[0];
      introduction.textContent = pro ? "Décrivez votre besoin à notre assistante de direction pour préparer un premier échange ou demander un devis." : defaults[1];
      hint.textContent = pro ? "Précisez votre structure, la taille du groupe et vos attentes. Évitez les informations personnelles sur les personnes accompagnées." : defaults[2];
    }
    topic.addEventListener("change", updateTopic);
    updateTopic();
    var alertBox = $("#form-alert");
    var started = $('input[name="started"]', form);
    if (started) started.value = String(Math.floor(Date.now() / 1000));

    var messages = {
      valueMissing: "Ce champ est obligatoire.",
      typeMismatch: "Le format n’est pas valide (exemple : nom@domaine.fr).",
      patternMismatch: "Le format n’est pas valide.",
      tooShort: "Votre message est un peu court (10 caractères minimum)."
    };
    var errorFor = function (field) {
      var v = field.validity;
      if (v.valid) return "";
      if (field.type === "checkbox" && v.valueMissing) return "Merci de cocher cette case pour que nous puissions vous répondre.";
      if (field.name === "telephone" && v.patternMismatch) return "Merci d’indiquer un numéro valide (10 chiffres, ex. 06 12 34 56 78).";
      for (var k in messages) { if (v[k]) return messages[k]; }
      return "Ce champ n’est pas valide.";
    };
    var showError = function (field) {
      var msg = errorFor(field);
      var box = doc.getElementById(field.id + "-error");
      field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (box) box.textContent = msg;
      return msg;
    };
    var fields = $$("input:not([type=hidden]), select, textarea", form).filter(function (f) { return !f.closest(".hp"); });
    fields.forEach(function (f) {
      f.addEventListener("blur", function () { if (f.value || f.getAttribute("aria-invalid") === "true") showError(f); });
      f.addEventListener("input", function () { if (f.getAttribute("aria-invalid") === "true") showError(f); });
      f.addEventListener("change", function () { if (f.getAttribute("aria-invalid") === "true") showError(f); });
    });

    form.setAttribute("novalidate", "");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var invalid = fields.filter(function (f) { return showError(f); });
      if (invalid.length) {
        alertBox.innerHTML = "<p>Merci de vérifier " + (invalid.length > 1 ? "les " + invalid.length + " champs signalés" : "le champ signalé") + " :</p><ul>" +
          invalid.map(function (f) {
            var label = (doc.querySelector('label[for="' + f.id + '"]') || {}).textContent || f.name;
            return '<li><a href="#' + f.id + '">' + label.replace("*", "").trim() + "</a></li>";
          }).join("") + "</ul>";
        alertBox.hidden = false;
        alertBox.focus();
        return;
      }
      alertBox.hidden = true;
      var success = $("#form-success");
      success.querySelector("h2").textContent = "Formulaire valide";
      success.querySelector("p").textContent = "Démonstration terminée. Aucun message n’a été envoyé.";
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });
  }
})();
