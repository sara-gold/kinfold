/* Evidence page: the five headline numbers as small illustrations in Kinfold's own palette
   (oat, wood, leather, soft sky and the felt pastels of the stroller's rattle toy).
   Each mixes the two generations Kinfold is for: blocks and baskets, reading glasses, a cane, an abacus.
   Uses only the figures already on the page: 3 architectures, 62% less bending (V3c vs V2c),
   0.085% modeled stability-boundary crossings, 107 passing tests, 38 checked claims. */
(()=>{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS='http://www.w3.org/2000/svg';
  const el=(tag,a={},p)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
  const txt=(p,x,y,s,cls,anchor='middle')=>{const t=el('text',{x,y,class:cls,'text-anchor':anchor},p);t.textContent=s;return t};
  const C={oat:'#EBE2D6',frame:'#D8C7B0',frameDk:'#BFAA8E',leather:'#C49A72',wood:'#E2C79F',woodDk:'#C9A878',
    sky:'#C8DBE7',felt:'#BCD2E2',butter:'#EADBA6',sage:'#B9C6A8',blush:'#E7CFC0',deep:'#4F6A7A',ink:'#3E342D',brand:'#8A7465'};
  let uid=0;const id=s=>`kf${s}${++uid}`;
  // soft round highlight for balls and beads
  function shine(defs,base){const g=el('radialGradient',{id:id('g'),cx:'35%',cy:'30%',r:'75%'},defs);
    el('stop',{offset:0,'stop-color':'#fff','stop-opacity':.85},g);el('stop',{offset:.4,'stop-color':base},g);el('stop',{offset:1,'stop-color':base},g);return `url(#${g.id})`}
  const ground=(p,cx,cy,rx)=>el('ellipse',{cx,cy,rx,ry:rx*.12,fill:'#5A4434',opacity:.10},p);

  /* 1. 62%: two Kinfold handle uprights under the same load. V3c, with the moved brace, bends 62% less than V2c. */
  function bending(host){
    const svg=el('svg',{viewBox:'140 0 440 270',role:'img','aria-label':'Two handle uprights under the same load. V2c bends by 100 units; V3c bends by 38, which is 62 percent less.'},host);
    const posts=[{x:250,v:100,name:'V2c',note:'earlier brace'},{x:470,v:38,name:'V3c',note:'revised brace'}];
    const H=170, base=222, K=.62;  // px of sway per unit of bending, drawn larger than life so it can be seen
    const parts=[];
    posts.forEach(p=>{
      ground(svg,p.x,base+4,70);
      el('line',{x1:p.x,y1:base,x2:p.x,y2:base-H,stroke:C.frameDk,'stroke-width':2,'stroke-dasharray':'2 7','stroke-linecap':'round',opacity:.7},svg);
      const shadow=el('path',{fill:'none',stroke:C.frameDk,'stroke-width':20,'stroke-linecap':'round'},svg);
      const tube=el('path',{fill:'none',stroke:C.frame,'stroke-width':16,'stroke-linecap':'round'},svg);
      const grip=el('g',{},svg);
      el('rect',{x:-30,y:-11,width:60,height:22,rx:11,fill:C.leather},grip);
      el('rect',{x:-26,y:-9,width:52,height:7,rx:3.5,fill:'#fff',opacity:.2},grip);
      [-18,18].forEach(dx=>el('rect',{x:dx-1.5,y:-11,width:3,height:22,fill:'#F6F0E6',opacity:.8},grip));
      el('circle',{cx:p.x,cy:base,r:13,fill:C.oat,stroke:C.frameDk,'stroke-width':2},svg);
      const arrow=el('g',{},svg);
      el('path',{d:'M0 -58 V-26 M-8 -36 L0 -24 L8 -36',fill:'none',stroke:C.deep,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'},arrow);
      txt(svg,p.x,base+36,p.name,'vz-lbl');
      txt(svg,p.x,base+54,p.note,'vz-note');
      const val=txt(svg,0,0,'','vz-val','start');
      parts.push({p,shadow,tube,grip,arrow,val});
    });
    const set=f=>parts.forEach(({p,shadow,tube,grip,arrow,val})=>{
      const sway=p.v*K*f, tx=p.x+sway, ty=base-H+sway*.12;
      const d=`M${p.x} ${base} C ${p.x} ${base-H*.45}, ${p.x+sway*.15} ${base-H*.85}, ${tx} ${ty}`;
      shadow.setAttribute('d',d);tube.setAttribute('d',d);
      grip.setAttribute('transform',`translate(${tx} ${ty}) rotate(${sway*.18})`);
      arrow.setAttribute('transform',`translate(${tx} ${ty})`);
      val.setAttribute('x',tx+40);val.setAttribute('y',ty+5);val.textContent=Math.round(p.v*f);
    });
    const pill=el('g',{opacity:reduce?1:0},svg);
    el('rect',{x:318,y:150,width:100,height:30,rx:15,fill:C.sky},pill);
    txt(pill,368,170,'62% less','vz-pill');
    set(reduce?1:0);
    return ()=>{const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-k,3);set(e);
      if(k<1)requestAnimationFrame(step);else{pill.style.transition='opacity .6s';pill.setAttribute('opacity',1)}};requestAnimationFrame(step)};
  }

  /* 2. 0.085%: 10,000 modeled cases; you need your reading glasses to spot the 8 and a half */
  function waffle(host){
    const svg=el('svg',{viewBox:'0 0 400 300',role:'img','aria-label':'A field of 10,000 tiny dots, one per modeled case. 8 and a half are marked in blue, which is 0.085 percent. A pair of reading glasses magnifies two of them.'},host);
    const defs=el('defs',{},svg), X=26, Y=22, S=256, c=S/100;
    const pat=()=>{const pt=el('pattern',{id:id('p'),width:c,height:c,patternUnits:'userSpaceOnUse',x:X,y:Y},defs);
      el('circle',{cx:c/2,cy:c/2,r:c*.32,fill:'#D9CBB8'},pt);return `url(#${pt.id})`};
    el('rect',{x:X-8,y:Y-8,width:S+16,height:S+16,rx:14,fill:'#F7F1E8'},svg);
    el('rect',{x:X,y:Y,width:S,height:S,fill:pat()},svg);
    const marked=[[12,18],[27,64],[41,9],[55,83],[63,37],[78,71],[86,22],[93,55]], half=[34,46];
    const dot=(g,i,j,r,halfDot)=>{const cx=X+(i+.5)*c, cy=Y+(j+.5)*c;
      if(halfDot){el('circle',{cx,cy,r:r*.86,fill:'none',stroke:C.deep,'stroke-width':r*.28},g);el('path',{d:`M${cx} ${cy-r} A${r} ${r} 0 0 1 ${cx} ${cy+r} Z`,fill:C.deep},g)}
      else el('circle',{cx,cy,r,fill:C.deep},g)};
    marked.forEach(([i,j],n)=>dot(el('g',{class:'pop',style:`--i:${n}`},svg),i,j,c*1.3));
    dot(el('g',{class:'pop',style:'--i:8'},svg),...half,c*1.3,true);
    // reading glasses: each lens shows the spot beneath it about three times larger
    const lens=[[X+34.5*c,Y+46.5*c],[X+63.5*c,Y+37.5*c]], R=40, Z=3.2;
    const gl=el('g',{class:'glasses'},svg);
    lens.forEach(([cx,cy])=>{
      const cp=el('clipPath',{id:id('c')},defs);el('circle',{cx,cy,r:R},cp);
      const m=el('g',{'clip-path':`url(#${cp.id})`},gl);
      el('circle',{cx,cy,r:R,fill:'#FBF8F4'},m);
      const z=el('g',{transform:`translate(${cx} ${cy}) scale(${Z}) translate(${-cx} ${-cy})`},m);
      el('rect',{x:X,y:Y,width:S,height:S,fill:pat()},z);
      marked.forEach(([i,j])=>dot(z,i,j,c*1.3)); dot(z,...half,c*1.3,true);
      el('path',{d:`M${cx-R*.6} ${cy-R*.45} a${R*.75} ${R*.75} 0 0 1 ${R*.5} ${-R*.28}`,fill:'none',stroke:'#fff','stroke-width':3,'stroke-linecap':'round',opacity:.8},gl);
    });
    const [a,b]=lens;
    lens.forEach(([cx,cy])=>el('circle',{cx,cy,r:R,fill:'none',stroke:C.brand,'stroke-width':4.5},gl));
    const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    el('path',{d:`M${a[0]+R*.93} ${a[1]-R*.35} Q ${mx} ${my-R*.6} ${b[0]-R*.93} ${b[1]-R*.35}`,fill:'none',stroke:C.brand,'stroke-width':4,'stroke-linecap':'round'},gl);
    el('path',{d:`M${b[0]+R} ${b[1]-8} L${b[0]+R+62} ${b[1]-30} q10 -3 13 6`,fill:'none',stroke:C.brand,'stroke-width':4,'stroke-linecap':'round','stroke-linejoin':'round'},gl);
    el('path',{d:`M${a[0]-R} ${a[1]-8} L${a[0]-R-20} ${a[1]-18}`,fill:'none',stroke:C.brand,'stroke-width':4,'stroke-linecap':'round'},gl);
    txt(svg,X+S+18,Y+S-28,'1 dot =','vz-note','start');txt(svg,X+S+18,Y+S-10,'1 case','vz-note','start');
  }

  /* 3. Three architectures as felt-pastel ABC blocks, with a cane leaning beside them */
  function blocks(host){
    const svg=el('svg',{viewBox:'0 0 400 280',role:'img','aria-label':'Three toy blocks lettered F, T and D for fixed, telescoping and detachable chassis architectures, with a wooden cane leaning beside them. Fixed became V3c.'},host);
    ground(svg,195,214,175);
    const items=[['F','Fixed',C.sky,'#A9C4D6'],['T','Telescoping',C.butter,'#D8C68A'],['D','Detachable',C.sage,'#9FAE8D']];
    items.forEach(([L,name,col,dk],i)=>{
      const s=72,d=20,x=34+i*100,y=212-s-d;
      const g=el('g',{class:'drop',style:`--i:${i}`},svg);
      el('path',{d:`M${x} ${y+d} L${x+d} ${y} H${x+s+d} L${x+s} ${y+d} Z`,fill:col},g);
      el('path',{d:`M${x} ${y+d} L${x+d} ${y} H${x+s+d} L${x+s} ${y+d} Z`,fill:'#fff',opacity:.4},g);
      el('path',{d:`M${x+s} ${y+d} L${x+s+d} ${y} V${y+s} L${x+s} ${y+s+d} Z`,fill:dk},g);
      el('rect',{x,y:y+d,width:s,height:s,rx:8,fill:col},g);
      el('rect',{x:x+7,y:y+d+7,width:s-14,height:s-14,rx:6,fill:'none',stroke:'#fff','stroke-width':2.5,opacity:.85},g);
      txt(g,x+s/2,y+d+s/2+14,L,'blk-letter');
      txt(svg,x+s/2+6,240,name,'vz-lbl');
      if(i===0){el('rect',{x:x+s/2+6-46,y:250,width:92,height:20,rx:10,fill:C.sky},svg);txt(svg,x+s/2+6,264,'became V3c','vz-tag')}
    });
    const cane=el('g',{class:'lean',transform:'translate(340 216) rotate(-13)'},svg);
    const crook='M0 0 V-170 a19 19 0 0 0 -38 0 v10';
    el('path',{d:crook,fill:'none',stroke:C.woodDk,'stroke-width':11,'stroke-linecap':'round'},cane);
    el('path',{d:crook,fill:'none',stroke:C.wood,'stroke-width':6.5,'stroke-linecap':'round'},cane);
    el('rect',{x:-6.5,y:-118,width:13,height:7,rx:3.5,fill:C.leather},cane);
    el('rect',{x:-7,y:-11,width:14,height:13,rx:4,fill:C.ink,opacity:.7},cane);
  }

  /* 4. 107 passing tests: a heap of felt balls in Kinfold's rattan basket */
  function balls(host){
    const svg=el('svg',{viewBox:'0 0 400 270',role:'img','aria-label':'A rattan basket heaped with 107 soft balls, one for each passing automated test.'},host);
    const defs=el('defs',{},svg), fills=[C.felt,C.butter,C.sage,C.blush].map(b=>shine(defs,b));
    ground(svg,200,234,150);
    el('path',{d:'M72 152 C 82 30, 318 30, 328 152',fill:'none',stroke:C.leather,'stroke-width':6,'stroke-linecap':'round'},svg);
    el('ellipse',{cx:200,cy:152,rx:142,ry:18,fill:C.woodDk},svg);
    const rows=[16,15,14,13,12,11,10,9,7], r=8, dx=17, dy=14.6; let n=0;
    rows.forEach((cnt,k)=>{const w=(cnt-1)*dx, y=160-k*dy;
      for(let q=0;q<cnt;q++){const b=el('circle',{cx:200-w/2+q*dx,cy:y,r,fill:fills[(q*3+k)%4],class:'ball',style:`--i:${n}`},svg);
        el('title',{},b).textContent=`Test ${n+1} of 107: passing`;n++}});
    el('path',{d:'M58 152 Q60 224 104 230 H296 Q340 224 342 152 Q200 178 58 152 Z',fill:C.wood},svg);
    for(let y=168;y<228;y+=12)el('path',{d:`M${64+(y-160)*.55} ${y} Q200 ${y+12} ${336-(y-160)*.55} ${y}`,fill:'none',stroke:C.woodDk,'stroke-width':2,opacity:.55},svg);
    for(let x=84;x<330;x+=16)el('path',{d:`M${x} 162 Q${x+(x-200)*.05} 196 ${x+(x-200)*.12} 228`,fill:'none',stroke:'#fff','stroke-width':1.5,opacity:.3},svg);
    el('path',{d:'M58 152 Q200 178 342 152',fill:'none',stroke:C.leather,'stroke-width':7,'stroke-linecap':'round'},svg);
  }

  /* 5. 38 claims checked, counted on a wooden abacus in rattle-bead colours */
  function abacus(host){
    const svg=el('svg',{viewBox:'0 0 400 270',role:'img','aria-label':'A wooden abacus with 38 beads counted across: three rows of 10 and a row of 8, one bead for each quantitative claim checked against the engineering results.'},host);
    const defs=el('defs',{},svg), cols=[C.felt,C.butter,C.sage,C.blush].map(b=>shine(defs,b));
    ground(svg,200,238,165);
    const L=40,Rr=360,T=34,B=212;
    [L,Rr].forEach(x=>{el('line',{x1:x,y1:T,x2:x,y2:B+18,stroke:C.woodDk,'stroke-width':16,'stroke-linecap':'round'},svg);el('line',{x1:x,y1:T,x2:x,y2:B+18,stroke:C.wood,'stroke-width':10,'stroke-linecap':'round'},svg)});
    const gap=(B-T)/5;
    [10,10,10,8].forEach((cnt,k)=>{const y=T+gap*(k+1);
      el('line',{x1:L,y1:y,x2:Rr,y2:y,stroke:C.frameDk,'stroke-width':2.5},svg);
      [0,1].forEach(q=>el('ellipse',{cx:Rr-22-q*21,cy:y,rx:10,ry:13,fill:'#E9E1D5'},svg));
      for(let q=0;q<cnt;q++){const b=el('ellipse',{cx:L+24+q*21,cy:y,rx:10,ry:13,fill:cols[k],class:'bead',style:`--i:${k*10+q}`},svg);
        el('title',{},b).textContent=`Claim ${k*10+q+1} of 38: checked`}
    });
    [T,B].forEach(y=>{el('rect',{x:L-14,y:y-9,width:Rr-L+28,height:18,rx:9,fill:C.woodDk},svg);el('rect',{x:L-12,y:y-8,width:Rr-L+24,height:13,rx:6.5,fill:C.wood},svg)});
  }

  const makers={bending,waffle,blocks,balls,checks:abacus};
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');if(e.target._go&&!reduce)e.target._go()}),{threshold:.3});
  document.querySelectorAll('[data-viz]').forEach(h=>{const go=makers[h.dataset.viz]&&makers[h.dataset.viz](h);const f=h.closest('.vz');if(f){f._go=go;if(reduce)f.classList.add('in');io.observe(f)}});
})();
