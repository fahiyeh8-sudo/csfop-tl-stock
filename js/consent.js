/* CSFOP-TL STOCK — consentement aux cookies et traceurs
   Catégories :
   - nécessaires : stockage local du navigateur indispensable au fonctionnement (session, données hors ligne,
     préférences, sécurité). Toujours actifs, ils ne demandent pas de consentement.
   - mesure d'audience : statistiques de fréquentation. AUCUN outil n'est installé aujourd'hui ;
     tout futur script devra attendre CSFOP_CONSENT.accepte('audience').
   - contenus externes : contenus de services tiers (vidéos hébergées ailleurs, partage vers des réseaux sociaux).
     Même règle : CSFOP_CONSENT.accepte('externes').
   Le choix est conservé 6 mois, puis redemandé. Un lien [data-cookies] rouvre les préférences à tout moment. */
const CSFOP_CONSENT = (() => {
  const CLE = 'csfop:consentement', VERSION = 1, DUREE = 182 * 24 * 3600 * 1000;
  const CATS = [
    { id: 'necessaires', titre: 'Nécessaires', fixe: true, txt: 'Indispensables au fonctionnement : session de connexion, données de l’application enregistrées dans ce navigateur, préférences d’affichage et protections de sécurité. Ils ne peuvent pas être désactivés.' },
    { id: 'audience', titre: 'Mesure d’audience', txt: 'Statistiques anonymes de fréquentation pour améliorer l’application. Aucun outil de mesure n’est actuellement installé : ce choix s’appliquera s’il en est ajouté un.' },
    { id: 'externes', titre: 'Contenus externes', txt: 'Contenus provenant de services tiers (vidéos hébergées ailleurs, boutons de partage vers les réseaux sociaux), susceptibles de déposer leurs propres cookies.' }
  ];
  const ecoute = [];
  const lire = () => { try { const c = JSON.parse(localStorage.getItem(CLE) || 'null'); return c && c.v === VERSION && Date.now() - c.date < DUREE ? c : null; } catch (e) { return null; } };
  const ecrire = choix => { const c = { v: VERSION, date: Date.now(), ...choix }; try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { } ecoute.forEach(f => { try { f(c); } catch (e) { } }); };
  const accepte = cat => cat === 'necessaires' || !!(lire() || {})[cat];

  let css = false;
  function styles() {
    if (css) return; css = true;
    const s = document.createElement('style');
    s.textContent = `#ckB{position:fixed;left:16px;right:16px;bottom:16px;z-index:9000;max-width:760px;margin:0 auto;background:#0b2545;color:#f1f5fb;border-radius:14px;padding:16px 18px;box-shadow:0 12px 40px #0006;font:14px/1.5 Inter,system-ui,sans-serif}
#ckB h2{font:700 16px 'Inter Tight',Inter,sans-serif;margin:0 0 6px;color:#fff}#ckB p{margin:0 0 12px;color:#dbe6f5}#ckB a{color:#ffc58a}
.ckR{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}
.ckBtn{min-height:42px;padding:8px 16px;border-radius:8px;border:1px solid #ffffff55;background:transparent;color:#fff;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
.ckBtn.p{background:#f28c28;border-color:#f28c28;color:#1b1000}.ckBtn:focus-visible{outline:3px solid #ffc58a;outline-offset:2px}
#ckM{position:fixed;inset:0;z-index:9001;background:#0009;display:grid;place-items:center;padding:16px}
#ckM .bx{background:#fff;color:#122033;max-width:560px;width:100%;max-height:90vh;overflow:auto;border-radius:14px;padding:20px;font:14px/1.5 Inter,system-ui,sans-serif}
#ckM h2{font:700 19px 'Inter Tight',Inter,sans-serif;margin:0 0 8px}#ckM .cat{border:1px solid #dfe6ef;border-radius:10px;padding:12px;margin:10px 0}
#ckM .cat label{display:flex;gap:10px;align-items:center;font-weight:600;color:#122033;font-size:15px}#ckM .cat input{width:20px;height:20px}
#ckM .cat p{margin:6px 0 0;color:#46566b}#ckM .ckBtn{color:#122033;border-color:#b7c4d4}#ckM .ckBtn.p{color:#1b1000}
@media(max-width:560px){#ckB{left:8px;right:8px;bottom:8px;padding:12px 14px;font-size:13px}#ckB h2{font-size:15px;margin-bottom:4px}#ckB p{margin-bottom:10px}.ckR{gap:6px}.ckR .ckBtn{flex:1 1 0;padding:8px 6px;font-size:13px;min-height:44px}}`;
    document.head.appendChild(s);
  }
  function fermerBandeau() { const b = document.getElementById('ckB'); if (b) b.remove(); }
  function bandeau() {
    styles(); if (document.getElementById('ckB')) return;
    const b = document.createElement('section'); b.id = 'ckB'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Consentement aux cookies');
    b.innerHTML = `<h2>Vos choix sur les cookies</h2><p>CSFOP-TL STOCK n’utilise que le stockage nécessaire à son fonctionnement. Les cookies facultatifs (audience, contenus externes) ne sont utilisés qu’avec votre accord, modifiable à tout moment. <a href="confidentialite.html#cookies">En savoir plus</a></p>
<div class="ckR"><button type="button" class="ckBtn" data-ck="perso">Personnaliser</button><button type="button" class="ckBtn" data-ck="refuser">Tout refuser</button><button type="button" class="ckBtn p" data-ck="accepter">Tout accepter</button></div>`;
    b.addEventListener('click', e => {
      const a = e.target.closest('[data-ck]'); if (!a) return;
      if (a.dataset.ck === 'accepter') { ecrire({ audience: true, externes: true }); fermerBandeau(); }
      else if (a.dataset.ck === 'refuser') { ecrire({ audience: false, externes: false }); fermerBandeau(); }
      else preferences();
    });
    document.body.appendChild(b);
  }
  function preferences() {
    styles(); const actuel = lire() || {}; const avant = document.activeElement;
    const m = document.createElement('div'); m.id = 'ckM';
    m.innerHTML = `<div class="bx" role="dialog" aria-modal="true" aria-labelledby="ckT"><h2 id="ckT">Gérer les cookies</h2><p>Choisissez les catégories que vous acceptez. Les cookies nécessaires restent actifs.</p>
${CATS.map(c => `<div class="cat"><label><input type="checkbox" data-cat="${c.id}" ${c.fixe ? 'checked disabled' : actuel[c.id] ? 'checked' : ''}>${c.titre}${c.fixe ? ' (toujours actifs)' : ''}</label><p>${c.txt}</p></div>`).join('')}
<div class="ckR"><button type="button" class="ckBtn" data-m="refuser">Tout refuser</button><button type="button" class="ckBtn" data-m="accepter">Tout accepter</button><button type="button" class="ckBtn p" data-m="ok">Enregistrer mes choix</button></div></div>`;
    const fermer = () => { m.remove(); if (avant && avant.focus) avant.focus(); };
    m.addEventListener('click', e => {
      if (e.target === m) return fermer();
      const a = e.target.closest('[data-m]'); if (!a) return;
      if (a.dataset.m === 'accepter') ecrire({ audience: true, externes: true });
      else if (a.dataset.m === 'refuser') ecrire({ audience: false, externes: false });
      else { const v = {}; m.querySelectorAll('[data-cat]:not([disabled])').forEach(i => v[i.dataset.cat] = i.checked); ecrire(v); }
      fermerBandeau(); fermer();
    });
    m.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
    document.body.appendChild(m); m.querySelector('input:not([disabled]), button').focus();
  }
  document.addEventListener('click', e => { const a = e.target.closest('[data-cookies]'); if (a) { e.preventDefault(); preferences(); } });
  const demarrer = () => { if (!lire()) bandeau(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
  return { accepte, choix: lire, ouvrir: preferences, surChangement: f => ecoute.push(f) };
})();
