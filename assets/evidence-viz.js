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

  /* 62%: a pie as a thick wooden disc. Walnut is the bending V3c no longer has; maple is the 38% that remains. */
  function pie(host){
    const svg=el('svg',{viewBox:'0 0 240 200',role:'img','aria-label':'Pie chart: 62 percent of V2c upright bending removed in V3c, 38 percent remains.'},host);
    const cx=120,cy=82,R=104,k=.58,H=26, A0=-Math.PI/2;
    ground(svg,cx,cy+R*k+H+8,R*.9);
    const g=jig(svg,'pie');
    const P=t=>[cx+R*Math.cos(t), cy+R*k*Math.sin(t)];
    const arc=(t0,t1,dy=0)=>{let d='';const n=Math.max(2,Math.ceil(Math.abs(t1-t0)/.05));for(let q=0;q<=n;q++){const t=t0+(t1-t0)*q/n,[x,y]=P(t);d+=(q?'L':'M')+x.toFixed(1)+' '+(y+dy).toFixed(1)}return d};
    const side=(t0,t1)=>{t0=Math.max(0,t0);t1=Math.min(Math.PI,t1);if(t1<=t0)return '';
      const top=arc(t0,t1), [x1,y1]=P(t1), [x0,y0]=P(t0);
      let back='';const n=Math.ceil((t1-t0)/.05);for(let q=n;q>=0;q--){const t=t0+(t1-t0)*q/n,[x,y]=P(t);back+='L'+x.toFixed(1)+' '+(y+H).toFixed(1)}
      return top+back+'Z'};
    const sideW=el('path',{fill:'#8A6440'},g), sideM=el('path',{fill:'#D9C3A0'},g);
    const topM=el('ellipse',{cx,cy,rx:R,ry:R*k,fill:'#F3E6D0'},g);
    const topW=el('path',{fill:'#A57C52'},g);
    el('ellipse',{cx,cy,rx:R,ry:R*k,fill:'none',stroke:'#fff','stroke-width':1.5,opacity:.35},g);
    for(let r=.25;r<1;r+=.25)el('ellipse',{cx,cy,rx:R*r,ry:R*k*r,fill:'none',stroke:'#7A5A3C','stroke-width':.8,opacity:.12},g);
    const set=f=>{const t1=A0+2*Math.PI*.62*f;
      topW.setAttribute('d',f>0?`M${cx} ${cy} `+arc(A0,t1).replace('M','L')+'Z':'');
      sideW.setAttribute('d',side(0,Math.min(Math.PI,t1)) );
      sideM.setAttribute('d',side(Math.max(0,t1),Math.PI));
      if(t1<0){sideM.setAttribute('d',side(0,Math.PI));sideW.setAttribute('d','')}};
    set(reduce?1:0);
    return ()=>{const t0=performance.now();const step=t=>{const q=Math.min(1,(t-t0)/1300);set(1-Math.pow(1-q,3));if(q<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
  }

  /* 3 architectures: vintage wooden alphabet blocks, letters and edges in rust, blue and sage */
  function blocks(host){
    const svg=el('svg',{viewBox:'4 96 352 132',role:'img','aria-label':'Three wooden alphabet blocks lettered F, T and D for fixed, telescoping and detachable chassis architectures. Fixed became V3c.'},host);
    const defs=el('defs',{},svg);
    const woodFace=()=>{const g=el('linearGradient',{id:id('w'),x1:0,y1:0,x2:1,y2:1},defs);
      el('stop',{offset:0,'stop-color':'#F1E2C8'},g);el('stop',{offset:.55,'stop-color':'#E6D0AC'},g);el('stop',{offset:1,'stop-color':'#DCC29A'},g);return `url(#${g.id})`};
    ground(svg,176,216,160);
    [['F','Fixed','#4F6A7A',-3],['T','Telescoping','#B0563F',2],['D','Detachable','#7E9270',-1.5]].forEach(([L,name,ink,tilt],i)=>{
      const s=74,d=18,x=14+i*112,y=214-s-d;
      const tiltG=el('g',{transform:`rotate(${tilt} ${x+s/2} ${y+d+s})`},svg);
      const g=jig(el('g',{class:'drop',style:`--i:${i}`},tiltG));
      // top and side faces, then the front face
      el('path',{d:`M${x} ${y+d} L${x+d} ${y} H${x+s+d} L${x+s} ${y+d} Z`,fill:'#F3E7D2'},g);
      el('path',{d:`M${x+5} ${y+d-2} L${x+d+3} ${y+3} H${x+s+d-6} L${x+s-3} ${y+d-2} Z`,fill:'none',stroke:ink,'stroke-width':1.6,opacity:.55},g);
      el('path',{d:`M${x+s} ${y+d} L${x+s+d} ${y} V${y+s} L${x+s} ${y+s+d} Z`,fill:'#D3B78C'},g);
      el('path',{d:`M${x+s+3} ${y+d+2} L${x+s+d-3} ${y+5} V${y+s-4} L${x+s+3} ${y+s+d-6} Z`,fill:'none',stroke:ink,'stroke-width':1.6,opacity:.5},g);
      el('rect',{x,y:y+d,width:s,height:s,rx:3,fill:woodFace()},g);
      el('rect',{x:x+5,y:y+d+5,width:s-10,height:s-10,rx:2,fill:'none',stroke:ink,'stroke-width':3,opacity:.85},g);
      el('rect',{x:x+9,y:y+d+9,width:s-18,height:s-18,rx:1.5,fill:'none',stroke:ink,'stroke-width':1,opacity:.45},g);
      const t=txt(g,x+s/2,y+d+s/2+15,L,'blk-letter');t.setAttribute('fill',ink);
    });
  }

  /* 107 passing tests: a walking cane, tilted as if it is just being picked up */
  function cane(host){
    const svg=el('svg',{viewBox:'0 20 180 280',role:'img','aria-label':'A wooden walking cane with a leather band, tilted.'},host);
    ground(svg,92,284,50);
    const tiltG=el('g',{transform:'rotate(-15 90 280)'},svg);
    const g=jig(el('g',{class:'drop',style:'--i:0'},tiltG),'cane');
    const defs=el('defs',{},svg), lg=el('linearGradient',{id:id('cn'),x1:81,y1:0,x2:99,y2:0,gradientUnits:'userSpaceOnUse'},defs);
    [[0,'#B8925F'],[.3,'#F1DDB8'],[.55,'#E2C79F'],[1,'#A9844F']].forEach(([o,c])=>el('stop',{offset:o,'stop-color':c},lg));
    const crook='M90 278 V62 a28 28 0 0 0 -56 0 v16';
    el('path',{d:crook,fill:'none',stroke:'#9E7A4A','stroke-width':19,'stroke-linecap':'round'},g);
    el('path',{d:crook,fill:'none',stroke:C.wood,'stroke-width':15,'stroke-linecap':'round'},g);
    el('path',{d:'M90 278 V62',fill:'none',stroke:`url(#${lg.id})`,'stroke-width':15,'stroke-linecap':'round'},g);
    el('path',{d:'M38 76 v-14 a24 24 0 0 1 24 -24',fill:'none',stroke:'#fff','stroke-width':3,'stroke-linecap':'round',opacity:.45},g);
    el('rect',{x:80,y:118,width:20,height:12,rx:5,fill:C.leather},g);
    el('rect',{x:80,y:136,width:20,height:5,rx:2.5,fill:C.leather,opacity:.8},g);
    el('rect',{x:79,y:266,width:22,height:18,rx:6,fill:C.ink,opacity:.72},g);
  }

  /* 38 claims checked: an upright wooden abacus with metal rods and warm beads, one bead per claim */
  function abacus(host){
    const svg=el('svg',{viewBox:'0 0 360 290',role:'img','aria-label':'A wooden abacus with 38 beads counted across: three rods of 10 and one of 8.'},host);
    const defs=el('defs',{},svg);
    const bead=['#C9826B','#D9A441','#B0563F','#C08A56'].map(b=>shine(defs,b));
    const wood=(x,y,w,h,r,vertical)=>{
      el('rect',{x:x+3,y:y+4,width:w,height:h,rx:r,fill:'#B89566'},svg);   // shaded depth
      el('rect',{x,y,width:w,height:h,rx:r,fill:'#DCC197'},svg);
      if(vertical)el('rect',{x:x+3,y:y+3,width:w*.35,height:h-6,rx:r,fill:'#F0DEBE'},svg);
      else el('rect',{x:x+3,y:y+2,width:w-6,height:h*.4,rx:r,fill:'#F0DEBE'},svg)};
    ground(svg,180,272,150);
    wood(30,252,300,22,5);            // base
    wood(52,40,22,216,4,true); wood(286,40,22,216,4,true);   // uprights
    wood(60,46,240,12,6);             // top rail
    const T=88, gap=40;
    [10,10,10,8].forEach((cnt,k)=>{const y=T+k*gap;
      el('line',{x1:74,y1:y,x2:286,y2:y,stroke:'#B9B4AC','stroke-width':3},svg);
      el('line',{x1:74,y1:y-1,x2:286,y2:y-1,stroke:'#fff','stroke-width':1,opacity:.6},svg);
      const row=jig(svg,'row');
      for(let q=0;q<cnt;q++){const n=k*10+q;
        const b=el('circle',{cx:86+q*16.5,cy:y,r:9,fill:bead[k],class:'bead',style:`--i:${n}`},row);
        el('title',{},b).textContent=`Claim ${n+1} of 38: checked`}
    });
  }

  const makers={pie,blocks,cane,abacus};
  // each illustration tilts a little toward the mouse
  if(!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches){
    let raf=0,mx=0,my=0;
    addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(!raf)raf=requestAnimationFrame(()=>{raf=0;
      document.querySelectorAll('.stat-art svg').forEach(s=>{const b=s.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
        const dx=Math.max(-1,Math.min(1,(mx-(b.left+b.width/2))/(innerWidth/2))), dy=Math.max(-1,Math.min(1,(my-(b.top+b.height/2))/(innerHeight/2)));
        s.style.transform=`rotateY(${(dx*14).toFixed(1)}deg) rotateX(${(-dy*10).toFixed(1)}deg) translate(${(dx*6).toFixed(1)}px,${(dy*4).toFixed(1)}px)`})})},{passive:true});
  }
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');if(e.target._go&&!reduce)e.target._go()}),{threshold:.3});
  document.querySelectorAll('.vz,.stat').forEach(f=>{const h=f.querySelector('[data-viz]');const go=h&&makers[h.dataset.viz]&&makers[h.dataset.viz](h);f._go=go;if(reduce)f.classList.add('in');io.observe(f)});
})();
