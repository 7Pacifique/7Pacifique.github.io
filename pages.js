// Page Vigia et page introuvable
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // les yeux de Fia suivent la souris
  const orbe = $('.orbe');
  if (orbe) addEventListener('pointermove', e => { const r = orbe.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, f = Math.min(1, d / 420) * r.width * .11, s = $('.yeux').style; s.setProperty('--ex', x / d * f + 'px'); s.setProperty('--ey', y / d * f + 'px'); }, { passive: true });

  const barre = $('.barre'); if (!barre) return;
  const sombres = $$('.h-noir,.h-contact'), teinter = () => { barre.dataset.fond = sombres.some(s => { const r = s.getBoundingClientRect(); return r.top < 42 && r.bottom > 42; }) ? 'sombre' : 'clair'; };
  addEventListener('scroll', teinter, { passive: true }); teinter();

  // regrouper les titres : une fois à l'arrivée, puis au clic
  const tri = $('.tri'), bt = $('button', tri), ranger = o => { tri.dataset.range = o ? 'oui' : 'non'; bt.textContent = o ? 'Mélanger' : 'Regrouper'; };
  bt.onclick = () => { ranger(tri.dataset.range !== 'oui'); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => { if (tri.dataset.range === 'non') ranger(true); }, 900); } }, { threshold: .6 }).observe(tri);

  // couper une IA
  const ias = $$('[data-ia]'), sortie = $('.sortie'), etat = $('.etat');
  const jouer = () => {
    const [a, b] = ias.map(x => x.getAttribute('aria-pressed') === 'true'), sert = a ? 0 : b ? 1 : -1;
    ias.forEach((x, i) => { x.classList.toggle('sert', i === sert); $('small', x).textContent = [a, b][i] ? (i === sert ? 'répond' : 'en réserve') : 'coupé'; });
    sortie.textContent = sert < 0 ? 'Collecte gardée' : 'Résumé sur Telegram'; sortie.classList.toggle('garde', sert < 0);
    etat.textContent = ["Groq fait le tri. Gemini attend, au cas où.", "Groq est coupé : Gemini prend le relais, vous ne voyez pas la différence.", "Aucune IA ne répond. Les articles sont gardés pour la tournée suivante."][sert < 0 ? 2 : sert];
  };
  ias.forEach(x => x.onclick = () => { x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true'); jouer(); }); jouer();

  // entrées
  if (calme) return;
  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--d', i * 80 + 'ms'); e.target.classList.add('vu'); io.unobserve(e.target); }), { rootMargin: '0px 0px -7%' });
  const blocs = $$('.h-duo h2,.h-duo p,.panne li,.tri>.bouton,.h-fin>*,.h-contact .large>*,.avis').filter(b => !b.closest('.avis') || b.matches('.avis p'));
  addEventListener('scroll', () => blocs.forEach(b => { if (b.classList.contains('ent') && !b.classList.contains('vu') && b.getBoundingClientRect().bottom < 0) { io.unobserve(b); b.classList.remove('ent'); } }), { passive: true });
  blocs.forEach(b => { b.classList.add('ent'); io.observe(b); b.addEventListener('animationend', e => { if (e.target === b) b.classList.remove('ent', 'vu'); }); });
})();
