// Portrait d'ouverture (WebGL). La lumière suit le pointeur ; sur son passage, le visage montre son relief :
// des courbes de niveau tirées de la profondeur réelle de la photo.
// Sans WebGL, avec « réduire les animations » ou en économie de données, l'image fixe reste en place.
(() => {
  const boite = document.querySelector('.portrait'), cv = boite.querySelector('canvas'), hero = document.querySelector('.ouverture'), halo = document.querySelector('.halo');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;
  const vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;varying vec2 v;uniform sampler2D c,r,g,m;uniform vec3 L;uniform float A,T;
  void main(){vec4 t=texture2D(c,v);if(t.a<.004){gl_FragColor=vec4(0.);return;}
  vec4 rr=texture2D(r,v);vec2 xy=rr.xy*2.-1.;vec3 n=normalize(vec3(xy,sqrt(max(.02,1.-dot(xy,xy)))));
  vec3 lin=pow(t.rgb,vec3(2.2));
  vec3 l=vec3((L.x-v.x)*A,-(L.y-v.y),L.z);float d=length(l);l/=d;
  float nl=max(dot(n,l),0.),at=1./(1.+1.5*d*d);
  float rim=pow(1.-clamp(n.z,0.,1.),1.6)*clamp(n.x*.9+n.y*.45+.1,0.,1.);
  float sp=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),24.)*.035*at;
  vec3 o=lin*(vec3(.30,.20,.17)+vec3(3.3,2.64,1.848)*nl*at)+vec3(1.1,.506,.11)*rim*(.03+lin*2.2)+sp*vec3(1.,.8,.55)*nl;
  o=pow(clamp(o/(1.+o*.18),0.,1.),vec3(1./2.2));
  o=(vec3(dot(o,vec3(.3,.59,.11)))*.8+o*.2)*vec3(1.02,1.,.97);
  float k=texture2D(m,v).r+sin(v.x*31.+T*1.3)*sin(v.y*27.-T)*.045;
  float dedans=smoothstep(.34,.42,k),bord=dedans*(1.-smoothstep(.42,.5,k));
  float li=texture2D(g,v).r,on=.5+.5*sin(rr.b*15.-T*2.6);
  vec3 x=vec3(.043,.039,.039)+vec3(1.,.54,.12)*li*(.62+.6*on*on)+vec3(1.,.54,.12)*bord*.55;
  o=mix(o,x,dedans);gl_FragColor=vec4(o*t.a,t.a);}`;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return; }
    gl.attachShader(pr, o);
  }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n), uL = u('L'), uT = u('T');
  ['c', 'r', 'g', 'm'].forEach((n, i) => gl.uniform1i(u(n), i)); gl.uniform1f(u('A'), 1320 / 1260);
  const texture = (i, src) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  };

  // traînée : des points qui rétrécissent avec l'âge, dessinés dans un petit masque
  const MW = 264, MH = 252, VIE = 1700, masque = document.createElement('canvas'); masque.width = MW; masque.height = MH;
  const mx = masque.getContext('2d'), pinceau = document.createElement('canvas'); pinceau.width = pinceau.height = 128;
  { const p = pinceau.getContext('2d'), d = p.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(.45, '#ffffffb0'); d.addColorStop(1, '#fff0'); p.fillStyle = d; p.fillRect(0, 0, 128, 128); }
  let points = [], dernier = null, demi = 0, demiBut = 0;
  const poser = (x, y, t) => {
    if (dernier && t - dernier.t < 200) {
      const d = Math.hypot(x - dernier.x, y - dernier.y), n = Math.min(12, Math.floor(d / .035));
      for (let i = 1; i <= n; i++) points.push({ x: dernier.x + (x - dernier.x) * i / (n + 1), y: dernier.y + (y - dernier.y) * i / (n + 1), t });
      if (d < .012) return;
    }
    points.push({ x, y, t }); dernier = { x, y, t }; if (points.length > 90) points.splice(0, points.length - 90);
  };
  const peindreMasque = t => {
    points = points.filter(p => t - p.t < VIE);
    mx.globalCompositeOperation = 'source-over'; mx.fillStyle = '#000'; mx.fillRect(0, 0, MW, MH); mx.globalCompositeOperation = 'lighten';
    for (const p of points) { const a = 1 - (t - p.t) / VIE, r = MW * .2 * Math.sqrt(Math.min(1, a * 1.25)); mx.drawImage(pinceau, p.x * MW - r, p.y * MH - r, r * 2, r * 2); }
    // tant que le curseur est sur la photo, le relief reste ouvert sous lui
    if (demi > .02) { const q = MW * .25 * demi; mx.drawImage(pinceau, pos.x * MW - q, pos.y * MH - q, q * 2, q * 2); }
    gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, masque);
  };

  const repos = { x: .16, y: .30 }, pos = { ...repos }, but = { ...repos };
  let raf = 0, visible = true, pret = false, der = 0;
  const taille = () => {
    const w = Math.min(1320, Math.round(boite.clientWidth * Math.min(devicePixelRatio || 1, 2)));
    if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 1260 / 1320); gl.viewport(0, 0, cv.width, cv.height); }
  };
  const dessiner = t => {
    demi += (demiBut - demi) * .09; peindreMasque(t);
    gl.uniform3f(uL, pos.x, pos.y, .55); gl.uniform1f(uT, t / 1000 % 600); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const b = boite.getBoundingClientRect(), h = hero.getBoundingClientRect();
    halo.style.transform = `translate3d(${b.left - h.left + pos.x * b.width}px,${b.top - h.top + pos.y * b.height}px,0)`;
  };
  const relancer = () => { if (!raf && pret) raf = requestAnimationFrame(boucle); };
  const boucle = t => {
    raf = 0; if (!visible || document.hidden) return;
    pos.x += (but.x - pos.x) * .13; pos.y += (but.y - pos.y) * .13;
    // au repos, 30 images par seconde suffisent
    const vif = points.length || demi > .02 || Math.hypot(but.x - pos.x, but.y - pos.y) > .002;
    if (vif || t - der > 32) { der = t; dessiner(t); }
    relancer();
  };
  const suivre = e => {
    const b = boite.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    but.x = Math.min(1.35, Math.max(-.35, x)); but.y = Math.min(1.1, Math.max(-.15, y));
    const dessus = x > 0 && x < 1 && y > -.05 && y < 1; demiBut = dessus ? 1 : 0;
    if (dessus) poser(x, y, performance.now()); else dernier = null;
    relancer();
  };
  const quitter = () => { dernier = null; demiBut = 0; Object.assign(but, repos); relancer(); };
  // souris : au survol ; téléphone : sous le doigt
  for (const n of ['pointermove', 'pointerdown']) hero.addEventListener(n, suivre, { passive: true });
  for (const n of ['pointerleave', 'pointercancel']) hero.addEventListener(n, quitter);
  hero.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') quitter(); });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; relancer(); }).observe(hero);
  document.addEventListener('visibilitychange', relancer);
  addEventListener('resize', () => { if (pret) { taille(); dessiner(performance.now()); } });
  cv.addEventListener('webglcontextlost', () => { pret = false; boite.classList.remove('vivant'); });

  const image = src => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });
  const demarrer = () => Promise.all(['brut', 'relief', 'lignes'].map(n => image(`img/portrait-${n}.webp`))).then(ims => {
    ims.forEach((im, i) => texture(i, im)); mx.fillRect(0, 0, MW, MH); texture(3, masque);
    pret = true; taille(); dessiner(performance.now()); boite.classList.add('vivant'); relancer();
  }).catch(() => {});
  if (document.readyState === 'complete') demarrer(); else addEventListener('load', demarrer);
})();
