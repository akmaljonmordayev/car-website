/* Tolqin GT — landing page interactions */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/ |,/g, ' ');

  /* ---------- Data ---------- */
  const PAINTS = [
    { id: 'zafaron', name: "Za‘faron", hex: '#E3A21A', price: 0 },
    { id: 'registon', name: 'Registon ko‘ki', hex: '#1F5FA8', price: 1200 },
    { id: 'anor', name: 'Anor', hex: '#A3192B', price: 1800 },
    { id: 'paxta', name: 'Paxta oq', hex: '#EEF0EC', price: 900 },
    { id: 'tog', name: 'Tog‘ kulrangi', hex: '#5C636B', price: 0 },
    { id: 'tun', name: 'Tun', hex: '#1E2A2F', price: 900 },
  ];
  const WHEELS = [
    { id: 'turbina', name: 'Turbina 20″', price: 0 },
    { id: 'yulduz', name: 'Yulduz 21″', price: 2400 },
  ];
  const BASE_PRICE = 68400;
  const state = { paint: PAINTS[0], wheel: WHEELS[0] };

  /* ---------- Car SVG ---------- */
  const BODY = 'M60 196 L60 168 C60 152 74 142 98 138 L246 122 C300 84 362 64 440 62 C522 60 584 82 642 114 L722 128 C756 134 772 150 774 170 L774 196 C774 202 770 205 762 205 L672 205 A52 52 0 0 0 568 205 L242 205 A52 52 0 0 0 138 205 L72 205 C64 205 60 202 60 196 Z';
  const WINDOW = 'M268 124 C312 94 366 78 434 76 C500 74 554 90 606 118 C500 120 380 122 268 124 Z';

  function spokes(type, cx, cy) {
    let out = '';
    if (type === 'yulduz') {
      for (let i = 0; i < 5; i++) {
        const a = (i * 72 - 90) * Math.PI / 180;
        const w = 0.2;
        const p = (r, da) => `${(cx + r * Math.cos(a + da)).toFixed(1)} ${(cy + r * Math.sin(a + da)).toFixed(1)}`;
        out += `<path class="spoke" d="M${p(8, -w * 1.6)} L${p(29, -w)} L${p(29, w)} L${p(8, w * 1.6)} Z"/>`;
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const a = i * 30 * Math.PI / 180;
        const p = (r, da) => `${(cx + r * Math.cos(a + da)).toFixed(1)} ${(cy + r * Math.sin(a + da)).toFixed(1)}`;
        out += `<path class="spoke" d="M${p(8, 0)} Q${p(20, 0.32)} ${p(29, 0.5)} L${p(29, 0.68)} Q${p(19, 0.48)} ${p(8, 0.3)} Z"/>`;
      }
    }
    return out;
  }

  function wheel(cx, cy, type) {
    return `<g class="wheel" data-cx="${cx}" data-cy="${cy}">
      <circle class="tire" cx="${cx}" cy="${cy}" r="44"/>
      <circle class="tire-wall" cx="${cx}" cy="${cy}" r="38"/>
      <g class="wheel-spin">
        <circle class="rim" cx="${cx}" cy="${cy}" r="31"/>
        <g class="spokes">${spokes(type, cx, cy)}</g>
        <circle class="hub" cx="${cx}" cy="${cy}" r="7"/>
      </g>
    </g>`;
  }

  function carSVG(id, wheelType) {
    return `<svg class="car-svg" viewBox="0 0 800 260" role="img" aria-label="Tolqin GT, yon tomondan ko'rinish">
      <defs>
        <clipPath id="${id}-clip"><path d="${BODY}"/></clipPath>
        <linearGradient id="${id}-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".32"/>
          <stop offset=".42" stop-color="#fff" stop-opacity="0"/>
          <stop offset=".6" stop-color="#000" stop-opacity="0"/>
          <stop offset="1" stop-color="#000" stop-opacity=".34"/>
        </linearGradient>
        <linearGradient id="${id}-glint" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/>
          <stop offset=".5" stop-color="#fff" stop-opacity=".75"/>
          <stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <ellipse class="car-shadow" cx="415" cy="250" rx="370" ry="9"/>
      <g class="car-body">
        <path class="paint" d="${BODY}"/>
        <path class="shade" d="${BODY}" fill="url(#${id}-shade)"/>
        <g clip-path="url(#${id}-clip)">
          <g transform="skewX(-18)"><rect class="glint" x="-220" y="0" width="180" height="260" fill="url(#${id}-glint)"/></g>
        </g>
        <path class="window" d="${WINDOW}"/>
        <path class="window-glare" d="M300 116 C340 96 380 86 420 84 L410 92 C372 96 336 106 312 118 Z"/>
        <path class="pillar" d="M441 74 L449 122"/>
        <path class="line" d="M452 125 C458 150 460 176 456 198"/>
        <path class="line" d="M104 152 C300 142 520 140 742 150"/>
        <path class="line" d="M246 198 L566 198"/>
        <path class="line" d="M700 188 L762 188"/>
        <rect class="handle" x="386" y="138" width="34" height="5" rx="2.5"/>
        <path class="paint" d="M598 116 L616 113 L622 122 L602 124 Z"/>
        <path class="head" d="M724 134 C744 136 762 146 768 158 L744 156 C736 150 730 142 724 134 Z"/>
        <path class="tail" d="M61 158 C72 152 86 148 100 146 L100 153 C86 155 72 159 61 165 Z"/>
        <path class="outline" pathLength="1" d="${BODY}"/>
      </g>
      ${wheel(190, 205, wheelType)}
      ${wheel(620, 205, wheelType)}
    </svg>`;
  }

  const cars = {};
  $$('[data-car]').forEach(el => {
    const id = el.dataset.car;
    el.innerHTML = carSVG(id, state.wheel.id);
    cars[id] = el;
  });

  function setWheelAngle(carEl, deg) {
    $$('.wheel', carEl).forEach(w => {
      $('.wheel-spin', w).setAttribute('transform', `rotate(${deg} ${w.dataset.cx} ${w.dataset.cy})`);
    });
  }

  /* ---------- Hero: drive-in sequence ---------- */
  const hero = $('.hero');
  const heroCar = cars.hero;
  const heroTitle = $('#heroTitle');
  const outline = $('.outline', heroCar);

  function heroFinal() {
    heroCar.style.transform = 'none';
    outline.style.strokeDasharray = 'none';
    heroCar.classList.add('is-painted');
    heroTitle.style.fontStretch = '125%';
    hero.classList.add('is-ready');
  }

  if (!reduceMotion) heroCar.style.transform = 'translateX(-130vw)';

  function runHero() {
    if (reduceMotion) return heroFinal();
    const DURATION = 2100;
    const start = performance.now();
    outline.style.strokeDasharray = '1';
    outline.style.strokeDashoffset = '1';
    const svg = $('svg', heroCar);

    function frame(now) {
      const t = clamp((now - start) / DURATION, 0, 1);
      const e = easeOutCubic(t);
      const width = svg.getBoundingClientRect().width || 1000;
      const startX = -(width + window.innerWidth * 0.15);
      const x = startX * (1 - e);
      heroCar.style.transform = `translateX(${x}px)`;
      // wheel angle from distance travelled (r = 44 svg units)
      const scale = width / 800;
      const deg = ((x - startX) / (44 * scale)) * (180 / Math.PI);
      setWheelAngle(heroCar, deg);
      outline.style.strokeDashoffset = String(1 - clamp(t * 1.35, 0, 1));
      heroTitle.style.fontStretch = `${62 + 63 * easeOutCubic(clamp((t - .25) / .75, 0, 1))}%`;
      if (t > .82) heroCar.classList.add('is-painted');
      if (t > .6) hero.classList.add('is-ready');
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(runHero);
  } else runHero();

  /* ---------- Nav ---------- */
  const nav = $('#nav');
  const navLinks = $$('.nav__links a');
  const sections = navLinks.map(a => $(a.getAttribute('href')));

  /* ---------- Sprint (scroll-driven 0–100) ---------- */
  const sprint = $('#tezlik');
  const speedNum = $('#speedNum');
  const sprintTime = $('#sprintTime');
  const gaugeFill = $('#gaugeFill');
  const lines = $$('.sprint__lines span');
  const ARC = 612.6;

  // ticks every 10 km/h
  (() => {
    const g = $('#gaugeTicks');
    let html = '';
    for (let i = 0; i <= 10; i++) {
      const a = (135 + i * 27) * Math.PI / 180;
      const c = Math.cos(a), s = Math.sin(a);
      const r1 = 108, r2 = i % 5 === 0 ? 96 : 101;
      html += `<line class="tick" x1="${160 + r1 * c}" y1="${160 + r1 * s}" x2="${160 + r2 * c}" y2="${160 + r2 * s}"/>`;
      if (i % 5 === 0) html += `<text class="tick-label" x="${160 + 82 * c}" y="${164 + 82 * s}">${i * 10}</text>`;
    }
    g.innerHTML = html;
  })();

  function updateSprint() {
    const r = sprint.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    const speed = 100 * (1 - Math.pow(1 - p, 1.35));
    const k = speed / 100;
    speedNum.textContent = Math.round(speed);
    speedNum.style.fontStretch = `${62 + 63 * k}%`;
    speedNum.style.transform = `skewX(${-12 * k}deg)`;
    sprintTime.textContent = (p * 2.9).toFixed(1).replace('.', ',');
    gaugeFill.style.strokeDasharray = `${ARC * k} 1000`;
    lines.forEach((l, i) => {
      const speedFactor = 0.6 + (i % 3) * 0.35;
      const travel = ((p * 6 * speedFactor + i * 0.17) % 1) * 160 - 40;
      l.style.opacity = String(k * 0.55);
      l.style.transform = `translateX(${-travel}vw)`;
    });
    sprint.classList.toggle('is-done', p >= 0.995);
  }

  /* ---------- Scroll loop ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      nav.classList.toggle('is-scrolled', window.scrollY > 20);
      updateSprint();
      const mid = window.innerHeight * 0.4;
      let active = -1;
      sections.forEach((s, i) => {
        const b = s.getBoundingClientRect();
        if (b.top <= mid && b.bottom > mid) active = i;
      });
      navLinks.forEach((a, i) => a.classList.toggle('is-active', i === active));
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Configurator ---------- */
  const swatchWrap = $('#swatches');
  const wheelWrap = $('#wheelOpts');
  const configCar = cars.config;
  const priceNum = $('#priceNum');
  let shownPrice = BASE_PRICE;

  swatchWrap.innerHTML = PAINTS.map((p, i) => `
    <div class="swatch">
      <input type="radio" name="paint" id="paint-${p.id}" value="${p.id}" ${i === 0 ? 'checked' : ''}
        aria-label="${p.name}${p.price ? `, +${fmt(p.price)} $` : ', narxga kiritilgan'}">
      <label for="paint-${p.id}" style="--c:${p.hex}" title="${p.name}"></label>
    </div>`).join('');

  wheelWrap.innerHTML = WHEELS.map((w, i) => `
    <div class="wheel-opt">
      <input type="radio" name="wheel" id="wheel-${w.id}" value="${w.id}" ${i === 0 ? 'checked' : ''}>
      <label for="wheel-${w.id}">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="#17191c"/>
          <circle cx="50" cy="50" r="31" fill="#2a2e33"/>
          <g fill="#b9bdc2">${spokes(w.id, 50, 50).replace(/class="spoke"/g, '')}</g>
          <circle cx="50" cy="50" r="7" fill="#e3e5e8"/>
        </svg>
        <span>${w.name}</span>
        <small>${w.price ? `+${fmt(w.price)} $` : 'Narxga kiritilgan'}</small>
      </label>
    </div>`).join('');

  function tweenPrice(to) {
    const from = shownPrice;
    shownPrice = to;
    if (reduceMotion) { priceNum.textContent = fmt(to); return; }
    const start = performance.now();
    const D = 600;
    (function step(now) {
      const t = clamp((now - start) / D, 0, 1);
      priceNum.textContent = fmt(from + (to - from) * easeOutCubic(t));
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }

  function glint(carEl) {
    const g = $('.glint', carEl);
    g.classList.remove('is-on');
    void g.getBBox();
    g.classList.add('is-on');
  }

  function spinWheels(carEl) {
    if (reduceMotion) return;
    const start = performance.now();
    const D = 900;
    (function step(now) {
      const t = clamp((now - start) / D, 0, 1);
      setWheelAngle(carEl, 360 * easeOutCubic(t));
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }

  function describe() {
    return `${state.paint.name}, ${state.wheel.name} disklar`;
  }

  function applyConfig() {
    document.documentElement.style.setProperty('--paint', state.paint.hex);
    $('#paintName').textContent = state.paint.name;
    $('#wheelName').textContent = state.wheel.name;
    $('#configCaption').textContent = describe();
    $('#bookChoice').textContent = `Siz tanlagan: ${describe()}`;
    tweenPrice(BASE_PRICE + state.paint.price + state.wheel.price);
  }

  swatchWrap.addEventListener('change', e => {
    state.paint = PAINTS.find(p => p.id === e.target.value);
    applyConfig();
    glint(configCar);
  });

  wheelWrap.addEventListener('change', e => {
    state.wheel = WHEELS.find(w => w.id === e.target.value);
    $$('.spokes', configCar).forEach(g => {
      const w = g.closest('.wheel');
      g.innerHTML = spokes(state.wheel.id, +w.dataset.cx, +w.dataset.cy);
    });
    $$('.spokes', heroCar).forEach(g => {
      const w = g.closest('.wheel');
      g.innerHTML = spokes(state.wheel.id, +w.dataset.cx, +w.dataset.cy);
    });
    applyConfig();
    spinWheels(configCar);
  });

  /* ---------- Range route ---------- */
  const route = $('#routeLive');
  const dot = $('#routeDot');
  const kmNum = $('#kmNum');
  const batNum = $('#batNum');
  const batBar = $('#batBar');
  const battery = $('.battery');
  const cities = $$('.city');
  const L = route.getTotalLength();
  const RANGE_KM = 620;

  // fraction of the path where Samarqand sits, so the km counter matches the map
  const sFrac = (() => {
    let best = 0, bestD = Infinity;
    for (let i = 0; i <= 400; i++) {
      const pt = route.getPointAtLength((i / 400) * L);
      const d = (pt.x - 397) ** 2 + (pt.y - 235) ** 2;
      if (d < bestD) { bestD = d; best = i / 400; }
    }
    return best;
  })();
  const fracToKm = f => (f <= sFrac ? (f / sFrac) * 300 : 300 + ((f - sFrac) / (1 - sFrac)) * 270);

  route.style.strokeDasharray = `${L} ${L}`;
  let routeRaf = 0;

  function setRoute(f) {
    route.style.strokeDashoffset = String(L * (1 - f));
    const pt = route.getPointAtLength(L * f);
    dot.setAttribute('cx', pt.x);
    dot.setAttribute('cy', pt.y);
    const km = fracToKm(f);
    const bat = 100 - (km / RANGE_KM) * 100;
    kmNum.textContent = Math.round(km);
    batNum.textContent = Math.round(bat);
    batBar.style.transform = `scaleX(${bat / 100})`;
    battery.classList.toggle('is-low', bat < 25);
    cities.forEach(c => c.classList.toggle('is-reached', km >= +c.dataset.km - 0.5));
  }

  function driveRoute() {
    cancelAnimationFrame(routeRaf);
    if (reduceMotion) return setRoute(1);
    const start = performance.now();
    const D = 4200;
    (function step(now) {
      const t = clamp((now - start) / D, 0, 1);
      setRoute(easeInOut(t));
      if (t < 1) routeRaf = requestAnimationFrame(step);
    })(start);
  }
  setRoute(0);

  const routeObs = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { driveRoute(); routeObs.disconnect(); }
  }, { threshold: 0.45 });
  routeObs.observe($('.range__map'));
  $('#replayRoute').addEventListener('click', driveRoute);

  /* ---------- Booking form ---------- */
  const form = $('#bookForm');
  const done = $('#bookDone');
  const fDate = $('#fDate');
  const today = new Date();
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  fDate.min = iso(today);

  function setErr(input, msg) {
    const err = $('#' + input.getAttribute('aria-describedby'));
    err.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  function validate() {
    const name = $('#fName'), phone = $('#fPhone'), city = $('#fCity');
    const digits = phone.value.replace(/\D/g, '');
    const checks = [
      setErr(name, name.value.trim().length < 2 ? 'Ismingizni kiriting.' : ''),
      setErr(phone, digits.length < 9 ? 'Raqamni to‘liq kiriting, masalan +998 90 123 45 67.' : ''),
      setErr(city, !city.value ? 'Test-drayv o‘tadigan shaharni tanlang.' : ''),
      setErr(fDate, !fDate.value ? 'Sanani tanlang.' : fDate.value < fDate.min ? 'Bugungi yoki keyingi sanani tanlang.' : ''),
    ];
    return checks.every(Boolean);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) {
      const bad = $('[aria-invalid="true"]', form);
      if (bad) bad.focus();
      return;
    }
    const d = new Date(fDate.value + 'T00:00');
    const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
    $('#doneText').textContent =
      `${d.getDate()}-${months[d.getMonth()]}, ${$('#fCity').value}. ${describe()}. Menejerimiz bir soat ichida ${$('#fPhone').value} raqamiga qo‘ng‘iroq qilib, vaqtni kelishib oladi.`;
    form.hidden = true;
    done.hidden = false;
    $('h3', done).setAttribute('tabindex', '-1');
    $('h3', done).focus();
  });

  form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') setErr(e.target, '');
  });

  $('#bookAgain').addEventListener('click', () => {
    done.hidden = true;
    form.hidden = false;
    fDate.value = '';
    fDate.focus();
  });
})();
