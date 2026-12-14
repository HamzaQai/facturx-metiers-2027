(function () {
  var dataEl = document.getElementById("duel-matrix-data");
  if (!dataEl || !dataEl.textContent) return;
  var matrix;
  try {
    matrix = JSON.parse(dataEl.textContent);
  } catch (e) {
    return;
  }

  var vol = "1-10";
  var bank = "0";
  var aTierEl = document.getElementById("duel-a-tier");
  var aCostEl = document.getElementById("duel-a-cost");
  var bTierEl = document.getElementById("duel-b-tier");
  var bCostEl = document.getElementById("duel-b-cost");
  var winnerEl = document.getElementById("duel-live-winner");
  var ctaA = document.getElementById("duel-top-cta-a");
  var ctaB = document.getElementById("duel-top-cta-b");

  function syncPrimaryCta(winner) {
    if (!ctaA || !ctaB) return;
    var aWins = winner === "a";
    var bWins = winner === "b";
    ctaA.classList.toggle("btn-primary", aWins);
    ctaA.classList.toggle("btn-secondary", !aWins);
    ctaB.classList.toggle("btn-primary", bWins);
    ctaB.classList.toggle("btn-secondary", !bWins);
  }

  function updateDuel() {
    var snap = matrix[vol + ":" + bank];
    if (!snap) return;
    if (aTierEl) aTierEl.textContent = "(" + snap.aTier + ")";
    if (aCostEl) aCostEl.textContent = snap.aCost;
    if (bTierEl) bTierEl.textContent = "(" + snap.bTier + ")";
    if (bCostEl) bCostEl.textContent = snap.bCost;
    if (winnerEl) winnerEl.textContent = snap.winnerText;
    if (ctaA && snap.aCta) ctaA.textContent = snap.aCta;
    if (ctaB && snap.bCta) ctaB.textContent = snap.bCta;
    syncPrimaryCta(snap.winner);
    document.querySelectorAll("[data-duel-vol]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-duel-vol") === vol ? "true" : "false");
    });
    document.querySelectorAll("[data-duel-bank]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-duel-bank") === bank ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-duel-vol]").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = b.getAttribute("data-duel-vol");
      if (next) {
        vol = next;
        updateDuel();
      }
    });
  });

  document.querySelectorAll("[data-duel-bank]").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = b.getAttribute("data-duel-bank");
      if (next) {
        bank = next;
        updateDuel();
      }
    });
  });
})();
