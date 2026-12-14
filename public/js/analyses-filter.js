(function () {
  var buttons = document.querySelectorAll("[data-analysis-cat]");
  var cards = document.querySelectorAll("[data-analysis-card]");
  if (!buttons.length || !cards.length) return;

  function applyFilter(cat) {
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-analysis-cat") === cat ? "true" : "false");
    });
    cards.forEach(function (card) {
      var cardCat = card.getAttribute("data-analysis-card");
      var show = cat === "all" || cardCat === cat;
      card.classList.toggle("hidden", !show);
    });
  }

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = btn.getAttribute("data-analysis-cat");
      if (next) applyFilter(next);
    });
  });
})();
