/* Code Flani — small progressive-enhancement script */
(function () {
  "use strict";

  var header = document.querySelector("[data-header]");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu ---------------------------------------------------------- */
  var toggle = document.querySelector("[data-menu-toggle]");
  var menu = document.getElementById("mobile-menu");

  function closeMenu() {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    menu.classList.remove("is-open");
    document.body.classList.remove("menu-open", "no-scroll");
  }

  function openMenu() {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    menu.classList.add("is-open");
    document.body.classList.add("menu-open", "no-scroll");
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 880) closeMenu();
    });
  }

  /* Scroll to top -------------------------------------------------------- */
  var toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "Scroll back to top");
  toTop.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m0 0-6 6m6-6 6 6"/></svg>';
  document.body.appendChild(toTop);

  function onToTopScroll() {
    toTop.classList.toggle("is-visible", window.scrollY > 480);
  }

  toTop.addEventListener("click", function () {
    var reduceMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  onToTopScroll();
  window.addEventListener("scroll", onToTopScroll, { passive: true });

  /* Quote modal ----------------------------------------------------------- */
  var inlineQuoteForm = document.querySelector('form[name="project"]');

  if (
    !inlineQuoteForm &&
    "fetch" in window &&
    typeof HTMLDialogElement !== "undefined" &&
    HTMLDialogElement.prototype.showModal
  ) {
    var scriptEl = document.currentScript;
    var contactUrl =
      scriptEl && scriptEl.src
        ? new URL("../contact.html", scriptEl.src).href
        : new URL("contact.html", window.location.href).href;

    var quoteDialog = document.createElement("dialog");
    quoteDialog.className = "quote-dialog";
    quoteDialog.id = "quote-dialog";
    quoteDialog.setAttribute("aria-labelledby", "quote-dialog-title");
    quoteDialog.innerHTML =
      '<div class="quote-dialog__panel">' +
        '<div class="quote-dialog__head">' +
          '<div>' +
            '<p class="eyebrow">Start a project</p>' +
            '<h2 id="quote-dialog-title">Tell us what you’re building</h2>' +
          "</div>" +
          '<button class="quote-dialog__close" type="button" data-quote-close aria-label="Close quote form">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          "</button>" +
        "</div>" +
        '<div class="quote-dialog__body" data-quote-body>' +
          '<p class="quote-dialog__loading">Loading form…</p>' +
        "</div>" +
      "</div>";
    document.body.appendChild(quoteDialog);

    var quoteBody = quoteDialog.querySelector("[data-quote-body]");
    var quoteFormNode = null;
    var quoteFormRequest = null;

    function getQuoteForm() {
      if (quoteFormNode) return Promise.resolve(quoteFormNode);

      if (!quoteFormRequest) {
        quoteFormRequest = fetch(contactUrl, { credentials: "same-origin" })
          .then(function (response) {
            if (!response.ok) throw new Error("Unable to load quote form");
            return response.text();
          })
          .then(function (html) {
            var doc = new DOMParser().parseFromString(html, "text/html");
            var form = doc.querySelector('form[name="project"]');
            if (!form) throw new Error("Quote form not found");
            quoteFormNode = form;
            return form;
          })
          .catch(function (error) {
            quoteFormRequest = null;
            throw error;
          });
      }

      return quoteFormRequest;
    }

    function setPackage(form, packageValue) {
      if (!packageValue) return;

      var select = form.querySelector('select[name="package"]');
      if (!select) return;

      var hasOption = Array.prototype.some.call(select.options, function (option) {
        return option.value === packageValue;
      });

      if (hasOption) select.value = packageValue;
    }

    function renderQuoteForm(packageValue) {
      var form = quoteBody.querySelector("form");

      if (!form) {
        form = document.importNode(quoteFormNode, true);
        quoteBody.textContent = "";
        quoteBody.appendChild(form);
      }

      setPackage(form, packageValue);

      var nameField = form.querySelector('input[name="name"]');
      if (nameField) nameField.focus({ preventScroll: true });
    }

    function openQuoteDialog(packageValue) {
      if (quoteDialog.open) return;

      document.body.classList.add("dialog-open");
      quoteDialog.showModal();

      if (!quoteBody.querySelector("form")) {
        quoteBody.innerHTML =
          '<p class="quote-dialog__loading">Loading form…</p>';
      }

      getQuoteForm()
        .then(function () {
          if (quoteDialog.open) renderQuoteForm(packageValue);
        })
        .catch(function () {
          if (!quoteDialog.open) return;

          document.body.classList.remove("dialog-open");
          quoteDialog.close();
          window.location.href = packageValue
            ? contactUrl + "?package=" + encodeURIComponent(packageValue)
            : contactUrl;
        });
    }

    function toContactUrl(link) {
      var url;

      try {
        url = new URL(link.href, window.location.href);
      } catch (error) {
        return null;
      }

      if (url.origin !== window.location.origin) return null;
      if (!/(^|\/)contact(\.html)?$/.test(url.pathname)) return null;

      return url;
    }

    document.addEventListener("click", function (event) {
      if (event.defaultPrevented) return;
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      var link = event.target.closest
        ? event.target.closest("a.btn[href]")
        : null;

      if (!link || link.target === "_blank") return;

      var url = toContactUrl(link);
      if (!url) return;

      event.preventDefault();
      openQuoteDialog(url.searchParams.get("package"));
    });

    quoteDialog.addEventListener("click", function (event) {
      if (event.target !== quoteDialog) return;

      var rect = quoteDialog.getBoundingClientRect();
      var clickedOutside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;

      if (clickedOutside) quoteDialog.close();
    });

    quoteDialog
      .querySelector("[data-quote-close]")
      .addEventListener("click", function () {
        quoteDialog.close();
      });

    quoteDialog.addEventListener("close", function () {
      document.body.classList.remove("dialog-open");
    });

    document.querySelectorAll("a.btn[href]").forEach(function (link) {
      if (!toContactUrl(link)) return;
      link.setAttribute("aria-haspopup", "dialog");
      link.setAttribute("aria-controls", "quote-dialog");
    });

    function preloadQuoteForm() {
      getQuoteForm().catch(function () {});
    }

    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(preloadQuoteForm, { timeout: 2500 });
    } else {
      window.addEventListener("load", function () {
        window.setTimeout(preloadQuoteForm, 800);
      });
    }
  }

  /* Scroll reveal -------------------------------------------------------- */
  var revealItems = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && revealItems.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* Work filters --------------------------------------------------------- */
  var filterButtons = document.querySelectorAll("[data-filter]");
  var workCards = document.querySelectorAll("[data-cat]");

  if (filterButtons.length && workCards.length) {
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter");

        filterButtons.forEach(function (other) {
          other.setAttribute("aria-pressed", String(other === button));
        });

        workCards.forEach(function (card) {
          var categories = (card.getAttribute("data-cat") || "").split(" ");
          var show = filter === "all" || categories.indexOf(filter) !== -1;
          card.hidden = !show;
        });
      });
    });
  }
})();
