// Lève l'interdiction d'affichage en cadre (X-Frame-Options / CSP) UNIQUEMENT pour les cadres
// des onglets ouverts sur le comparateur. Les autres onglets gardent leur protection normale.
const COMPARATEUR = "https://bsm-academy.github.io/comparateur-pages/";
const onglets = new Set();

async function appliquer() {
  const anciennes = await chrome.declarativeNetRequest.getSessionRules();
  const regle = onglets.size ? [{
    id: 1, priority: 1,
    action: { type: "modifyHeaders", responseHeaders: [
      { header: "x-frame-options", operation: "remove" },
      { header: "content-security-policy", operation: "remove" }
    ]},
    condition: { resourceTypes: ["sub_frame"], tabIds: [...onglets] }
  }] : [];
  await chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: anciennes.map(r => r.id), addRules: regle });
}

async function verifier(tabId, url) {
  const avant = onglets.has(tabId);
  if (url && url.startsWith(COMPARATEUR)) onglets.add(tabId); else onglets.delete(tabId);
  if (avant !== onglets.has(tabId)) await appliquer();
}

chrome.tabs.onUpdated.addListener((id, info, tab) => { if (info.url || info.status === "loading") verifier(id, tab.url); });
chrome.tabs.onRemoved.addListener(id => { if (onglets.delete(id)) appliquer(); });
chrome.runtime.onMessage.addListener((msg, sender, repondre) => {
  if (msg === "pret?" && sender.tab) { verifier(sender.tab.id, sender.tab.url).then(() => repondre("ok")); return true; }
});
chrome.runtime.onStartup.addListener(() => chrome.declarativeNetRequest.getSessionRules().then(r => chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: r.map(x => x.id) })));
