// Page d'accueil de Déboucle : les animations et le bouton App Store.
(() => {
  'use strict';

  // ─── Lien App Store ─────────────────────────────────────────────────────────
  // À remplir le jour où Apple valide Déboucle, par exemple :
  //   const APP_STORE_URL = 'https://apps.apple.com/fr/app/deboucle/id0000000000';
  // Tant qu'il reste vide, les boutons disent « Bientôt sur l'App Store ».
  const APP_STORE_URL = '';

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ─── Boutons App Store ──────────────────────────────────────────────────────
  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  if (APP_STORE_URL) {
    $$('[data-live]').forEach((el) => { el.textContent = el.dataset.live; });
    $$('[data-store]').forEach((a) => { a.href = APP_STORE_URL; });
  } else {
    $$('[data-store]').forEach((a) => {
      a.setAttribute('role', 'button');
      a.setAttribute('tabindex', '0');
      a.setAttribute('aria-label', 'Bientôt sur l’App Store');
      const soon = () => {
        toast('Encore un peu de patience : Déboucle arrive très vite sur l’App Store.');
        a.classList.remove('shake');
        void a.offsetWidth;
        a.classList.add('shake');
      };
      a.addEventListener('click', soon);
      a.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); soon(); } });
    });
  }

  // ─── La boucle qui se brise ─────────────────────────────────────────────────
  // Comme à la fin d'un focus dans l'app : la boucle se dessine et se ferme ; aussitôt elle cède :
  // son début se détache, le point monte en entraînant le trait, s'en détache et devient la braise.
  const C = 2 * Math.PI * 40;      // le cercle (rayon 40)
  const TAIL = C / 6;              // les 60° qui se détachent
  const RISE = 50;                 // le trait qui monte
  const INK = [11, 11, 12];
  const EMBER = [255, 90, 31];

  const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const eo = (x) => 1 - Math.pow(1 - c01(x), 3);
  const io = (x) => { const v = c01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
  const hit = (x) => (x <= 0 || x >= 1 ? 0 : x < 0.28 ? eo(x / 0.28) : 1 - io((x - 0.28) / 0.72));
  const lub = (t) => hit(t / 0.3) + 0.5 * hit((t - 0.3) / 0.36);
  // Le trait suit le point, puis ralentit et s'arrête quand le point arrive à la place de la braise.
  const sat = (x) => { if (x <= 0.6) return x; const d = Math.min(x, 1.4) - 0.6; return 0.6 + d - (d * d) / 1.6; };
  const mix = (a, b, t) => a + (b - a) * t;

  // Le déroulé, en secondes.
  const DRAW = 1.25;
  const OPEN_AT = DRAW + 0.22, OPEN_S = 0.45;
  const RISE_AT = OPEN_AT + 0.28, RISE_S = 0.8;
  const EMBER_AT = RISE_AT + RISE_S;
  const END = EMBER_AT + 1.4;

  function makeLoop(btn, host) {
    const path = $('.lp', btn), dot = $('.ld', btn), halo = $('.lh', btn), group = $('.lg', btn);
    const total = path.getTotalLength();
    let raf = 0, start = 0, litDone = false;

    function paint(s, e, x, y, r, col, beat, hr, ho) {
      const len = Math.max(0, e - s);
      path.style.strokeDasharray = `${len} ${total + 40}`;
      path.style.strokeDashoffset = `${-s}`;
      path.style.opacity = len > 0.01 ? '1' : '0';
      dot.setAttribute('cx', x.toFixed(2));
      dot.setAttribute('cy', y.toFixed(2));
      dot.setAttribute('r', r.toFixed(2));
      dot.style.fill = `rgb(${col.map(Math.round).join(',')})`;
      group.setAttribute('transform', beat ? `translate(60 80) scale(${1 + beat}) translate(-60 -80)` : '');
      halo.setAttribute('r', hr.toFixed(2));
      halo.style.opacity = ho.toFixed(3);
    }

    function frame(now) {
      const t = (now - start) / 1000;
      let s = 0, e, x, y, r = 3, col = INK;
      if (t < RISE_AT) {
        e = C * io(t / DRAW);
        const p = path.getPointAtLength(Math.min(e, C));
        x = p.x; y = p.y;
      } else {
        const k = 1.4 * io((t - RISE_AT) / RISE_S);
        e = C + RISE * sat(k);
        x = 100; y = 80 - RISE * k;
        const c = c01((k - 0.5) / 0.6);
        col = INK.map((v, i) => mix(v, EMBER[i], c));
        r = mix(3, 7.5, eo(c));
      }
      s = TAIL * eo((t - OPEN_AT) / OPEN_S);
      if (t >= EMBER_AT) r = 7.5 + 3 * hit((t - EMBER_AT) / 0.6);
      const beat = 0.04 * lub(t - DRAW);
      const hk = c01((t - EMBER_AT - 0.12) / 1.2);
      const hr = t > EMBER_AT + 0.12 ? mix(7.5, 34, eo(hk)) : 7.5;
      const ho = t > EMBER_AT + 0.12 ? 0.6 * (1 - hk) : 0;
      paint(s, e, x, y, r, col, beat, hr, ho);
      if (!litDone && t >= EMBER_AT - 0.2) { litDone = true; host.classList.add('lit'); }
      if (t < END) raf = requestAnimationFrame(frame);
    }

    function final() {
      paint(TAIL, total, 100, 10, 7.5, EMBER, 0, 7.5, 0);
      host.classList.add('lit');
    }

    function play() {
      cancelAnimationFrame(raf);
      btn.classList.add('go');
      if (still) { final(); return; }
      litDone = host.classList.contains('lit');
      paint(0, 0, 100, 80, 3, INK, 0, 7.5, 0);
      start = performance.now();
      raf = requestAnimationFrame(frame);
    }

    btn.addEventListener('click', play);
    return { play, final };
  }

  const hero = $('.hero');
  const heroLoop = makeLoop($('[data-loop="hero"]'), hero);
  // Laisse le temps aux premiers mots d'apparaître.
  setTimeout(heroLoop.play, still ? 0 : 250);

  const finalSec = $('.final');
  const finalLoop = makeLoop($('[data-loop="final"]'), finalSec);
  const finalMark = $('[data-loop="final"]');
  let finalPlayed = false;
  // Joue la boucle du bas dès qu'elle arrive aux trois quarts de l'écran (ou si on l'a dépassée).
  function playFinal(vh) {
    if (!finalPlayed && finalMark.getBoundingClientRect().top < vh * 0.75) { finalPlayed = true; finalLoop.play(); }
  }

  // ─── Apparitions au défilement ──────────────────────────────────────────────
  // Un bloc apparaît dès que son haut entre dans l'écran, ou s'il est déjà passé au-dessus
  // (saut par un lien, défilement très rapide) : il ne reste jamais invisible.
  let hidden = $$('.rv');
  function revealSome(vh) {
    if (!hidden.length) return;
    hidden = hidden.filter((el) => {
      if (el.getBoundingClientRect().top < vh * 0.9) { el.classList.add('in'); return false; }
      return true;
    });
  }

  // ─── Le texte de la boucle qui s'éclaire mot à mot ──────────────────────────
  const words = $('[data-words]');
  const spans = [];
  if (words) {
    const text = words.textContent.trim();
    words.textContent = '';
    text.split(' ').forEach((w, i) => {
      if (i) words.append(' ');
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      words.append(s);
      spans.push(s);
    });
    if (still) spans.forEach((s) => s.classList.add('on'));
  }

  // ─── Le téléphone qui suit les étapes ───────────────────────────────────────
  const steps = $$('.step');
  const screens = $$('.how-sticky .screen img');
  const ticks = $$('.how-sticky .ticks i');
  let current = 0;
  function setStep(i) {
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    screens.forEach((s, k) => s.classList.toggle('on', k === i));
    ticks.forEach((s, k) => s.classList.toggle('on', k === i));
  }

  // ─── Au défilement ──────────────────────────────────────────────────────────
  const nav = $('#nav');
  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    nav.classList.toggle('solid', scrollY > hero.offsetHeight - 90);
    nav.classList.toggle('dark', finalSec.getBoundingClientRect().top < 68);
    revealSome(vh);
    playFinal(vh);

    if (spans.length && !still) {
      const r = words.getBoundingClientRect();
      const p = c01((vh * 0.85 - r.top) / (r.height + vh * 0.35));
      const n = Math.round(p * spans.length);
      spans.forEach((s, k) => s.classList.toggle('on', k < n));
    }

    let best = current, dist = Infinity;
    steps.forEach((s, k) => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - vh / 2);
      if (d < dist) { dist = d; best = k; }
    });
    setStep(best);
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  // ─── Le minuteur de la Dynamic Island ───────────────────────────────────────
  const clock = $('[data-countdown]');
  if (clock && !still) {
    let left = Number(clock.dataset.countdown);
    let timer = 0;
    const tick = () => {
      left = left > 0 ? left - 1 : 1500;
      clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    };
    new IntersectionObserver(([en]) => {
      clearInterval(timer);
      if (en.isIntersecting) timer = setInterval(tick, 1000);
    }).observe(clock);
  }
})();
