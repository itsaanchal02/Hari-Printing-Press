// Hari Printing Press — motion: reveal on scroll, scroll progress, hero spotlight and parallax,
// 3D tilt on cards, number count-up. Everything is skipped when the visitor asks for reduced motion.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const SEL = '[data-reveal], .head, .item, .pc, .tcard, .steps li, .trust .wrap > div, .faq details';

  /* reveal on scroll */
  const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); countUp(e.target); } });
  }, {rootMargin: '0px 0px -8% 0px', threshold: 0.08}) : null;
  const prep = root => {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(SEL).forEach(el => {
      if (el.dataset.rvd) return; el.dataset.rvd = 1;
      if (!io) { el.classList.add('in'); return; }
      const sibs = [...el.parentElement.children].filter(x => x.matches(SEL));
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 0.07 + 's');
      el.classList.add('rv'); io.observe(el);
    });
  };

  /* count a number up, keeping any words after it ("7 days") */
  function countUp(box) {
    if (reduce) return;
    box.querySelectorAll('[data-count]').forEach(el => {
      const m = el.textContent.match(/^(\d+)(.*)$/); if (!m) return;
      const end = +m[1], rest = m[2], t0 = performance.now(), dur = 1100;
      const step = now => { const p = Math.min(1, (now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = v + rest; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  function start() {
    prep(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && prep(n.parentElement || document))))
      .observe(document.body, {childList: true, subtree: true});

    /* header shadow + scroll progress */
    const h = document.querySelector('header'), bar = document.getElementById('progress');
    const onScroll = () => {
      h && h.classList.toggle('scrolled', scrollY > 8);
      if (bar) { const max = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : 0); }
    };
    addEventListener('scroll', onScroll, {passive: true}); addEventListener('resize', onScroll); onScroll();

    if (reduce || !finePointer) return;

    /* hero: spotlight follows the mouse, floating cards drift a little */
    const hero = document.getElementById('hero');
    if (hero) {
      const flies = [...hero.querySelectorAll('.fly')];
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        hero.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); hero.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        flies.forEach((f, i) => { const k = (i % 2 ? -1 : 1) * (10 + i * 4); f.style.translate = `${((x - .5) * k).toFixed(1)}px ${((y - .5) * k).toFixed(1)}px`; });
      });
      hero.addEventListener('pointerleave', () => flies.forEach(f => f.style.translate = '0 0'));
    }

    /* 3D tilt on cards */
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.item, .pc, .tcard');
      document.querySelectorAll('.tilt').forEach(x => { if (x !== c) { x.classList.remove('tilt'); x.style.removeProperty('--rx'); x.style.removeProperty('--ry'); } });
      if (!c) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg'); c.classList.add('tilt');
    }, {passive: true});
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
})();
