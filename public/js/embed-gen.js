(function () {
  var refInput = document.getElementById("emb-ref");
  var statusSel = document.getElementById("emb-status");
  var sectorSel = document.getElementById("emb-sector");
  var codeBox = document.getElementById("emb-code");
  var copyBtn = document.getElementById("emb-copy");
  var statusMsg = document.getElementById("emb-status-msg");
  if (!codeBox) return;

  var origin = window.location.origin.indexOf("http") === 0 ? window.location.origin : "https://barometre-facturx.com";

  function updateSnippet() {
    var raw = refInput ? refInput.value : "partenaire";
    var safeRef = raw.replace(/[^a-z0-9_-]/gi, "").slice(0, 36) || "partenaire";
    var st = statusSel ? statusSel.value : "eurl_sasu";
    var sec = sectorSel ? sectorSel.value : "btp";
    var src = origin + "/embed/?ref=" + safeRef + "#statut=" + st + "&metier=" + sec;
    codeBox.value =
      '<iframe src="' +
      src +
      '" title="Simulateur Plateforme Agréée Factur-X 2027" width="100%" height="920" style="border:0;border-radius:12px;" loading="lazy"></iframe>';
  }

  if (refInput) refInput.addEventListener("input", updateSnippet);
  if (statusSel) statusSel.addEventListener("change", updateSnippet);
  if (sectorSel) sectorSel.addEventListener("change", updateSnippet);

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(codeBox.value)
          .then(function () {
            if (statusMsg) statusMsg.textContent = "Code iframe copié dans le presse-papiers.";
          })
          .catch(function () {
            codeBox.select();
            if (statusMsg) statusMsg.textContent = "Code sélectionné — utilisez Ctrl+C.";
          });
      } else {
        codeBox.select();
        if (statusMsg) statusMsg.textContent = "Code sélectionné — utilisez Ctrl+C.";
      }
    });
  }
})();
