(function () {
  var target = new Date("2027-09-01T00:00:00+02:00").getTime();
  var diffDays = Math.ceil((target - Date.now()) / 86400000);
  var label = diffDays > 0 ? "J-" + diffDays : "En vigueur";
  var el = document.getElementById("global-countdown-days");
  if (el) el.textContent = label;
  document.querySelectorAll("[data-countdown-2027]").forEach(function (node) {
    node.textContent = diffDays > 0 ? diffDays + " jours" : "Échéance atteinte";
  });

  // Persistent Light / Dark Theme Toggle (CSP script-src 'self' compliant)
  var themeBtn = document.getElementById("theme-toggle-btn");
  function syncThemeButton() {
    if (!themeBtn) return;
    var isDark = document.documentElement.classList.contains("dark");
    themeBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
    themeBtn.setAttribute(
      "aria-label",
      isDark ? "Passer en thème clair" : "Passer en thème sombre"
    );
    var sun = themeBtn.querySelector("[data-icon-sun]");
    var moon = themeBtn.querySelector("[data-icon-moon]");
    if (sun) sun.classList.toggle("hidden", !isDark);
    if (moon) moon.classList.toggle("hidden", isDark);
  }
  syncThemeButton();

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var nextDark = !document.documentElement.classList.contains("dark");
      document.documentElement.classList.toggle("dark", nextDark);
      document.documentElement.setAttribute("data-theme", nextDark ? "dark" : "light");
      try {
        localStorage.setItem("bfx-theme", nextDark ? "dark" : "light");
      } catch (e) {}
      syncThemeButton();
      window.dispatchEvent(new CustomEvent("bfx-theme-change", { detail: { dark: nextDark } }));
    });
  }

  document.addEventListener("click", function (ev) {
    var targetEl = ev.target;
    if (!targetEl || !targetEl.closest) return;
    var anchor = targetEl.closest("a[data-out]");
    if (!anchor) return;
    var tag = anchor.getAttribute("data-out");
    if (tag && window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path: "outbound/" + tag, title: tag, event: true });
    }
  });
})();
