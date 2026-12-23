// Scènes, démos et contact. Aucune bibliothèque externe.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (p, a, b) => borne((p - a) / (b - a)), doux = t => t * t * (3 - 2 * t);
  const racine = document.documentElement, reduit = matchMedia('(prefers-reduced-motion: reduce)');
  const sombre = '#0b0a0a';

  // heure au Bénin
  const hr = $('#heure'), fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Porto-Novo' });
  const tic = () => { hr.textContent = fmt.format(new Date()); setTimeout(tic, 60050 - Date.now() % 60000); }; tic();

  // menu du téléphone
  const menu = $('.menu');
  $('.ouvrir-menu').onclick = () => menu.showModal();
  $('.fermer-menu').onclick = () => menu.close();
  $$('a', menu).forEach(a => a.onclick = () => menu.close());

  // rubrique en cours dans la barre
  const liens = $$('.barre nav a');
  const vu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) liens.forEach(l => l.hash === '#' + e.target.id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -54%' });
  $$('main>section[id]').forEach(s => vu.observe(s));

  // constat : les mots s'allument au fil du défilement
  const pm = $('.mots'), mots = pm.textContent.trim().split(/\s+/);
  pm.innerHTML = `<span class="sr">${mots.join(' ')}</span><span aria-hidden="true">${mots.map(m => `<i>${m}</i>`).join(' ')}</span>`;
  const sm = $$('i', pm);

  /* ---------- SQLair : résultats réels de la base d'exemple (python -m sqlair.demo --date-fin 2026-12-15) ---------- */
  const fcfa = n => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0') + '\u00a0F';
  const mois = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const ca = [2174600, 2369200, 2134000, 2859300, 2358200, 2880000, 3537800, 2380400, 2627600, 3010000, 3163800, 2120500];
  const corps = $('.reponse-corps');
  const courbe = () => {
    const W = Math.max(260, corps.clientWidth), H = corps.clientHeight, g = 40, b = H - 28, h = 44, max = 4e6;
    const X = i => g + 6 + i * (W - g - 26) / 11, Y = v => b - v / max * (b - h), pas = W < 560 ? 3 : 1;
    const pts = ca.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L'), top = ca.indexOf(Math.max(...ca));
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe du chiffre d'affaires mensuel en 2026, sommet en juillet à 3 537 800 francs">
      <defs><linearGradient id="deg" x2="0" y2="1"><stop stop-color="#ff8a1f" stop-opacity=".38"/><stop offset="1" stop-color="#ff8a1f" stop-opacity="0"/></linearGradient></defs>
      ${[0, 1, 2, 3, 4].map(m => `<line x1="${g}" x2="${W}" y1="${Y(m * 1e6)}" y2="${Y(m * 1e6)}" stroke="#ffffff1f"/><text x="0" y="${Y(m * 1e6) + 4}">${m ? m + ' M' : 0}</text>`).join('')}
      ${mois.map((m, i) => i % pas ? '' : `<text x="${X(i)}" y="${H - 4}" text-anchor="middle">${m}</text>`).join('')}
      <path class="aire" d="M${X(0)} ${b}L${pts}L${X(11)} ${b}Z" fill="url(#deg)"/>
      <path class="trace" pathLength="1" d="M${pts}" fill="none" stroke="#ff8a1f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <circle class="pt" cx="${X(top)}" cy="${Y(ca[top])}" r="7" fill="#f4f3f0"/></svg><div class="bulle verre" aria-hidden="true" style="--l:${W}px"><b></b><span></span></div>`;
  };
  // la bulle de verre se pose sur le mois survolé
  const noms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const viser = i => {
    const W = Math.max(260, corps.clientWidth), b = corps.clientHeight - 28, x = 46 + i * (W - 66) / 11, y = b - ca[i] / 4e6 * (b - 44), u = $('.bulle', corps), pt = $('.pt', corps);
    u.style.setProperty('--x', x + 'px'); u.style.setProperty('--y', y + 'px'); u.firstChild.textContent = fcfa(ca[i]); u.lastChild.textContent = noms[i]; pt.setAttribute('cx', x); pt.setAttribute('cy', y); pt.style.cx = x + 'px'; pt.style.cy = y + 'px';
  };
  corps.addEventListener('pointermove', e => { if (q !== 'mois') return; const r = corps.getBoundingClientRect(); viser(Math.round(borne((e.clientX - r.left - 46) / (r.width - 66)) * 11)); }, { passive: true });
  corps.addEventListener('pointerleave', () => { if (q === 'mois') viser(6); });
  const clients = [['Clinique Espérance', 5488300], ['Boutique Dantokpa Express', 5214700], ['Supérette La Lagune', 4779850], ['Imprimerie du Plateau', 3660000], ['Cybercafé Connexion', 3328850]];
  const stock = [['Eau de Javel 5 L', 6, 20], ['Riz parfumé 25 kg', 14, 30], ['Cahier 200 pages, lot de 10', 19, 30], ["Jus d'ananas, pack de 12", 20, 30], ['Détergent 5 kg', 10, 20], ['Savon de ménage, carton', 17, 20]].sort((a, b) => a[1] - a[2] - b[1] + b[2]);
  const rep = {
    mois: { t: "Chiffre d'affaires par mois en 2026, en francs CFA", c: courbe, s: "SELECT strftime('%Y-%m', date_commande) AS mois,\n       SUM(total) AS chiffre_affaires_fcfa\nFROM soldes_commandes\nWHERE strftime('%Y', date_commande) = '2026'\nGROUP BY mois ORDER BY mois;" },
    clients: { t: 'Vos cinq meilleurs clients', c: () => `<div class="barres">${clients.map(([n, v], i) => `<div><span>${n}</span><i style="--w:${v / 54883}%;--n:${i}"></i><b>${fcfa(v)}</b></div>`).join('')}</div>`, s: 'SELECT c.nom AS client, SUM(s.total) AS chiffre_affaires_fcfa\nFROM soldes_commandes s JOIN clients c ON s.client_id = c.id\nGROUP BY c.id ORDER BY chiffre_affaires_fcfa DESC LIMIT 5;' },
    stock: { t: 'Six produits sont sous leur seuil', c: () => `<table class="stock"><thead><tr><th scope="col">Produit</th><th scope="col">Seuil</th><th scope="col">En stock</th></tr></thead><tbody>${stock.map(([p, q, s], i) => `<tr style="--n:${i}"><td>${p}</td><td>${s}</td><td>${q}</td></tr>`).join('')}</tbody></table>`, s: 'SELECT produit, quantite, seuil_alerte FROM stock_actuel\nWHERE quantite <= seuil_alerte\nORDER BY quantite - seuil_alerte;' }
  };
  let q = 'mois';
  const montrer = () => { const r = rep[q]; $('.reponse-titre').textContent = r.t; corps.innerHTML = r.c(); $('.calcul code').textContent = r.s; if (q === 'mois') viser(6); };
  const bq = $$('.sqlair .questions button');
  bq.forEach(b => b.onclick = () => { q = b.dataset.q; bq.forEach(x => x.setAttribute('aria-pressed', x === b)); montrer(); });
  montrer();
  let l0 = corps.clientWidth;
  new ResizeObserver(() => { if (corps.clientWidth !== l0) { l0 = corps.clientWidth; if (q === 'mois') montrer(); } }).observe(corps);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { if (q === 'mois') montrer(); o.disconnect(); } }, { threshold: .5 }).observe(corps);

  /* ---------- Vigia : les 121 sources réelles du projet se rangent dans la page ---------- */
  const SOURCES = ["OpenAI", "Google DeepMind", "Google AI", "Hugging Face", "Simon Willison", "TechCrunch IA", "The Verge IA", "ActuIA", "GitHub Blog", "GitHub Changelog", "Python Insider", "Real Python", "Stack Overflow Blog", "Martin Fowler", "Developpez", "Le Journal du hacker", "Agence Ecofin", "TechCabal", "Disrupt Africa", "TechAfrica News", "Digital Business Africa", "CIO Mag", "La Nouvelle Tribune", "24h au Bénin", "We Are Tech Africa", "Bénin numérique", "Opportunities for Africans", "Opportunity Desk", "Devpost", "Google Trends Bénin", "Google Trends France", "Google Trends États-Unis", "Hacker News", "GitHub (dépôts de la semaine)", "Wikipédia FR (pages les plus vues)", "À la une", "Setondji Hub", "Le Matinal, avis et communiqués", "Le Matinal, annonces", "Emploi BSM Groupe", "SRTB, appels et recrutements", "ASIN, offres d'emploi", "ASIN, appels d'offres", "Crossing Hurdles", "Matthew Berman", "Two Minute Papers", "AI Explained", "Matt Wolfe", "Underscore_", "Defend Intelligence", "Fireship", "The PrimeTime", "ArjanCodes", "Grafikart", "cocadmin", "BBC Afrique", "africanews", "TechCabal", "France 24", "RFI", "TV5MONDE Info", "Le Monde", "BFMTV", "HugoDécrypte", "Marques Brownlee", "Veritasium", "Cleo Abram", "Financial Afrik", "How we made it in Africa", "Maddyness", "Le Monde Économie", "TechCrunch Startups", "Harvard Business Review", "Alex Hormozi", "Y Combinator", "My First Million", "Starter Story", "Ali Abdaal", "Finary", "S'investir", "The Plain Bagel", "Blog du Modérateur", "Siècle Digital", "Social Media Today", "Social Media Examiner", "Metricool", "Creapills", "Digiday", "Marketing Brew", "Creative Bloq", "It's Nice That", "Design Week", "Figma", "Business of Fashion", "Glossy", "The Futur", "Satori Graphics", "PiXimperfect", "Adobe Creative Cloud", "Jade Beason", "Vanessa Lau", "GaryVee", "Loïc Prigent", "ComfyUI", "The Interline", "PetaPixel, images IA", "Runway", "Theoretically Media", "Future Tech Pilot", "Sebastian Kamph", "Wade McMaster", "Tao Prompts", "Youri van Hofwegen", "Dan Kieft", "pixaroma", "Curious Refuge", "Codeur.com", "We Work Remotely, création", "We Work Remotely, marketing", "We Work Remotely, développement", "Real Work From Anywhere"];
  const vig = $('.vigia'), scene = $('.vigia-scene'), cvv = $('canvas', scene), cx = cvv.getContext('2d'), page = $('.vigia-page');
  let etiq = [], VW = 0, VH = 0;
  const hasard = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const placer = () => {
    scene.style.setProperty('--haut', Math.round($('.vigia-apres').offsetTop + $('.vigia-apres').offsetHeight + 16) + 'px');
    VW = scene.clientWidth; VH = scene.clientHeight; const d = Math.min(devicePixelRatio || 1, 2);
    cvv.width = VW * d; cvv.height = VH * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const mob = VW < 700, col = mob ? 6 : 11, lig = Math.ceil(SOURCES.length / col), pw = page.offsetWidth, px = (VW - pw) / 2, py = page.offsetTop, vis = VH - py;
    const cc = mob ? 5 : 11, ll = Math.ceil(SOURCES.length / cc);
    cx.font = '550 16px "Mona Sans",sans-serif';
    etiq = SOURCES.map((nom, i) => {
      const c = i % col, l = Math.floor(i / col), z = hasard(i + 300);
      // les sources laissent la place à la phrase du milieu
      const x0 = (c + .5 + (hasard(i) - .5) * .7) / col * VW; let y0 = (l + .5 + (hasard(i + 99) - .5) * .6) / lig * VH;
      const rx = VW * (mob ? .62 : .43), ry = VH * (mob ? .17 : .2), ex = (x0 - VW / 2) / rx, ey = (y0 - VH / 2) / ry;
      if (Math.hypot(ex, ey) < 1) y0 = VH / 2 + Math.sign(ey || 1) * ry * Math.sqrt(1 - Math.min(.98, ex * ex)) * (1 + hasard(i + 13) * .5);
      return {
        nom, w: cx.measureText(nom).width, x0, y0,
        x1: px + (i % cc + .5) / cc * pw, y1: py + (Math.floor(i / cc) + .5) / ll * vis, e: (mob ? .56 : .66) + z * (mob ? .22 : .5), plein: z > .8, d: hasard(i + 7) * .35, a: hasard(i + 50) * 6.28
      };
    }).sort((a, b) => a.e - b.e);
  };
  const peindreVigia = (p, t) => {
    cx.clearRect(0, 0, VW, VH); const g = part(p, .14, .6), fond = 1 - part(p, .52, .68); if (fond <= 0) return;
    cx.textBaseline = 'middle'; cx.textAlign = 'center';
    for (const s of etiq) {
      const k = doux(part(g, s.d, s.d + .65)), f = 1 - k, tour = Math.sin(k * Math.PI);
      const x = s.x0 + (s.x1 - s.x0) * k + Math.sin(t / 1900 + s.a) * 9 * f + tour * Math.cos(s.a) * VW * .07;
      const y = s.y0 + (s.y1 - s.y0) * k + Math.cos(t / 2300 + s.a) * 9 * f + tour * Math.sin(s.a) * VH * .08;
      const e = s.e * (1 - k * .45), w = s.w + 30, h = 36;
      cx.save(); cx.translate(x, y); cx.scale(e, e); cx.globalAlpha = fond * (s.plein ? 1 : .42 + s.e * .35 + k * .2);
      cx.beginPath(); cx.roundRect(-w / 2, -h / 2, w, h, 18); cx.fillStyle = s.plein ? sombre : '#fff'; cx.fill();
      cx.fillStyle = s.plein ? '#f4f3f0' : sombre; cx.fillText(s.nom, 0, 1); cx.restore();
    }
  };

  /* ---------- StatClair ---------- */
  const cmp = $('.comparer'), curseur = $('input', cmp); let mainCmp = false;
  curseur.oninput = e => { mainCmp = true; cmp.style.setProperty('--p', e.target.value + '%'); };

  /* ---------- PacifIA ---------- */
  const orbe = $('.orbe'), yeux = $('.yeux'), dit = $('.fia-dit'), conf = $('.confirmer'), obj = n => $('.' + n);
  $$('.musique i').forEach((x, i) => x.style.setProperty('--n', i));
  const regarder = (x, y) => { const r = orbe.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 420) * r.width * .11; yeux.style.setProperty('--ex', dx / d * f + 'px'); yeux.style.setProperty('--ey', dy / d * f + 'px'); };
  const regarderObjet = n => { const r = obj(n).getBoundingClientRect(); regarder(r.left + r.width / 2, r.top + r.height / 2); };
  addEventListener('pointermove', e => { const r = orbe.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) regarder(e.clientX, e.clientY); }, { passive: true });
  const parler = t => { dit.textContent = t; orbe.classList.remove('parle'); void orbe.offsetWidth; orbe.classList.add('parle'); };
  const bo = $$('[data-ordre]'), ordre = o => bo.find(b => b.dataset.ordre === o);
  const agir = {
    firefox() { const n = obj('navigateur'), o = n.dataset.etat === 'ferme'; n.dataset.etat = o ? 'ouvert' : 'ferme'; parler(o ? "J'ouvre Firefox." : 'Je ferme Firefox.'); ordre('firefox').textContent = o ? 'Fia, ferme Firefox' : 'Fia, ouvre Firefox'; regarderObjet('navigateur'); },
    musique() { const n = obj('musique'), o = n.dataset.etat === 'joue'; n.dataset.etat = o ? 'pause' : 'joue'; parler(o ? 'La musique est en pause.' : 'Je relance la musique.'); ordre('musique').textContent = o ? 'Fia, relance la musique' : 'Fia, mets la musique en pause'; regarderObjet('musique'); },
    notes() { if (obj('fichier').dataset.etat === 'parti') { obj('fichier').dataset.etat = 'la'; parler("J'ai remis notes.txt."); ordre('notes').textContent = 'Fia, supprime notes.txt'; } else { parler('Supprimer notes.txt ? Vous confirmez ?'); conf.hidden = false; } regarderObjet('fichier'); }
  };
  bo.forEach(b => b.onclick = () => { conf.hidden = true; agir[b.dataset.ordre](); });
  $$('button', conf).forEach(b => b.onclick = () => { conf.hidden = true; if (b.dataset.rep === 'oui') { obj('fichier').dataset.etat = 'parti'; parler("C'est supprimé."); ordre('notes').textContent = 'Fia, remets notes.txt'; } else parler('Je le garde.'); ordre('notes').focus({ preventScroll: true }); });
  new IntersectionObserver(e => $('.bureau').classList.toggle('hors', !e[0].isIntersecting)).observe($('.bureau'));

  /* ---------- Méthode ---------- */
  const met = $('.methode'), chan = $('.chantier'), etapes = $$('.methode ol li');
  $$('.discussion p').concat($$('.controles li')).forEach((x, i) => x.style.setProperty('--n', i % 4));
  let etape = 0;
  const allerA = n => { if (n === etape) return; etape = n; chan.dataset.etape = n; etapes.forEach((l, i) => i === n - 1 ? l.setAttribute('data-actif', '') : l.removeAttribute('data-actif')); };

  /* ---------- une seule boucle pour toutes les scènes, active seulement quand quelque chose bouge ---------- */
  let calme = false, raf = 0; const lis = {}, barre = $('.barre'), sombres = $$('.ouverture,.noire:not(.statclair),.contact');
  const avance = el => { const r = el.getBoundingClientRect(); return { p: borne(-r.top / Math.max(1, r.height - innerHeight)), vu: r.top < innerHeight && r.bottom > 0, r }; };
  const lisser = (n, v) => { const a = lis[n] ?? v, s = a + (v - a) * .16; return lis[n] = Math.abs(v - s) < .0005 ? v : s; };
  const boucle = t => {
    raf = 0; let encore = false;
    const rm = pm.getBoundingClientRect();
    if (rm.top < innerHeight && rm.bottom > 0) { const p = part(innerHeight * .86 - rm.top, 0, innerHeight * .36 + rm.height * .8) * (sm.length + 5); sm.forEach((s, i) => s.style.setProperty('--o', calme ? 1 : (.16 + .84 * borne((p - i) / 5)).toFixed(2))); }
    barre.dataset.fond = sombres.some(s => { const r = s.getBoundingClientRect(); return r.top < 42 && r.bottom > 42; }) ? 'sombre' : 'clair';
    if (!calme) {
      const v = avance(vig);
      if (v.vu) {
        // les étapes tiennent dans les 82 premiers centièmes ; ensuite la page glisse sous le verre
        const vp = lisser('v', v.p), p = Math.min(1, vp / .82); peindreVigia(p, t);
        scene.style.setProperty('--monte', (part(vp, .74, 1) * Math.max(0, Math.min(page.offsetHeight - (VH - page.offsetTop), VH * .75))).toFixed(1) + 'px');
        scene.style.setProperty('--avant', (1 - part(p, .13, .22)).toFixed(3)); scene.style.setProperty('--page', doux(part(p, .46, .74)).toFixed(3)); const ap = doux(part(p, .62, .82));
        scene.style.setProperty('--apres', ap.toFixed(3)); $('.vigia-apres').style.visibility = ap < .02 ? 'hidden' : ''; if (p < .68 || vp !== v.p) encore = true;
      }
      const c = cmp.getBoundingClientRect();
      if (!mainCmp && c.top < innerHeight && c.bottom > 0) { const p = lisser('c', part(innerHeight - c.top, c.height * .35, c.height * 1.15)); cmp.style.setProperty('--p', 88 - p * 38 + '%'); curseur.value = 88 - p * 38; if (p > 0 && p < 1) encore = true; }
      const k = avance(met); if (k.vu) allerA(1 + Math.min(3, Math.floor(k.p * 4)));
    }
    if (encore) reveiller();
  };
  const reveiller = () => { if (!raf) raf = requestAnimationFrame(boucle); };
  const regler = () => {
    calme = reduit.matches || innerHeight < 440; racine.classList.toggle('calme', calme); met.classList.toggle('animee', !calme);
    if (calme) { etape = 0; chan.dataset.etape = 4; etapes.forEach(l => l.removeAttribute('data-actif')); ['--avant', '--apres', '--page', '--monte'].forEach(n => scene.style.removeProperty(n)); $('.vigia-apres').style.visibility = ''; } else placer();
    reveiller();
  };
  addEventListener('scroll', reveiller, { passive: true }); addEventListener('resize', regler); reduit.addEventListener('change', regler);
  regler(); document.fonts?.ready.then(() => { if (!calme) placer(); reveiller(); });

  /* ---------- entrées : chaque bloc arrive une fois ; ceux qui apparaissent ensemble se suivent ---------- */
  if (!reduit.matches && 'IntersectionObserver' in window) {
    const blocs = $$('.logiciels>.titre,.carte,.carte>header>*,.questions button,.reponse,.calcul,.carte>footer>*,.bureau,.autres li,.methode .titre,.methode ol,.tel,.apropos h2,.apropos p,.photo,.faq details,.delai,.contact h2,fieldset label,.champ,.contact .actions>*,.contact form>.note');
    const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--d', Math.min(i, 8) * 75 + 'ms'); e.target.classList.add('vu'); io.unobserve(e.target); }), { rootMargin: '0px 0px -7%' });
    // un bloc dépassé d'un défilement rapide ne doit jamais rester caché
    addEventListener('scroll', () => blocs.forEach(b => { if (b.classList.contains('ent') && !b.classList.contains('vu') && b.getBoundingClientRect().bottom < 0) { io.unobserve(b); b.classList.remove('ent'); } }), { passive: true });
    blocs.forEach(b => { b.classList.add('ent'); io.observe(b); b.addEventListener('animationend', e => { if (e.target === b) { b.classList.remove('ent', 'vu'); b.style.removeProperty('--d'); } }); });
  }

  /* ---------- À propos : le relief s'ouvre sous la souris, les outils grossissent comme dans un dock ---------- */
  const photo = $('.photo'), lg = $('.photo-lignes'), dock = $('.dock'), outils = $$('li', dock), souris = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const charger = () => { if (lg.dataset.src) { lg.src = lg.dataset.src; delete lg.dataset.src; } };
  if (souris) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { charger(); o.disconnect(); } }).observe(photo);
  const eclairer = e => { charger(); const r = photo.getBoundingClientRect(); photo.style.setProperty('--px', e.clientX - r.left + 'px'); photo.style.setProperty('--py', e.clientY - r.top + 'px'); photo.classList.toggle('ouverte', !e.target.closest('.dock')); };
  photo.addEventListener('pointermove', eclairer, { passive: true }); photo.addEventListener('pointerdown', eclairer, { passive: true });
  for (const n of ['pointerleave', 'pointercancel', 'pointerup']) photo.addEventListener(n, e => { if (n !== 'pointerup' || e.pointerType !== 'mouse') photo.classList.remove('ouverte'); });
  if (souris && !reduit.matches) {
    let centres = [];
    dock.addEventListener('pointerenter', () => { centres = outils.map(o => { const r = o.getBoundingClientRect(); return r.left + r.width / 2; }); });
    dock.addEventListener('pointermove', e => outils.forEach((o, i) => o.style.setProperty('--g', (1 + .55 * Math.max(0, Math.cos(Math.min(1, Math.abs(e.clientX - centres[i]) / 130) * Math.PI / 2))).toFixed(3))), { passive: true });
    dock.addEventListener('pointerleave', () => outils.forEach(o => o.style.removeProperty('--g')));
  }

  /* ---------- halo des cartes noires ---------- */
  $$('.noire').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--hx', e.clientX - r.left + 'px'); c.style.setProperty('--hy', e.clientY - r.top + 'px'); }, { passive: true }));

  /* ---------- verre liquide : les bords courbent ce qui passe derrière (Chrome et Edge ; ailleurs, verre dépoli) ---------- */
  if (navigator.userAgentData?.brands.some(b => b.brand === 'Chromium')) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(svg);
    const courber = (el, id, bord, force, flou) => {
      const f = document.createElementNS(NS, 'filter'); f.id = id; svg.append(f); let w0 = 0, h0 = 0;
      const faire = () => {
        const w = el.offsetWidth, h = el.offsetHeight; if (!w || w === w0 && h === h0) return; w0 = w; h0 = h;
        const c = document.createElement('canvas'), x = c.getContext('2d'), d = x.createImageData(w, h), R = Math.min(w, h) / 2; c.width = w; c.height = h;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          // distance au bord d'une pilule, et direction vers l'extérieur
          const cx = borne(i + .5, R, w - R), cy = borne(j + .5, R, h - R), dx = i + .5 - cx, dy = j + .5 - cy, l = Math.hypot(dx, dy) || 1, k = borne(1 - (R - l) / bord) ** 2, o = (j * w + i) * 4;
          d.data[o] = 128 - dx / l * k * 127; d.data[o + 1] = 128 - dy / l * k * 127; d.data[o + 2] = 128; d.data[o + 3] = 255;
        }
        x.putImageData(d, 0, 0);
        f.innerHTML = ''; for (const [a, v] of [['x', 0], ['y', 0], ['width', w], ['height', h], ['filterUnits', 'userSpaceOnUse'], ['color-interpolation-filters', 'sRGB']]) f.setAttribute(a, v);
        const im = document.createElementNS(NS, 'feImage'), dp = document.createElementNS(NS, 'feDisplacementMap');
        for (const [a, v] of [['href', c.toDataURL()], ['x', 0], ['y', 0], ['width', w], ['height', h], ['result', 'm']]) im.setAttribute(a, v);
        for (const [a, v] of [['in', 'SourceGraphic'], ['in2', 'm'], ['scale', force], ['xChannelSelector', 'R'], ['yChannelSelector', 'G']]) dp.setAttribute(a, v);
        f.append(im, dp); el.style.setProperty('--lentille', `blur(${flou}px) url(#${id}) saturate(1.7)`); el.classList.add('lentille');
      };
      new ResizeObserver(faire).observe(el); faire();
    };
    if (!matchMedia('(prefers-reduced-transparency: reduce),(prefers-contrast: more)').matches) { courber(barre, 'v-barre', 22, 46, 5); courber($('.poignee'), 'v-loupe', 34, 60, 0); }
  }

  /* ---------- contact ---------- */
  const f = $('#demande'), TEL = '22946533458', mail = $('#par-mail'); let outil = new URLSearchParams(location.search).get('outil') === 'Vigia' ? 'Vigia' : '';
  const texte = () => {
    const b = f.besoin.value, m = f.message.value.trim();
    return ["Bonjour Pacifique, j'ai vu votre site.", outil && `Je veux un outil comme ${outil}.`, b && `Il me faut : ${b}.`, m].filter(Boolean).join('\n');
  };
  const lierMail = () => { mail.href = 'mailto:ppassocle@gmail.com?subject=' + encodeURIComponent('Un projet de logiciel') + '&body=' + encodeURIComponent(texte()); };
  f.addEventListener('input', lierMail); lierMail();
  f.onsubmit = e => { e.preventDefault(); open(`https://wa.me/${TEL}?text=` + encodeURIComponent(texte()), '_blank', 'noopener'); };
  $$('[data-outil]').forEach(a => a.onclick = () => { outil = a.dataset.outil; if (!f.message.value) f.message.placeholder = `Un outil comme ${outil}, mais pour…`; lierMail(); });

  const cp = $('#copier'), tc = $('span', cp), base = tc.textContent; let mt;
  cp.onclick = async () => {
    try { await navigator.clipboard.writeText(cp.dataset.mail); tc.textContent = 'E-mail copié'; $('#etat-copie').textContent = 'Adresse e-mail copiée'; }
    catch { location.href = 'mailto:' + cp.dataset.mail; return; }
    clearTimeout(mt); mt = setTimeout(() => { tc.textContent = base; $('#etat-copie').textContent = ''; }, 2200);
  };
})();
