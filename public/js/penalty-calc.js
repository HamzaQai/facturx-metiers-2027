(function () {
  var slider = document.getElementById("pen-invoices");
  var invVal = document.getElementById("pen-invoices-val");
  var b2bEl = document.getElementById("pen-b2b");
  var erEl = document.getElementById("pen-er");
  var totalEl = document.getElementById("pen-total");
  if (!slider) return;

  var erFreq = 12;
  var yearRate = 500;

  function fmt(n) {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(n);
  }

  function recalc() {
    var monthly = Number(slider.value || 20);
    if (invVal) invVal.textContent = monthly + " / mois";
    var b2b = Math.min(15000, monthly * 12 * 50);
    var er = Math.min(15000, erFreq * yearRate);
    var total = b2b + er + 500;
    if (b2bEl) b2bEl.textContent = fmt(b2b);
    if (erEl) erEl.textContent = fmt(er);
    if (totalEl) totalEl.textContent = fmt(total) + " / an";
  }

  slider.addEventListener("input", recalc);
  document.querySelectorAll("[data-pen-er]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      erFreq = Number(btn.getAttribute("data-pen-er") || 0);
      document.querySelectorAll("[data-pen-er]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      recalc();
    });
  });
  document.querySelectorAll("[data-pen-year]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      yearRate = btn.getAttribute("data-pen-year") === "2027" ? 250 : 500;
      document.querySelectorAll("[data-pen-year]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      recalc();
    });
  });
  recalc();
})();
