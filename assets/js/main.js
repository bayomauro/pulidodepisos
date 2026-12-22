(function () {
  "use strict";

  var WA_NUMBER = "5491123950643";
  var GA_ID = "G-QJQJM28Z6Q";
  var CONSENT_KEY = "pulidos-consent";

  /* Año dinámico en el pie */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* Menú móvil */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };

    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("is-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        setOpen(false);
      }
    });
  }

  /* ---------------------------------------------------------------------
     Analítica con consentimiento (Google Analytics 4)
     --------------------------------------------------------------------- */
  var consent = null;
  try {
    consent = window.localStorage.getItem(CONSENT_KEY);
  } catch (e) {
    consent = null;
  }

  var analyticsLoaded = false;

  function loadAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    var script = document.createElement("script");
    script.async = true;
    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(script);
  }

  function saveConsent(value) {
    consent = value;
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch (e) {
      /* sin almacenamiento: la elección vale para esta página */
    }
    if (value === "granted") {
      loadAnalytics();
    }
  }

  function showConsentBanner() {
    if (document.querySelector(".consent")) return;

    var banner = document.createElement("div");
    banner.className = "consent";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Aviso de cookies");
    banner.innerHTML =
      '<p>Usamos Google Analytics solo si nos das permiso, para saber qué páginas y botones de contacto se usan. ' +
      'Podés seguir navegando sin analítica. <a href="/privacidad/">Más información</a>.</p>' +
      '<div class="consent__actions">' +
      '<button type="button" class="btn btn--primary" data-consent="granted">Aceptar analítica</button>' +
      '<button type="button" class="btn btn--ghost" data-consent="denied">Seguir sin analítica</button>' +
      "</div>";

    banner.addEventListener("click", function (event) {
      var button = event.target.closest("[data-consent]");
      if (!button) return;
      saveConsent(button.getAttribute("data-consent"));
      banner.remove();
    });

    document.body.appendChild(banner);
  }

  if (consent === "granted") {
    loadAnalytics();
  } else if (consent !== "denied") {
    showConsentBanner();
  }

  /* Eventos de contacto (solo con analítica aceptada) */
  document.addEventListener("click", function (event) {
    if (consent !== "granted" || typeof window.gtag !== "function") return;
    var link = event.target.closest("a");
    if (!link || !link.href) return;
    if (link.href.indexOf("wa.me/") !== -1) {
      window.gtag("event", "whatsapp_click", {
        link_url: link.href,
        link_text: (link.textContent || "").trim().slice(0, 80),
      });
    } else if (link.href.indexOf("tel:") === 0) {
      window.gtag("event", "phone_click", {
        link_url: link.href,
      });
    }
  });

  /* ---------------------------------------------------------------------
     Galería: lightbox con <dialog>
     --------------------------------------------------------------------- */
  var lightbox = document.getElementById("lightbox");
  var lastTrigger = null;

  if (lightbox && typeof lightbox.showModal === "function") {
    var lbImg = lightbox.querySelector(".lightbox__img");
    var lbCaption = lightbox.querySelector("[data-lightbox-caption]");
    var lbClose = lightbox.querySelector("[data-lightbox-close]");

    document.querySelectorAll("[data-lightbox]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        lastTrigger = link;
        var img = link.querySelector("img");
        lbImg.src = link.getAttribute("href");
        lbImg.alt = img ? img.alt : "";
        lbCaption.textContent = link.getAttribute("data-caption") || "";
        lightbox.showModal();
        if (lbClose) lbClose.focus();
      });
    });

    if (lbClose) {
      lbClose.addEventListener("click", function () {
        lightbox.close();
      });
    }

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });

    lightbox.addEventListener("close", function () {
      lbImg.src = "";
      lbImg.alt = "";
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    });
  }

  /* ---------------------------------------------------------------------
     Formulario: arma el mensaje y abre WhatsApp
     --------------------------------------------------------------------- */
  var form = document.getElementById("wa-form");

  if (form) {
    var statusEl = document.getElementById("wa-status");
    var hiddenText = document.getElementById("wa-text");

    var buildMessage = function () {
      var data = new FormData(form);
      var clean = function (name) {
        return String(data.get(name) || "").trim();
      };
      var lines = ["Hola, quiero un presupuesto."];
      if (clean("nombre")) lines.push("Nombre: " + clean("nombre"));
      if (clean("localidad")) lines.push("Localidad: " + clean("localidad"));
      if (clean("superficie")) {
        lines.push("Superficie aproximada: " + clean("superficie") + " m²");
      }
      if (clean("tipo")) lines.push("Tipo de superficie: " + clean("tipo"));
      if (clean("detalle")) lines.push("Detalle: " + clean("detalle"));
      return lines.join("\n");
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (typeof form.reportValidity === "function" && !form.reportValidity()) {
        return;
      }
      var message = buildMessage();
      if (hiddenText) hiddenText.value = message;
      var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(message);
      if (statusEl) {
        statusEl.textContent =
          "Listo. Abrimos WhatsApp con tu mensaje; si no se abre, revisá que no esté bloqueada la ventana.";
      }
      window.open(url, "_blank", "noopener");
    });
  }
})();
