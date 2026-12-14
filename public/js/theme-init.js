(function () {
  try {
    var params = new URLSearchParams(window.location.search);
    var qTheme = params.get("theme");
    var stored = localStorage.getItem("bfx-theme");
    var theme = qTheme === "dark" || qTheme === "light" ? qTheme : stored;
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
    }
  } catch (e) {
    // Ignore storage errors in sandboxed iframes
  }
})();
