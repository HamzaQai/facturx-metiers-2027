(function () {
  var target = new Date("2027-09-01T00:00:00+02:00").getTime();
  var diffDays = Math.ceil((target - Date.now()) / 86400000);
  var label = diffDays > 0 ? "J-" + diffDays : "En vigueur";
  var el = document.getElementById("global-countdown-days");
  if (el) el.textContent = label;
  document.querySelectorAll("[data-countdown-2027]").forEach(function (node) {
    node.textContent = diffDays > 0 ? diffDays + " jours" : "Échéance atteinte";
  });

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
