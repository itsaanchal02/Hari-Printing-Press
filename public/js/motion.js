// Hari Printing Press — light motion: reveal on scroll, header shadow.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEL = '[data-reveal], .item, .pc, .tcard, .steps li, .trust .wrap > div, .faq details';
  const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {rootMargin: '0px 0px -8% 0px', threshold: 0.08}) : null;
  const prep = root => {
    root.querySelectorAll(SEL).forEach(el => {
      if (el.dataset.rvd) return; el.dataset.rvd = 1;
      if (!io) { el.classList.add('in'); return; }
      const sibs = [...el.parentElement.children].filter(x => x.matches(SEL));
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 0.07 + 's');
      el.classList.add('rv'); io.observe(el);
    });
  };
  const start = () => {
    prep(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && prep(n.parentElement || document)))).observe(document.body, {childList: true, subtree: true});
    const h = document.querySelector('header');
    const onScroll = () => h && h.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, {passive: true}); onScroll();
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
})();
