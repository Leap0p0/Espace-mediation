/* Espace Médiation — consentement cookies minimal.
   Chargé uniquement si un identifiant GA4 est renseigné dans src/config.json.
   Aucun script Google n’est chargé avant un clic sur « Accepter ». */
(function () {
  "use strict";
  var script = document.currentScript;
  var GA_ID = script && script.getAttribute("data-ga");
  var KEY = "em-consent";
  var banner = document.getElementById("consent-banner");
  if (!GA_ID || !banner) return;

  var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var write = function (v) { try { localStorage.setItem(KEY, v); } catch (e) { /* navigation privée */ } };

  var loadGA = function () {
    if (window.__emGaLoaded) return;
    window.__emGaLoaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
  };

  var show = function () { banner.hidden = false; var b = banner.querySelector("button"); if (b) b.focus(); };
  var hide = function () { banner.hidden = true; };

  banner.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-consent]");
    if (!btn) return;
    var choice = btn.getAttribute("data-consent");
    write(choice);
    hide();
    if (choice === "accepted") loadGA();
    else if (window.__emGaLoaded) window.location.reload(); // retrait du consentement : on recharge sans GA
  });

  window.EMConsent = { open: show };

  var current = read();
  if (current === "accepted") loadGA();
  else if (current !== "refused") show();
})();
