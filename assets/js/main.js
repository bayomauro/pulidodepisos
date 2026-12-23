(function () {
  "use strict";

  var WA_NUMBER = "5491123950643";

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
