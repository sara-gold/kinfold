/* Evidence page: the headline numbers as small objects, rendered with the same lighting and materials
   as the Kinfold 3D model (tools/render-stats.html makes the images in assets/stats).
   Uses only the figures already on the page: 3 architectures, 62% less bending (V3c vs V2c),
   107 passing tests, 38 checked claims. Hover (or tap) any object and it jingles. */
(()=>{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ART = {
    blocks:['stat-blocks',1037,'Three wooden alphabet blocks lettered F, T and D, for the fixed, telescoping and detachable chassis architectures.'],
    pie:   ['stat-pie',655,'A wooden pie chart: 62 percent of V2c upright bending removed in V3c, 38 percent remains.'],
    cane:  ['stat-cane',327,'A wooden walking cane with a leather band.'],
    abacus:['stat-abacus',618,'A wooden abacus with 38 beads: three rods of 10 and one of 8.'],
  };
  document.querySelectorAll('.stat-art[data-viz]').forEach(h=>{
    const a = ART[h.dataset.viz]; if(!a) return;
    const img = new Image(a[1],480); img.src = `assets/stats/${a[0]}.webp`; img.alt = a[2]; img.decoding = 'async';
    img.className = 'jig' + (h.dataset.viz==='pie' ? ' pie' : '');
    // a tap jingles it once on phones
    img.addEventListener('pointerdown',()=>{ img.classList.remove('ring'); void img.offsetWidth; img.classList.add('ring'); });
    img.addEventListener('animationend',()=>img.classList.remove('ring'));
    h.appendChild(img);
  });
  // each object tilts a little toward the mouse
  if(!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches){
    let raf=0,mx=0,my=0;
    addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(!raf)raf=requestAnimationFrame(()=>{raf=0;
      document.querySelectorAll('.stat-art img').forEach(s=>{const b=s.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
        const dx=Math.max(-1,Math.min(1,(mx-(b.left+b.width/2))/(innerWidth/2))), dy=Math.max(-1,Math.min(1,(my-(b.top+b.height/2))/(innerHeight/2)));
        s.style.transform=`rotateY(${(dx*14).toFixed(1)}deg) rotateX(${(-dy*10).toFixed(1)}deg) translate(${(dx*6).toFixed(1)}px,${(dy*4).toFixed(1)}px)`})})},{passive:true});
  }
  // drop in as each one scrolls into view
  // (staggered left to right; the delay is cleared afterwards so hovering responds at once)
  const stats = [...document.querySelectorAll('.stat')];
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; io.unobserve(e.target);
    const img = e.target.querySelector('.stat-art img'), d = (stats.indexOf(e.target)%4)*0.09;
    if(img){ img.style.transitionDelay = `0s,${d}s,${d}s`; setTimeout(()=>img.style.transitionDelay='', 900+d*1000); }
    e.target.classList.add('in'); }),{threshold:.3});
  document.querySelectorAll('.stat').forEach(f=>{ if(reduce) f.classList.add('in'); io.observe(f); });
})();
