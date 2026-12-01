/* Everything on the page drifts a few pixels with the mouse, like the 3D model turning toward it.
   Layers move by different amounts (titles and pictures more, body text less), so the page feels layered.
   Mouse only; off for reduced motion. Uses the CSS `translate` property so it never fights other transforms. */
(()=>{
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const LAYERS = [                       // selector, how far it drifts (px at the edge of the screen)
    ['h1', 16], ['.hero .lead, .hero .status, .hero .firsts', 9], ['.mode-rail', 14],
    ['.stop .card', 10], ['.page-head .in > :not(h1)', 8], ['.page-head .model, .page-head figure, .page-head img:not(h1 img)', 18],
    ['.band .intro', 7], ['.kstats .stat', 12], ['.band .in > :not(.intro):not(.kstats)', 6],
  ];
  let els = [];
  const collect = () => { els = []; const seen = new Set();
    for (const [sel, d] of LAYERS) document.querySelectorAll(sel).forEach((e,i) => { if (seen.has(e)) return; seen.add(e); els.push([e, d*(1 + (i%3-1)*0.15)]); }); };
  let tx=0, ty=0, x=0, y=0, raf=0;
  const step = () => {
    x += (tx-x)*0.08; y += (ty-y)*0.08;
    for (const [e,d] of els) { const r = e.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight+100) continue;
      e.style.translate = `${(-x*d).toFixed(2)}px ${(-y*d*0.6).toFixed(2)}px`; }
    raf = (Math.abs(tx-x) > 0.001 || Math.abs(ty-y) > 0.001) ? requestAnimationFrame(step) : 0;
  };
  addEventListener('pointermove', e => { tx = (e.clientX/innerWidth)*2-1; ty = (e.clientY/innerHeight)*2-1; if (!raf) raf = requestAnimationFrame(step); }, {passive:true});
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(step); }, {passive:true});
  // the tour builds its stops after load, so look again once the page has settled
  collect(); addEventListener('load', () => setTimeout(collect, 300));
})();
