/* CSFOP-TL STOCK — protections côté navigateur
   1. Connexion chiffrée : redirection automatique de http:// vers https:// (hors poste local).
   2. Limitation des tentatives de connexion (anti force brute) : 5 échecs → blocage temporaire croissant.
   3. Anti-spam des formulaires publics : champ piège invisible, délai minimal de saisie, quota d'envois.
   Ces protections complètent celles du serveur (en-têtes HTTP de sécurité, HTTPS forcé par l'hébergeur).
   Une application sans serveur ne peut pas tout garantir côté navigateur : voir AUDIT_SECURITE.md. */

(function forcerHttps() {
  const l = location, local = /^(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/.test(l.hostname);
  if (l.protocol === 'http:' && !local) l.replace('https://' + l.host + l.pathname + l.search + l.hash);
})();

const SECU = (() => {
  const cle = k => 'csfop:secu:' + k;
  const lire = k => { try { return JSON.parse(localStorage.getItem(cle(k)) || 'null'); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { v === null ? localStorage.removeItem(cle(k)) : localStorage.setItem(cle(k), JSON.stringify(v)); } catch (e) { } };
  const MAX_ECHECS = 5, BLOCAGE_MS = 5 * 60 * 1000;

  /* --- tentatives de connexion, par identifiant et pour l'appareil --- */
  function verrou(login) {
    const now = Date.now(); let reste = 0;
    for (const k of ['tent:' + (login || ''), 'tent:*']) { const t = lire(k); if (t && t.jusqua > now) reste = Math.max(reste, t.jusqua - now); }
    return reste;
  }
  function echec(login) {
    for (const [k, max] of [['tent:' + (login || ''), MAX_ECHECS], ['tent:*', MAX_ECHECS * 4]]) {
      const t = lire(k) || { n: 0, palier: 0 }; t.n++;
      if (t.n >= max) { t.palier = Math.min((t.palier || 0) + 1, 6); t.jusqua = Date.now() + BLOCAGE_MS * 2 ** (t.palier - 1); t.n = 0; }
      ecrire(k, t);
    }
    return verrou(login);
  }
  function reussite(login) { ecrire('tent:' + (login || ''), null); }
  const dureeTexte = ms => { const m = Math.ceil(ms / 60000); return m <= 1 ? 'environ une minute' : m + ' minutes'; };
  const restantes = login => { const t = lire('tent:' + (login || '')); return MAX_ECHECS - ((t && t.n) || 0); };

  /* --- anti-spam : champ piège + délai minimal + quota --- */
  function proteger(form) {
    if (!form || form.querySelector('[name="site_web"]')) return;
    const piege = document.createElement('div');
    piege.setAttribute('aria-hidden', 'true');
    piege.style.cssText = 'position:absolute!important;left:-10000px!important;width:1px;height:1px;overflow:hidden';
    piege.innerHTML = '<label>Ne pas remplir<input type="text" name="site_web" tabindex="-1" autocomplete="off"></label>';
    form.appendChild(piege); form.dataset.ouvert = String(Date.now());
  }
  /* renvoie un message d'erreur, ou '' si l'envoi est accepté */
  function controler(form, quota = { nom: 'form', max: 5, fenetreMs: 10 * 60 * 1000 }) {
    const pi = form.querySelector('[name="site_web"]');
    if (pi && pi.value) return 'Envoi refusé.';
    if (Date.now() - (+form.dataset.ouvert || 0) < 2000) return 'Envoi trop rapide : patientez un instant puis réessayez.';
    const now = Date.now(), L = (lire('quota:' + quota.nom) || []).filter(t => now - t < quota.fenetreMs);
    if (L.length >= quota.max) return 'Trop de demandes envoyées depuis cet appareil. Réessayez dans quelques minutes.';
    L.push(now); ecrire('quota:' + quota.nom, L);
    return '';
  }
  return { verrou, echec, reussite, restantes, dureeTexte, proteger, controler };
})();

/* Libellés des colonnes pour l'affichage en cartes des tableaux sur mobile (anciennement script inline de index.html) */
new MutationObserver(() => {
  for (const c of document.querySelectorAll('.stack td:not([data-l])')) {
    let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan;
    c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || '';
  }
}).observe(document, { childList: true, subtree: true });

/* Bouton « Réessayer » de l'écran hors connexion (remplace un gestionnaire onclick inline) */
document.addEventListener('click', e => { if (e.target.closest('[data-recharger]')) location.reload(); });
