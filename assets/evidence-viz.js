/* Evidence page: the five headline numbers drawn as pictures.
   Uses only the figures already on the page: 3 architectures, 62% less bending (V3c vs V2c),
   0.085% modeled stability-boundary crossings, 107 passing tests, 38 checked claims.
   Each picture builds when it scrolls into view. */
(()=>{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs={}, parent) => { const e=document.createElementNS(NS,tag); for (const k in attrs) e.setAttribute(k,attrs[k]); if(parent) parent.appendChild(e); return e; };
  // resolve a design token (which may use light-dark()) to a color canvas and SVG accept
  const css = v => { const t=document.createElement('i'); t.style.color=`var(${v})`; t.style.display='none'; document.body.appendChild(t); const c=getComputedStyle(t).color; t.remove(); return c; };

  /* 1. Three chassis architectures as wooden ABC blocks */
  function blocks(host){
    const svg = el('svg',{viewBox:'0 0 360 170',role:'img','aria-label':'Three blocks: fixed, telescoping and detachable chassis architectures. Fixed was taken forward as V3c.'},host);
    const items=[['F','Fixed'],['T','Telescoping'],['D','Detachable']];
    items.forEach(([L,name],i)=>{
      const g = el('g',{class:'blk',style:`--i:${i}`,transform:`translate(${30+i*110} 22)`},svg);
      const s=64, d=22;
      el('path',{d:`M0 ${d} L${d} 0 L${s+d} 0 L${s} ${d} Z`,class:'blk-top'},g);
      el('path',{d:`M${s} ${d} L${s+d} 0 L${s+d} ${s} L${s} ${s+d} Z`,class:'blk-side'},g);
      el('rect',{x:0,y:d,width:s,height:s,rx:4,class:'blk-face'},g);
      el('rect',{x:6,y:d+6,width:s-12,height:s-12,rx:3,class:'blk-inset'},g);
      const t=el('text',{x:s/2,y:d+s/2+2,class:'blk-letter','text-anchor':'middle','dominant-baseline':'central'},g); t.textContent=L;
      const n=el('text',{x:(s+d)/2,y:d+s+30,class:'vz-lbl','text-anchor':'middle'},g); n.textContent=name;
      if(i===0){const v=el('text',{x:(s+d)/2,y:d+s+48,class:'vz-tag','text-anchor':'middle'},g); v.textContent='taken forward as V3c'}
    });
  }

  /* 2. 62% less upright bending: V2c as the baseline bar, V3c as what remains */
  function bending(host){
    const narrow = host.clientWidth < 520;
    const svg = el('svg',{viewBox:narrow?'0 0 360 170':'0 0 720 170',role:'img','aria-label':'Calculated upright bending relative to V2c: V2c 100, V3c 38, a 62 percent reduction.'},host);
    const x0=46, W=narrow?296:600, bh=30;
    const row=(y,label,val,cls)=>{
      el('text',{x:x0-10,y:y+bh/2,class:'vz-lbl','text-anchor':'end','dominant-baseline':'central'},svg).textContent=label;
      const r=el('rect',{x:x0,y,height:bh,rx:4,width:reduce?W*val/100:0,class:cls},svg);
      const t=el('text',{x:x0+W*val/100+8,y:y+bh/2,class:'vz-val','dominant-baseline':'central'},svg); t.textContent=val;
      if(val===100){t.setAttribute('x',x0+W-8);t.setAttribute('text-anchor','end');t.classList.add('on-bar')}
      return r;
    };
    const a=row(26,'V2c',100,'bar-old'), b=row(78,'V3c',38,'bar-new');
    // the removed part, outlined, with a bracket
    const gone=el('rect',{x:x0+W*.38+2,y:78,width:W*.62-2,height:bh,rx:4,class:'bar-gone',opacity:reduce?1:0},svg);
    const br=el('path',{d:`M${x0+W*.38+2} 124 v6 H${x0+W} v-6`,class:'bracket',opacity:reduce?1:0},svg);
    const bt=el('text',{x:x0+W*.69,y:150,class:'vz-val','text-anchor':'middle',opacity:reduce?1:0},svg); bt.textContent='62% less';
    el('text',{x:x0,y:14,class:'vz-axis'},svg).textContent='Calculated upright bending, V2c = 100';
    return ()=>{ a.style.transition=b.style.transition='width 1s cubic-bezier(.2,.7,.2,1)';
      a.setAttribute('width',W); setTimeout(()=>b.setAttribute('width',W*.38),250);
      setTimeout(()=>[gone,br,bt].forEach(e=>{e.style.transition='opacity .6s';e.setAttribute('opacity',1)}),1150); };
  }

  /* 3. 0.085%: one grid of 10,000 modeled cases with 8.5 of them marked */
  function waffle(host){
    const N=100, c=document.createElement('canvas'); c.setAttribute('role','img');
    c.setAttribute('aria-label','A grid of 10,000 squares; 8 and a half are marked, which is 0.085 percent.'); host.appendChild(c);
    const marked=[[12,18],[27,64],[41,9],[55,83],[63,37],[78,71],[86,22],[93,55]], half=[34,46];
    let shown=reduce?1:0;
    const draw=()=>{
      const w=host.clientWidth, cell=w/N, dpr=Math.min(devicePixelRatio||1,2);
      c.width=w*dpr;c.height=w*dpr;c.style.width=c.style.height=w+'px';
      const g=c.getContext('2d');g.scale(dpr,dpr);
      g.fillStyle=css('--sky')||'#cfe0ea';
      for(let i=0;i<N;i++)for(let j=0;j<N;j++)g.fillRect(i*cell+.35,j*cell+.35,cell-.7,cell-.7);
      g.fillStyle=css('--cta')||'#3f5866';
      const k=Math.round(marked.length*shown);
      marked.slice(0,k).forEach(([i,j])=>{g.beginPath();g.arc((i+.5)*cell,(j+.5)*cell,cell*1.6,0,Math.PI*2);g.fill()});
      if(shown>=1){const[i,j]=half;g.beginPath();g.arc((i+.5)*cell,(j+.5)*cell,cell*1.6,-Math.PI/2,Math.PI/2);g.fill();
        g.strokeStyle=g.fillStyle;g.lineWidth=1;g.beginPath();g.arc((i+.5)*cell,(j+.5)*cell,cell*1.6,0,Math.PI*2);g.stroke()}
    };
    draw(); new ResizeObserver(draw).observe(host);
    return ()=>{const t0=performance.now();const step=t=>{shown=Math.min(1,(t-t0)/1400);draw();if(shown<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
  }

  /* 4. 107 passing tests as a pile of balls */
  function balls(host){
    const per=15, r=10, dx=r*2+2, dy=r*1.75, rows=Math.ceil(107/per);
    const H=rows*dy+r*2+8, Wd=per*dx+r+6;
    const svg=el('svg',{viewBox:`0 0 ${Wd} ${H}`,role:'img','aria-label':'107 balls, one for each passing automated test.'},host);
    const defs=el('defs',{},svg), gr=el('radialGradient',{id:'ballG',cx:'35%',cy:'32%',r:'70%'},defs);
    el('stop',{offset:'0','stop-color':'#ffffff','stop-opacity':.95},gr);
    el('stop',{offset:'.35','stop-color':css('--sky')||'#c8dbe7'},gr);
    el('stop',{offset:'1','stop-color':css('--deep')||'#4f6a7a'},gr);
    let n=0;
    for(let row=0;row<rows;row++){
      const inRow=Math.min(per,107-row*per);
      for(let k=0;k<inRow;k++){
        const x=r+4+k*dx+(row%2?dx/2:0), y=H-r-4-row*dy;
        const b=el('circle',{cx:x,cy:y,r,fill:'url(#ballG)',class:'ball',style:`--i:${n}`},svg);
        el('title',{},b).textContent=`Test ${n+1} of 107: passing`; n++;
      }
    }
  }

  /* 5. 38 checked claims as small ticked blocks */
  function checks(host){
    const per=10, s=26, gap=6, rows=Math.ceil(38/per);
    const svg=el('svg',{viewBox:`0 0 ${per*(s+gap)} ${rows*(s+gap)}`,role:'img','aria-label':'38 small blocks, each ticked: one for each quantitative claim checked against the engineering results.'},svg0(host));
    for(let i=0;i<38;i++){
      const x=(i%per)*(s+gap), y=Math.floor(i/per)*(s+gap);
      const g=el('g',{class:'chk',style:`--i:${i}`,transform:`translate(${x} ${y})`},svg);
      el('rect',{width:s,height:s,rx:5,class:'chk-box'},g);
      el('path',{d:`M7 ${s/2+1} l5 5 l8 -10`,class:'chk-tick'},g);
      el('title',{},g).textContent=`Claim ${i+1} of 38: checked`;
    }
  }
  function svg0(h){return h}

  const makers={blocks,bending,waffle,balls,checks};
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return; io.unobserve(e.target);
    e.target.classList.add('in'); const go=e.target._go; if(go&&!reduce)go();
  }),{threshold:.35});
  document.querySelectorAll('[data-viz]').forEach(h=>{
    const go=makers[h.dataset.viz]&&makers[h.dataset.viz](h);
    const fig=h.closest('.vz'); if(fig){fig._go=go; if(reduce)fig.classList.add('in'); io.observe(fig)}
  });
})();
