(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- follaje: la silueta de la bolsa ---------- */
  function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  function leaf(x, y, len, w, ang) {
    // hoja con punta, apoyada en (x,y), apuntando hacia arriba y girada ang grados
    return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})" d="M0 0 Q${(w).toFixed(1)} ${(-len * .45).toFixed(1)} 0 ${(-len).toFixed(1)} Q${(-w).toFixed(1)} ${(-len * .45).toFixed(1)} 0 0Z"/>`;
  }
  function foliage(seed, H) {
    const r = rng(seed), W = 1440; let s = '';
    s += `<rect x="0" y="${H - 16}" width="${W}" height="17"/>`;
    for (let x = -20; x < W + 30; x += 22 + r() * 30) s += `<circle cx="${x.toFixed(1)}" cy="${(H - 10 - r() * 8).toFixed(1)}" r="${(10 + r() * 20).toFixed(1)}"/>`;
    for (let i = 0; i < 130; i++) { const x = r() * W, h = (16 + r() * 38) * (r() < .12 ? 1.9 : 1), lean = (r() - .5) * 26, w = 2.5 + r() * 3.5;
      s += `<path d="M${(x - w).toFixed(1)} ${H} Q${(x + lean * .3).toFixed(1)} ${(H - h * .6).toFixed(1)} ${(x + lean).toFixed(1)} ${(H - h).toFixed(1)} Q${(x + lean * .3 + 1).toFixed(1)} ${(H - h * .55).toFixed(1)} ${(x + w).toFixed(1)} ${H}Z"/>`; }
    for (let i = 0; i < 46; i++) { const x = r() * W, len = 16 + r() * 26; s += leaf(x, H - 14 - r() * 22, len, len * .42, (r() - .5) * 120); }
    // frondas (helechos) cada tanto
    for (let i = 0; i < 9; i++) {
      const x = 60 + r() * (W - 120), h = 50 + r() * 40, lean = (r() - .5) * 16;
      s += `<path d="M${x} ${H} Q${x + lean} ${H - h / 2} ${x + lean * 1.4} ${H - h}" fill="none" stroke="currentColor" stroke-width="2.2"/>`;
      for (let k = 1; k < 6; k++) { const t = k / 6, py = H - h * t, px = x + lean * 1.4 * t, l = 16 * (1.1 - t);
        s += leaf(px, py, l, l * .4, -62) + leaf(px, py, l, l * .4, 62); }
      s += leaf(x + lean * 1.4, H - h + 2, 13, 5, 0);
    }
    // bayas colgantes
    for (let i = 0; i < 12; i++) { const x = r() * W; for (let k = 0; k < 4; k++) s += `<circle cx="${(x + (r() - .5) * 14).toFixed(1)}" cy="${(H - 40 - r() * 18).toFixed(1)}" r="${(2.5 + r() * 2).toFixed(1)}"/>`; }
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" fill="currentColor" focusable="false">${s}</svg>`;
  }
  $$('[data-foliage]').forEach(el => {
    const H = 120; el.innerHTML = foliage(+el.dataset.seed || 1, H);
    if (el.dataset.foliage === 'hang') el.firstChild.style.transform = 'scaleY(-1)';
  });

  /* ---------- menú móvil ---------- */
  const toggle = $('.nav__toggle'), menu = $('#menu');
  const setMenu = open => { toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : ''; document.documentElement.classList.toggle('menu-open', open); };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', e => e.matches && setMenu(false));

  /* ---------- entrada del hero ---------- */
  const hero = $('.hero[data-enter]');
  const h1 = $('.hero__h', hero);
  const original = h1.innerHTML;
  if (!reduce) {
    let i = 0;
    const wrapWords = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
            w.append(inner); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrapWords(n);
      });
    };
    wrapWords(h1);
    $$('[data-in]', hero).forEach((el, j) => el.style.setProperty('--j', j));
    hero.classList.add('is-entering');
    document.documentElement.classList.add('enter-done');
    setTimeout(() => { h1.innerHTML = original; hero.classList.remove('is-entering'); hero.classList.add('is-entered'); }, 1700);
  } else document.documentElement.classList.add('enter-done');

  /* ---------- momento: el frasco que se llena ---------- */
  const mix = $('#sustrato');
  if (mix && !reduce) {
    const track = $('.mix__track', mix);
    const layers = $$('.layer', mix);
    const items = $$('.mix__list li', mix);
    const sprout = $('.sprout', mix);
    const N = layers.length, seg = .76 / N; // 0 → .76 capas, .78 → .96 brote
    const clamp = v => Math.max(0, Math.min(1, v));
    let ticking = false;
    mix.classList.add('is-live');
    const update = () => {
      ticking = false;
      const rect = track.getBoundingClientRect();
      const span = track.offsetHeight - $('.mix__stage', mix).offsetHeight; // alto real del bloque fijo (en celular es más bajo que la pantalla)
      const p = clamp((-rect.top + innerHeight * .15) / Math.max(1, span));
      let now = -1;
      layers.forEach((l, k) => {
        const f = clamp((p - k * seg) / seg);
        l.style.setProperty('--f', f.toFixed(3));
        items[k].classList.toggle('is-done', f > .02);
        if (f > .02) now = k;
      });
      items.forEach((it, k) => it.classList.toggle('is-now', k === now && p < .8));
      const sp = clamp((p - .78) / .12), lf = clamp((p - .86) / .1);
      sprout.style.setProperty('--sp', sp.toFixed(3));
      sprout.style.setProperty('--lf', lf.toFixed(3));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
  }

  /* ---------- estante de líquidos ---------- */
  const btns = $$('.shelf__list button');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.liq').forEach(p => p.classList.toggle('is-on', p.id === b.getAttribute('aria-controls')));
    if (matchMedia('(max-width: 960px)').matches) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- nav: sección actual ---------- */
  const links = $$('.nav__links a, .menu__links a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + (e.target.id === 'distribuidores' ? 'mapa' : e.target.id) ? 'true' : 'false'));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['sustrato', 'productos', 'nosotros', 'distribuidores', 'mapa', 'contacto'].forEach(id => { const s = document.getElementById(id); s && io.observe(s); });

  /* ---------- mapa de distribuidores ---------- */
  const map = $('.where__map svg');
  if (map) {
    const NS = 'http://www.w3.org/2000/svg';
    const prov = { salta: 'salta', cordoba: 'cordoba', riocuarto: 'cordoba', sanjuan: 'san-juan', sanluis: 'san-luis', moreno: 'buenos-aires', neuquen: 'neuquen' };
    const xy = g => g.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
    const [hx, hy] = xy($('.pin--home', map));
    const routes = $('.where__routes', map);
    $$('.pin[data-pin]', map).forEach(p => {
      const [x, y] = xy(p), mx = (hx + x) / 2, my = (hy + y) / 2, dx = x - hx, dy = y - hy;
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', `M${hx} ${hy}Q${(mx - dy * .18).toFixed(1)} ${(my + dx * .18).toFixed(1)} ${x} ${y}`);
      path.dataset.pin = p.dataset.pin;
      routes.append(path);
    });
    const items = $$('.where__list li');
    /* id: pin a resaltar · only: la tarjeta puntual (si no, todas las de ese pin) */
    const lit = (id, only) => {
      const provs = only && only.dataset.provs ? only.dataset.provs.split(' ') : [prov[id]];
      $$('[data-pin]', map).forEach(el => el.classList.toggle(el.tagName === 'path' ? 'is-lit' : 'is-on', el.dataset.pin === id));
      $$('.where__provs path', map).forEach(el => el.classList.toggle('is-lit', !!id && provs.includes(el.dataset.prov)));
      items.forEach(li => li.classList.toggle('is-on', only ? li === only : li.dataset.pin === id));
    };
    items.forEach(li => {
      li.addEventListener('mouseenter', () => lit(li.dataset.pin, li));
      li.addEventListener('focusin', () => lit(li.dataset.pin, li));
    });
    $$('.pin[data-pin]', map).forEach(p => {
      p.addEventListener('mouseenter', () => lit(p.dataset.pin));
      p.addEventListener('click', () => { const a = $(`.where__list li[data-pin="${p.dataset.pin}"] a`); a && a.focus({ preventScroll: true }); lit(p.dataset.pin); });
    });
    $('.where').addEventListener('mouseleave', () => lit(null));
  }

  /* ---------- formulario ---------- */
  const form = $('#form');
  const motivo = $('#f-motivo'), msg = $('#f-msg');
  $$('[data-motivo]').forEach(a => a.addEventListener('click', () => { motivo.value = a.dataset.motivo; }));
  $$('[data-producto]').forEach(a => a.addEventListener('click', () => {
    motivo.value = 'mayorista';
    if (!msg.value.trim()) msg.value = `Hola, quiero el precio mayorista de: ${a.dataset.producto}.`;
  }));
  const rules = {
    'f-nombre': v => v.trim().length > 1,
    'f-email': v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    'f-prov': v => !!v,
  };
  const check = id => { const el = document.getElementById(id), ok = rules[id](el.value); el.closest('.field').classList.toggle('is-bad', !ok); el.setAttribute('aria-invalid', !ok); return ok; };
  Object.keys(rules).forEach(id => {
    const el = document.getElementById(id);
    el.setAttribute('aria-describedby', 'e-' + id.slice(2));
    el.addEventListener('blur', () => el.value && check(id));
    el.addEventListener('input', () => el.closest('.field').classList.contains('is-bad') && check(id));
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(id => !check(id));
    if (bad.length) { document.getElementById(bad[0]).focus(); return; }
    const d = new FormData(form);
    const label = motivo.options[motivo.selectedIndex].text;
    const body = [`Nombre: ${d.get('nombre')}`, `Comercio: ${d.get('negocio') || '-'}`, `Email: ${d.get('email')}`, `WhatsApp: ${d.get('whatsapp') || '-'}`, `Provincia: ${d.get('provincia')}`, `Motivo: ${label}`, '', d.get('mensaje') || ''].join('\n');
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent('Web Huilen · ' + label)}&body=${encodeURIComponent(body)}`;
    $('.form__ok', form).textContent = 'Abrimos tu correo con la consulta lista: solo falta tocar Enviar.';
  });

  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- la bolsa del hero baja con el scroll, se rompe y vuelca el sustrato en el frasco ----------
     Un solo recorrido atado al scroll: de 0 a E la bolsa viaja del hero hasta arriba del frasco;
     al final del viaje se rasga la base; mientras las capas se llenan (p de 0 a .76) cae el chorro
     del color de la capa que se está llenando; después la bolsa vacía se va y crece el brote. */
  const heroImg = $('.hero__media img'), jar = $('.jar'), glass = $('.jar__glass');
  if (!reduce && mix && heroImg && jar) {
    const BOX = { x: 0, y: 0, w: 1, h: 1 };                  // la foto ya es la bolsa recortada
    const TEAR = .82;                                        // altura del rasgado (fracción de la bolsa)
    const RATIO = 1002 / 800;
    const wide = matchMedia("(min-width: 961px)");             // en escritorio la bolsa baja recta y no cambia de tamaño
    const track = $('.mix__track', mix), layers = $$('.layer', mix), items = $$('.mix__list li', mix);
    const colors = items.map(li => getComputedStyle(li).getPropertyValue('--sw').trim() || '#4A3322');
    const N = layers.length, seg = .76 / N;
    const clamp = v => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    // rasgado dentado, el mismo borde para la parte de arriba y la de abajo
    const teeth = [];
    for (let i = 0; i <= 16; i++) teeth.push([i / 16 * 100, (TEAR + (i % 2 ? .022 : -.018) + Math.sin(i * 2.3) * .01) * 100]);
    const pt = ([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`;
    const topClip = `polygon(0 0,100% 0,${teeth.slice().reverse().map(pt).join(',')})`;
    const botClip = `polygon(${teeth.map(pt).join(',')},100% 100%,0 100%)`;

    const pour = document.createElement('div');
    pour.className = 'pour'; pour.setAttribute('aria-hidden', 'true');
    pour.innerHTML = `<canvas class="pour__grains"></canvas><div class="pour__bag"><img class="pour__top" alt="" src="img/sustrato-bolsa.jpg?v=2" style="clip-path:${topClip}"><img class="pour__bot" alt="" src="img/sustrato-bolsa.jpg?v=2" style="clip-path:${botClip}"></div>`;
    document.body.append(pour);
    const bag = $('.pour__bag', pour), bot = $('.pour__bot', pour), cv = $('canvas', pour), cx = cv.getContext('2d');
    let ready = false;

    let start = null, E = 1, dpr = 1;
    const measure = () => {
      // medidas sin la escala de la entrada del hero (transform-origin 50% 60%), así el tamaño es siempre el mismo
      const y = scrollY, b = heroImg.getBoundingClientRect(), ow = heroImg.offsetWidth, oh = heroImg.offsetHeight;
      const r = { left: b.left + (b.width - ow) * .5, top: b.top + (b.height - oh) * .6, width: ow, height: oh };
      const ir = 800 / 1002, br = r.width / r.height;                 // object-fit: contain
      const w = br > ir ? r.height * ir : r.width, h = br > ir ? r.height : r.width / ir;
      const ix = r.left + (r.width - w) / 2, iy = r.top + y + (r.height - h) / 2;
      start = { x: ix + BOX.x * w, y: iy + BOX.y * h, w: BOX.w * w };  // y: posición en pantalla con el scroll arriba
      // en escritorio el que se acomoda es el frasco: queda justo debajo de la bolsa
      jar.style.translate = "";
      if (wide.matches) { const j = jar.getBoundingClientRect(); jar.style.translate = `${(start.x + start.w / 2 - (j.left + j.width / 2)).toFixed(1)}px 0`; }
      E = Math.max(1, track.getBoundingClientRect().top + y - innerHeight * .15);
      dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    };

    // destino: centrada sobre el frasco, con la base rasgada justo encima de la boca
    const target = () => {
      const j = jar.getBoundingClientRect();
      // la bolsa nunca cambia de tamaño: en escritorio baja recta; en celular solo se corre hasta quedar sobre el frasco
      const w = start.w, x = wide.matches ? start.x : j.left + j.width / 2 - w / 2;
      return { x, y: j.top - 14 - w * RATIO * TEAR, w };
    };

    // granos: chorro continuo mientras se vuelca (en tiempo real, así fluye aunque se frene el scroll)
    const grains = []; let last = 0, raf = 0, state = null;
    const spawn = (s, n, burst) => {
      for (let i = 0; i < n; i++) {
        const c = burst ? colors[(Math.random() * N) | 0] : colors[s.k];
        const spread = burst ? s.w * .8 : s.w * .34;
        grains.push({
          x: s.mx + (Math.random() - .5) * spread, y: s.my + Math.random() * 6,
          vx: (Math.random() - .5) * (burst ? 60 : 26), vy: burst ? -10 - Math.random() * 40 : 40 + Math.random() * 60,
          r: (burst ? 1.6 : 1.3) + Math.random() * 1.9, c, l: Math.random() < .25 ? .18 : Math.random() < .2 ? -.15 : 0
        });
      }
    };
    const shade = (hex, l) => {
      if (!l || hex[0] !== '#') return hex;
      const n = parseInt(hex.slice(1), 16), f = v => Math.round(l > 0 ? v + (255 - v) * l : v * (1 + l));
      return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
    };
    const tick = now => {
      raf = 0;
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
      if (state && state.pouring) spawn(state, Math.round(220 * dt), false);
      for (let i = grains.length - 1; i >= 0; i--) {
        const g = grains[i];
        g.vy += 1800 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= .985;
        if (state) { // el chorro se cierra hacia el centro del frasco y se apoya en la mezcla
          g.x += (state.jx - g.x) * Math.min(1, dt * 2.2);
          if (g.y >= state.surf) { grains.splice(i, 1); continue; }
        }
        if (g.y > innerHeight + 20) { grains.splice(i, 1); continue; }
        cx.fillStyle = shade(g.c, g.l); cx.beginPath(); cx.arc(g.x, g.y, g.r, 0, 6.283); cx.fill();
      }
      if (grains.length || (state && state.pouring)) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    const frame = () => {
      if (!start || !ready) return;
      const y = scrollY, rect = track.getBoundingClientRect();
      const span = track.offsetHeight - $('.mix__stage', mix).offsetHeight; // alto real del bloque fijo (en celular es más bajo que la pantalla)
      const p = clamp((-rect.top + innerHeight * .15) / Math.max(1, span));
      const m = clamp(y / E), e = ease(m), out = clamp((p - .76) / .09), oe = ease(out);
      const on = y > 2 && out < 1 && rect.bottom > 0;
      document.documentElement.classList.toggle('is-pouring', on);
      pour.classList.toggle('is-on', on || grains.length > 0);
      if (!on) { state = null; return; }

      // viaje: la bolsa no se va con el hero, baja hasta quedar sobre el frasco
      const t = target();
      const w = lerp(start.w, t.w, e), x = lerp(start.x, t.x, e), top = lerp(start.y, t.y, e) - oe * Math.max(0, lerp(start.y, t.y, e) + w * RATIO + 40);
      bag.style.width = w + 'px';
      bag.style.transform = `translate3d(${x}px,${top}px,0) rotate(${wide.matches ? 0 : -7 * Math.sin(Math.PI * m)}deg) `;
      bag.style.opacity = 1;  // salida: la bolsa vacía sube y sale por arriba, sin transparencias

      // rasgado al final del viaje: la base se suelta y cae
      const tr = clamp((m - .86) / .14), te = 1 - Math.pow(1 - tr, 3);
      // corte sutil: la base cae unos centímetros, gira apenas y se desvanece
      bot.style.transform = `translate3d(0,${te * w * .12}px,0) rotate(${te * 3}deg)`;
      bot.style.opacity = 1 - clamp(te * 1.8);

      // superficie actual de la mezcla dentro del frasco
      let k = 0;
      layers.forEach((l, i) => { if (p - i * seg > 0) k = i; });
      const g = glass.getBoundingClientRect(), lr = layers[k].getBoundingClientRect(), f = clamp((p - k * seg) / seg);
      const surf = p <= 0 ? g.bottom - 6 : lr.bottom - lr.height * f;
      const was = state && state.pouring;
      state = { mx: x + w / 2, my: top + w * RATIO * TEAR, w, k, jx: g.left + g.width / 2, surf, pouring: tr >= .6 && p < .76 };
      if (state.pouring && !was) spawn(state, 14, true);   // el estallido del rasgado
      if (state.pouring || grains.length) kick();
    };

    let ticking = false;
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; frame(); }); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => { measure(); frame(); });
    addEventListener('load', () => { measure(); frame(); });
    setTimeout(() => { measure(); frame(); }, 1900); // por si se midió durante la entrada
    if (window.ResizeObserver) new ResizeObserver(() => { measure(); frame(); }).observe(heroImg);
    $('.pour__top', pour).decode().then(() => { ready = true; measure(); frame(); }).catch(() => {});
    measure();
  }

  /* ---------- WhatsApp: en celular aparece al dejar atrás el hero, para no tapar su botón ---------- */
  const wa = $('.wa');
  if (wa) {
    const onScroll = () => wa.classList.toggle('is-shown', scrollY > innerHeight * .6);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    // en escritorio el globo se muestra una sola vez, unos segundos, y se va
    if (!reduce && matchMedia('(min-width: 641px)').matches) {
      setTimeout(() => { wa.classList.add('is-hint'); setTimeout(() => wa.classList.remove('is-hint'), 4200); }, 3200);
    }
  }

  /* ---------- aparición suave al entrar cada bloque (una sola vez) ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    // [selector, escalonado entre hermanos]
    const groups = [
      ['.sec__head > *', true],
      ['.bags .card', true], ['.shelf', false],
      ['.about__copy > *', true], ['.pillars li', true], ['.about__media', false],
      ['.dist__copy > *', true], ['.steps li', true],
      ['.where__copy > *', true], ['.where__list li', true], ['.where__map', false],
      ['.contact__copy > *', true], ['.form', false], ['.foot__grid > *', true],
    ];
    const els = [];
    groups.forEach(([sel, stagger]) => $$(sel).forEach(el => {
      if (el.closest('.hero') || el.dataset.reveal !== undefined) return;
      el.dataset.reveal = '';
      if (stagger) el.style.setProperty('--d', Math.min([...el.parentNode.children].indexOf(el), 8) * 70 + 'ms');
      els.push(el);
    }));
    const ro = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; el.classList.add('is-in'); ro.unobserve(el);
      // al terminar, se devuelve el control a los hovers (sin la transición lenta de entrada)
      setTimeout(() => { delete el.dataset.reveal; el.style.removeProperty('--d'); }, 1100 + (parseInt(el.style.getPropertyValue('--d')) || 0));
    }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    els.forEach(el => ro.observe(el));
    $$('.where__pins .pin, .where__routes path').forEach((p, i) => p.style.setProperty('--d', 250 + (i % 8) * 90 + 'ms'));
    document.documentElement.classList.add('reveal');
  }
})();
