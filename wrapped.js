/* WRAPPED MOTION LAYER — runs after app.js and only adds effects on top of it.
   Nothing in your content, routing, embeds or media is modified. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const cur = () => {
    const h = (location.hash || '#home').slice(1);
    return document.querySelector(`[data-page="${h}"]`) ? h : 'home';
  };

  /* ---- Backdrop whose colours change per chapter ---- */
  const bg = document.createElement('div');
  bg.className = 'bg-blobs';
  bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = '<i class="blob a"></i><i class="blob b"></i><i class="blob c"></i>';
  document.body.prepend(bg);

  const palette = {
    home: ['#c7ff57', '#2fd6a3'], philosophy: ['#b58cff', '#ff7ac8'],
    'integration-journey': ['#4cc9ff', '#2fd6a3'], 'sep-report': ['#ff9a4c', '#ff5c8a'],
    'unit-plan': ['#ffd24c', '#ff8c5c'], 'lesson-plan': ['#ffe45c', '#7dff9b'],
    'teaching-demo': ['#ff6fb5', '#ffb04c'], 'peer-assessment': ['#4cf0e0', '#8c7bff'],
    reflection: ['#c7ff57', '#4cc9ff'], 'thank-you': ['#ff6fb5', '#c7ff57']
  };
  const tint = () => {
    const [a, b] = palette[cur()] || palette.home;
    bg.style.setProperty('--b1', a);
    bg.style.setProperty('--b2', b);
  };
  tint();

  /* ---- Home hero extras: sticker, ticker, stats ---- */
  const hero = document.querySelector('.home-heading');
  if (hero) {
    hero.insertAdjacentHTML('beforeend',
      '<svg class="sticker" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="60" fill="#c7ff57"/>' +
      '<defs><path id="ring" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0"/></defs>' +
      '<text class="ring"><textPath href="#ring" textLength="264" lengthAdjust="spacing">FALL 2026 • TEACHING WRAPPED • </textPath></text>' +
      '<g class="star"><path d="M60 46l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#111312"/></g></svg>');

    const words = $('.track-name').map(n => n.textContent).concat(['Microteaching', 'SQ3R', 'SEL', 'Critical literacy']);
    const half = words.map(w => `<span>${w}</span><i>✦</i>`).join('');
    const stats = [[6945, 'minutes of teaching'], [45, 'feedbacks received'],
                   [10, 'lesson plan created'], [5, 'assessments done']];
    hero.insertAdjacentHTML('afterend',
      `<div class="ticker" aria-hidden="true"><div class="ticker-track">${half}${half}</div></div>` +
      '<div class="stats">' + stats.map(([n, t]) =>
        `<div class="stat"><b data-to="${n}">${reduce ? n : 0}</b><small>${t}</small></div>`).join('') + '</div>');
  }

  if (reduce) return;

  /* ---- Kinetic headlines ---- */
  const split = h => {
    let i = 0;
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    (function walk(n) {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) return frag.append(' ');
            const w = document.createElement('span'), wi = document.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            wi.className = 'wi'; wi.style.setProperty('--i', i++); wi.textContent = t;
            w.append(wi); frag.append(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(h);
    h.classList.add('kin', 'go');
  };
  const heads = $('.home-heading h1, .chapter-heading h1');
  heads.forEach(split);
  const replay = h => { h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); };

  /* ---- Scroll reveals + counters ---- */
  const sel = '.summary-block,.track-section .section-label,.track-section h2,.track-row,.author-block,.content-section,' +
    '.plain-card,.thinker-card,.teacher-card,.photo-gallery figure,.process-item,.objective-card,.essay-excerpt,' +
    '.chapter-heading .eyebrow,.chapter-heading .lead,.stat';
  const targets = $(sel);
  targets.forEach(el => {
    const big = el.matches('.content-section,.summary-block,.author-block');
    const idx = [...el.parentElement.children].filter(x => x.matches(sel)).indexOf(el);
    el.style.setProperty('--d', big ? '0ms' : (idx % 6) * 70 + 'ms');
    el.classList.add('rv');
  });

  const count = el => {
    const n = el.querySelector('b'), to = +n.dataset.to, t0 = performance.now();
    const f = t => {
      const p = Math.min((t - t0) / 1300, 1);
      n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.classList.contains('stat')) count(e.target);
    io.unobserve(e.target);
  }), { threshold: .08, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(el => io.observe(el));

  /* ---- Chapter wipe + replay on route change ---- */
  const wipe = document.createElement('div');
  wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
  wipe.innerHTML = '<span></span>';
  document.body.append(wipe);

  let timer;
  window.addEventListener('hashchange', () => {
    const link = document.querySelector(`[data-route="${cur()}"]`);
    wipe.firstChild.textContent = link ? link.textContent : '';
    wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go');
    tint();
    clearTimeout(timer);
    timer = setTimeout(() => {           // reset while the wipe fully covers the screen
      const page = document.querySelector(`[data-page="${cur()}"]`);
      $(sel, page).forEach(el => { el.classList.remove('in'); io.unobserve(el); io.observe(el); });
      $('h1.kin', page).forEach(replay);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 450);
  });

  /* ---- Progress bar ---- */
  const bar = document.createElement('div');
  bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  let tick = false;
  const upd = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener('hashchange', upd);

  /* ---- Pointer-only effects ---- */
  if (matchMedia('(pointer:fine)').matches) {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow'; glow.setAttribute('aria-hidden', 'true');
    document.body.append(glow);
    addEventListener('mousemove', e => {
      glow.classList.add('on');
      glow.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => glow.classList.remove('on'));

    $('.teacher-card,.thinker-card,.photo-gallery figure').forEach(el => {
      el.classList.add('tilt');
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
        el.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 8 + 'deg');
      });
      el.addEventListener('mouseleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }
  /* ---- Per-track signatures: one small animated piece per chapter, built from that chapter's own story ---- */
  const lessonSplit = [['Michelle', 15, '#ff6fb5'], ['Nica', 15, '#4cc9ff'], ['Davier', 15, '#c7ff57']];
  const owner = lessonSplit.flatMap(([n, m, c]) => Array(m).fill([n, c]));      // one entry per minute
  const total = owner.length;
  const cells = owner.map(([, c]) => `<i style="--c:${c}"></i>`).join('');
  const legend = lessonSplit.map(([n, m, c]) => `<li style="--c:${c}">${n}<small>${m} min</small></li>`).join('');
  const sigs = {
    philosophy: '<div class="venn"><b>Montessori<small>autonomy</small></b><b>Freire<small>critical consciousness</small></b><em>liberation</em></div>',
    'integration-journey': '<div class="roll"><span>English ×</span><div class="roll-win"><div class="roll-list"><i>self-awareness</i><i>self-management</i><i>social awareness</i><i>relationship skills</i><i>responsible decisions</i><i>self-awareness</i></div></div></div>',
    'sep-report': '<ul class="check"><li><u></u>Cover the content</li><li><u></u>Run every activity</li><li><u></u>Stay on the minute</li><li class="real"><u></u>Follow the students’ pace</li></ul>',
    'lesson-plan': `<div class="mins"><div class="mins-top"><b>00</b><span>/ ${total} min</span><em class="who"></em></div><div class="cells">${cells}</div><ul class="legend">${legend}</ul></div>`,
    'teaching-demo': '<div class="sq"><span><b>S</b>Survey</span><span><b>Q</b>Question</span><span><b>R</b>Read</span><span><b>R</b>Recall</span><span><b>R</b>Review</span></div>',
    'peer-assessment': '<div class="bubbles"><span>What was clear?</span><span>What could I improve?</span><span>What I will do next</span><i>✌</i></div>',
    reflection: '<div class="breathe"><div class="orb"></div><div class="phase"><i>Before</i><i>During</i><i>After</i></div></div>'
  };
  Object.entries(sigs).forEach(([k, html]) => {
    const h = document.querySelector(`[data-page="${k}"] .chapter-heading`);
    if (h) h.insertAdjacentHTML('beforeend', `<div class="sig" aria-hidden="true">${html}</div>`);
  });

  // Lesson plan clock: fills minute by minute while that chapter is open
  const lp = document.querySelector('[data-page="lesson-plan"]');
  const dots = $('.mins .cells i'), clock = document.querySelector('.mins-top b');
  let min = 0;
  if (lp && clock) setInterval(() => {
    if (!lp.classList.contains('active')) { min = 0; return; }
    min = (min + 1) % 62;                       // 45 to fill, then a short hold
    dots.forEach((d, i) => d.classList.toggle('on', i < min));
    clock.textContent = String(Math.min(min, 45)).padStart(2, '0');
  }, 220);

})();
