(function () {
  "use strict";

  var root = document.documentElement;
  var themeButton = document.querySelector(".theme-toggle");
  var themeIcon = document.querySelector(".theme-icon");
  var systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  var storedTheme = null;

  try {
    storedTheme = window.localStorage.getItem("patience-portfolio-theme");
  } catch (error) {
    storedTheme = null;
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeButton && themeIcon) {
      var isDark = theme === "dark";
      themeButton.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      themeIcon.textContent = isDark ? "☀" : "☾";
    }
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", theme === "dark" ? "#10131b" : "#fbf7f0");
  }

  applyTheme(storedTheme === "light" || storedTheme === "dark" ? storedTheme : (systemTheme.matches ? "dark" : "light"));

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        window.localStorage.setItem("patience-portfolio-theme", nextTheme);
      } catch (error) {
        // The selected theme still applies for this page view if storage is unavailable.
      }
    });
  }

  var menuButton = document.querySelector(".menu-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (menuButton && navLinks) {
    menuButton.addEventListener("click", function () {
      var expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      navLinks.classList.toggle("is-open", !expanded);
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuButton.setAttribute("aria-expanded", "false");
        navLinks.classList.remove("is-open");
      });
    });
  }

  document.querySelectorAll(".media-frame img").forEach(function (image) {
    function showImage() {
      image.closest(".media-frame").classList.remove("is-missing");
    }
    function showFallback() {
      image.closest(".media-frame").classList.add("is-missing");
    }
    image.addEventListener("load", showImage);
    image.addEventListener("error", showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
    else if (image.complete && image.naturalWidth > 0) image.closest(".media-frame").classList.remove("is-missing");
  });

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    root.classList.add("js-ready");
    var observer = new IntersectionObserver(function (entries, currentObserver) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { observer.observe(item); });
  }

  var contactForm = document.querySelector("#contact-form");
  var formStatus = document.querySelector("#form-status");
  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var recipient = contactForm.getAttribute("data-recipient").trim();
      var formData = new FormData(contactForm);
      var subject = "Portfolio enquiry from " + formData.get("name");
      var body = "From: " + formData.get("name") + " (" + formData.get("email") + ")\n\n" + formData.get("message");
      window.location.href = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      formStatus.textContent = "Your email app should open with the message draft.";
    });
  }
}());
