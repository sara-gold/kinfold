/* Evidence page: the headline numbers as small illustrations in Kinfold's palette
   (oat, wood, leather, soft sky and the felt pastels of the stroller's rattle toy).
   Uses only the figures already on the page: 62% less bending (V3c vs V2c), 3 architectures,
   107 passing tests, 38 checked claims. Hover (or tap) any object and it jingles. */
(()=>{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS='http://www.w3.org/2000/svg';
  const el=(tag,a={},p)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
  const txt=(p,x,y,s,cls,anchor='middle')=>{const t=el('text',{x,y,class:cls,'text-anchor':anchor},p);t.textContent=s;return t};
  const C={frameDk:'#BFAA8E',leather:'#C49A72',wood:'#E2C79F',woodDk:'#C9A878',
    sky:'#C8DBE7',felt:'#BCD2E2',butter:'#EADBA6',sage:'#B9C6A8',blush:'#E7CFC0',deep:'#4F6A7A',ink:'#3E342D'};
  let uid=0;const id=s=>`kf${s}${++uid}`;
  function shine(defs,base){const g=el('radialGradient',{id:id('g'),cx:'35%',cy:'30%',r:'75%'},defs);
    el('stop',{offset:0,'stop-color':'#fff','stop-opacity':.85},g);el('stop',{offset:.4,'stop-color':base},g);el('stop',{offset:1,'stop-color':base},g);return `url(#${g.id})`}
  const ground=(p,cx,cy,rx)=>el('ellipse',{cx,cy,rx,ry:rx*.12,fill:'#5A4434',opacity:.10},p);
  // a hoverable thing that jingles; a tap does it too on phones
  const jig=(p,cls='')=>{const g=el('g',{class:'jig '+cls},p);
    g.addEventListener('pointerdown',()=>{g.classList.remove('ring');void g.getBBox();g.classList.add('ring')});
    g.addEventListener('animationend',()=>g.classList.remove('ring'));
    // an invisible hover area over the whole object, so thin things like the cane are easy to catch
    requestAnimationFrame(()=>{const b=g.getBBox();el('rect',{x:b.x-6,y:b.y-6,width:b.width+12,height:b.height+12,fill:'transparent'},g)});
    return g};

  /* 62%: one plain pie. Deep blue is the bending V3c no longer has; sky is what remains of V2c's. */
  function pie(host){
    const svg=el('svg',{viewBox:'0 0 400 250',role:'img','aria-label':'Pie chart: 62 percent of V2c upright bending removed in V3c, 38 percent remains.'},host);
    const cx=118,cy=118,R=96,r=R/2,Cc=2*Math.PI*r;
    ground(svg,cx,cy+R+12,R*.8);
    const g=jig(svg,'pie');
    el('circle',{cx,cy,r:R,fill:C.sky},g);
    const slice=el('circle',{cx,cy,r,fill:'none',stroke:C.deep,'stroke-width':R,'stroke-dasharray':`${reduce?Cc*.62:0} ${Cc}`,transform:`rotate(-90 ${cx} ${cy})`},g);
    el('circle',{cx,cy,r:R,fill:'none',stroke:'#FBF8F4','stroke-width':3},g);
    const L=(y,col,big,small)=>{el('rect',{x:250,y:y-9,width:18,height:18,rx:5,fill:col},svg);
      const t=txt(svg,278,y,big,'vz-lbl','start');t.setAttribute('dominant-baseline','central');txt(svg,278,y+24,small,'vz-note','start')};
    L(88,C.deep,'62% removed','by moving the brace');
    L(148,C.sky,'38% remains','of V2c’s bending');
    return ()=>{slice.style.transition='stroke-dasharray 1.3s cubic-bezier(.3,.8,.3,1)';requestAnimationFrame(()=>slice.setAttribute('stroke-dasharray',`${Cc*.62} ${Cc}`))};
  }

  /* 3 architectures: felt-pastel ABC blocks */
  function blocks(host){
    const svg=el('svg',{viewBox:'0 0 360 270',role:'img','aria-label':'Three toy blocks lettered F, T and D for fixed, telescoping and detachable chassis architectures. Fixed became V3c.'},host);
    ground(svg,176,214,160);
    [['F','Fixed',C.sky,'#A9C4D6'],['T','Telescoping',C.butter,'#D8C68A'],['D','Detachable',C.sage,'#9FAE8D']].forEach(([L,name,col,dk],i)=>{
      const s=72,d=20,x=26+i*104,y=212-s-d;
      const g=jig(el('g',{class:'drop',style:`--i:${i}`},svg));
      el('path',{d:`M${x} ${y+d} L${x+d} ${y} H${x+s+d} L${x+s} ${y+d} Z`,fill:col},g);
      el('path',{d:`M${x} ${y+d} L${x+d} ${y} H${x+s+d} L${x+s} ${y+d} Z`,fill:'#fff',opacity:.4},g);
      el('path',{d:`M${x+s} ${y+d} L${x+s+d} ${y} V${y+s} L${x+s} ${y+s+d} Z`,fill:dk},g);
      el('rect',{x,y:y+d,width:s,height:s,rx:8,fill:col},g);
      el('rect',{x:x+7,y:y+d+7,width:s-14,height:s-14,rx:6,fill:'none',stroke:'#fff','stroke-width':2.5,opacity:.85},g);
      txt(g,x+s/2,y+d+s/2+14,L,'blk-letter');
      txt(svg,x+s/2+6,240,name,'vz-lbl');
      if(i===0){el('rect',{x:x+s/2+6-46,y:250,width:92,height:20,rx:10,fill:C.sky},svg);txt(svg,x+s/2+6,264,'became V3c','vz-tag')}
    });
  }

  /* 107 passing tests: a walking cane standing by the number */
  function cane(host){
    const svg=el('svg',{viewBox:'0 0 160 300',role:'img','aria-label':'A wooden walking cane with a leather band.'},host);
    ground(svg,88,282,46);
    const g=jig(el('g',{class:'drop',style:'--i:0'},svg),'cane');
    const crook='M90 278 V62 a28 28 0 0 0 -56 0 v16';
    el('path',{d:crook,fill:'none',stroke:C.woodDk,'stroke-width':17,'stroke-linecap':'round'},g);
    el('path',{d:crook,fill:'none',stroke:C.wood,'stroke-width':11,'stroke-linecap':'round'},g);
    el('path',{d:'M86 268 V70',fill:'none',stroke:'#fff','stroke-width':2.5,'stroke-linecap':'round',opacity:.35},g);
    el('rect',{x:80,y:118,width:20,height:12,rx:5,fill:C.leather},g);
    el('rect',{x:80,y:136,width:20,height:5,rx:2.5,fill:C.leather,opacity:.8},g);
    el('rect',{x:79,y:266,width:22,height:18,rx:6,fill:C.ink,opacity:.72},g);
  }

  /* 38 claims checked: a wooden abacus in rattle-bead colours, one bead per claim */
  function abacus(host){
    const svg=el('svg',{viewBox:'0 0 400 260',role:'img','aria-label':'A wooden abacus with 38 beads counted across: three rows of 10 and a row of 8.'},host);
    const defs=el('defs',{},svg), cols=[C.felt,C.butter,C.sage,C.blush].map(b=>shine(defs,b));
    ground(svg,200,236,165);
    const L=40,Rr=360,T=34,B=212, gap=(B-T)/5;
    [L,Rr].forEach(x=>{el('line',{x1:x,y1:T,x2:x,y2:B+18,stroke:C.woodDk,'stroke-width':16,'stroke-linecap':'round'},svg);el('line',{x1:x,y1:T,x2:x,y2:B+18,stroke:C.wood,'stroke-width':10,'stroke-linecap':'round'},svg)});
    [10,10,10,8].forEach((cnt,k)=>{const y=T+gap*(k+1);
      el('line',{x1:L,y1:y,x2:Rr,y2:y,stroke:C.frameDk,'stroke-width':2.5},svg);
      [0,1].forEach(q=>el('ellipse',{cx:Rr-22-q*21,cy:y,rx:10,ry:13,fill:'#E9E1D5'},svg));
      const row=jig(svg,'row');
      for(let q=0;q<cnt;q++){const n=k*10+q;const b=el('ellipse',{cx:L+24+q*21,cy:y,rx:10,ry:13,fill:cols[k],class:'bead',style:`--i:${n}`},row);
        el('title',{},b).textContent=`Claim ${n+1} of 38: checked`}
    });
    [T,B].forEach(y=>{el('rect',{x:L-14,y:y-9,width:Rr-L+28,height:18,rx:9,fill:C.woodDk},svg);el('rect',{x:L-12,y:y-8,width:Rr-L+24,height:13,rx:6.5,fill:C.wood},svg)});
  }

  const makers={pie,blocks,cane,abacus};
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');if(e.target._go&&!reduce)e.target._go()}),{threshold:.3});
  document.querySelectorAll('.vz').forEach(f=>{const h=f.querySelector('[data-viz]');const go=h&&makers[h.dataset.viz]&&makers[h.dataset.viz](h);f._go=go;if(reduce)f.classList.add('in');io.observe(f)});
})();
