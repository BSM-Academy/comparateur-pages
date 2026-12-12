// Prévient la page du comparateur que l'extension est là, une fois la règle d'affichage en place.
document.documentElement.dataset.bsmExtension = "chargement";
chrome.runtime.sendMessage("pret?", () => {
  document.documentElement.dataset.bsmExtension = "1";
  window.postMessage({ bsmExtension: true }, "*");
});
