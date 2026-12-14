(function () {
  var refInput = document.getElementById("emb-ref");
  var statusSel = document.getElementById("emb-status");
  var sectorSel = document.getElementById("emb-sector");
  var themeSel = document.getElementById("emb-theme");
  var codeBox = document.getElementById("emb-code");
  var copyBtn = document.getElementById("emb-copy");
  var openLink = document.getElementById("emb-open-link");
  var previewFrame = document.getElementById("emb-preview-frame");
  var statusMsg = document.getElementById("emb-status-msg");
  if (!codeBox) return;

  var prodOrigin = "https://barometre-facturx.com";

  function updateSnippet() {
    var raw = refInput ? refInput.value : "partenaire";
    var safeRef = raw.replace(/[^a-z0-9_-]/gi, "").slice(0, 36) || "partenaire";
    var st = statusSel ? statusSel.value : "eurl_sasu";
    var sec = sectorSel ? sectorSel.value : "btp";
    var th = themeSel && themeSel.value === "dark" ? "dark" : "light";

    var relPath = "/embed/?ref=" + safeRef + "&theme=" + th + "#statut=" + st + "&metier=" + sec;
    var prodSrc = prodOrigin + relPath;

    codeBox.value =
      '<iframe src="' +
      prodSrc +
      '" title="Simulateur Plateforme Agréée Factur-X 2027" width="100%" height="920" style="border:0;border-radius:12px;" loading="lazy"></iframe>\n' +
      '<p style="font-size:12px;margin-top:6px;color:#64748b;">Simulateur indépendant propulsé par <a href="' +
      prodOrigin +
      '/" rel="noopener">Baromètre Factur-X</a> (registre officiel DGFiP).</p>';

    if (openLink) openLink.setAttribute("href", relPath);
    if (previewFrame) previewFrame.setAttribute("src", relPath);
  }

  if (refInput) refInput.addEventListener("input", updateSnippet);
  if (statusSel) statusSel.addEventListener("change", updateSnippet);
  if (sectorSel) sectorSel.addEventListener("change", updateSnippet);
  if (themeSel) themeSel.addEventListener("change", updateSnippet);

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(codeBox.value)
          .then(function () {
            if (statusMsg) statusMsg.textContent = "Code HTML + lien d'attribution copiés.";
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
