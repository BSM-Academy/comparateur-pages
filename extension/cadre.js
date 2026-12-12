// Dans une page produit affichée par le comparateur : envoie la position de défilement
// et applique celle demandée par le comparateur.
(() => {
  if (window === window.top) return;
  const parent = (location.ancestorOrigins || [])[0];
  if (parent !== "https://bsm-academy.github.io") return;

  // Certains thèmes ne font pas défiler la page mais un grand bloc intérieur : on retient celui qui défile vraiment.
  let zone = null;
  const grand = e => e && e.clientHeight >= innerHeight * 0.6 && e.scrollHeight > e.clientHeight + 20;
  function trouver() {
    const d = document.scrollingElement || document.documentElement;
    if (zone && zone.isConnected) return zone;
    if (d.scrollHeight > d.clientHeight + 20) return d;
    let mieux = null;
    for (const e of document.querySelectorAll("body *")) {
      if (!grand(e)) continue;
      const o = getComputedStyle(e).overflowY;
      if ((o === "auto" || o === "scroll") && (!mieux || e.scrollHeight > mieux.scrollHeight)) mieux = e;
    }
    return mieux || d;
  }
  const envoyer = type => {
    const e = trouver();
    window.parent.postMessage({ bsm: type, y: e.scrollTop, max: e.scrollHeight - e.clientHeight }, parent);
  };
  ["wheel", "touchstart", "mousedown", "keydown"].forEach(ev =>
    window.addEventListener(ev, () => envoyer("main"), { passive: true, capture: true }));
  document.addEventListener("scroll", ev => {
    const t = ev.target === document ? document.scrollingElement : ev.target;
    if (t === document.scrollingElement || grand(t)) { zone = t; envoyer("scroll"); }
  }, { passive: true, capture: true });
  window.addEventListener("message", m => {
    if (m.origin !== parent || !m.data || m.data.bsm !== "aller") return;
    const e = trouver();
    e.style.scrollBehavior = "auto";
    const max = e.scrollHeight - e.clientHeight;
    e.scrollTop = m.data.ratio != null ? m.data.ratio * max : m.data.y;
  });
  window.addEventListener("load", () => envoyer("pret"));
})();
