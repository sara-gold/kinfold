/* Footprints that walk down the home page: a grown-up in shoes beside a barefoot little one.
   They follow one curving path from the hero down through the page; each print fades out behind them.
   Drawn on a fixed canvas underneath the 3D model and the page content. Off for reduced motion. */
(()=>{
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.className = 'footsteps'; cv.setAttribute('aria-hidden','true');
  const gl = document.getElementById('gl');
  (gl && gl.parentNode ? gl.parentNode.insertBefore(cv, gl) : document.body.prepend(cv));   // before the 3D canvas, so the feet walk underneath the model
  const g = cv.getContext('2d');
  const INK = '79,106,122', PEAK = 0.38, SPEED = 135, TRAIL = 900;   // px of path per second; how long a trail stays
  let W=0, H=0, dpr=1, pts=[], len=[], total=0, steps=[], head=-1, last=0;

  // smooth curve through control points (Catmull-Rom), sampled densely, with arc length
  function build(){
    dpr = Math.min(devicePixelRatio||1, 2); W = innerWidth; H = innerHeight;
    cv.width = W*dpr; cv.height = H*dpr; cv.style.width = W+'px'; cv.style.height = H+'px';
    const top = document.getElementById('top'), hh = top ? top.offsetHeight : H;
    const doc = document.documentElement.scrollHeight, narrow = W < 760;
    const c = narrow
      ? [[-0.05,.30],[.12,.45],[.30,.58],[.50,.70],[.70,.86],[.86,1.0]].map(([x,y])=>[x*W,y*hh])
      : [[-0.03,.38],[.06,.50],[.18,.58],[.32,.62],[.40,.70],[.45,.84],[.465,1.0]].map(([x,y])=>[x*W,y*hh]);
    const mid = narrow ? .86 : .465, amp = narrow ? .05 : .045;
    for (let y=hh+420, k=1; y<doc-260; y+=420, k++) c.push([(mid + amp*Math.sin(k*1.7)*(narrow?-1:1))*W, y]);
    pts=[]; len=[0]; total=0;
    const P = (i)=>c[Math.max(0,Math.min(c.length-1,i))];
    for (let i=0;i<c.length-1;i++){
      const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);
      for (let t=0;t<1;t+=1/40){
        const t2=t*t,t3=t2*t, f=(a,b,c2,d)=>.5*((2*b)+(-a+c2)*t+(2*a-5*b+4*c2-d)*t2+(-a+3*b-3*c2+d)*t3);
        const q=[f(p0[0],p1[0],p2[0],p3[0]), f(p0[1],p1[1],p2[1],p3[1])];
        if (pts.length){const r=pts[pts.length-1]; total+=Math.hypot(q[0]-r[0],q[1]-r[1]); len.push(total)}
        pts.push(q);
      }
    }
    // two walkers side by side: the grown-up on the outside, the little one holding on
    steps=[];
    const lay=(stride,offset,spread,kind)=>{let n=0;for(let s=stride*.5;s<total;s+=stride,n++){
      const [x,y,a]=at(s), side=n%2?1:-1, o=offset+side*spread;
      steps.push({s,x:x+Math.cos(a+Math.PI/2)*o,y:y+Math.sin(a+Math.PI/2)*o,a,kind,left:side<0});
    }};
    lay(88,-46,14,'shoe'); lay(48,36,9,'baby');
    steps.sort((p,q)=>p.s-q.s);
  }
  function at(s){
    let lo=0,hi=len.length-1;while(lo<hi){const m=(lo+hi)>>1;len[m]<s?lo=m+1:hi=m}
    const i=Math.max(1,lo),a=pts[i-1],b=pts[i],k=(s-len[i-1])/((len[i]-len[i-1])||1);
    return [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, Math.atan2(b[1]-a[1],b[0]-a[0])];
  }
  // the first point on the path that is on screen
  function startHere(){
    const y0=scrollY-30;let s=0;for(let i=0;i<pts.length;i++){if(pts[i][1]>=y0){s=len[i];break}}
    return s;
  }
  function shoe(left){
    g.scale(1.8,1.8);
    g.beginPath(); g.ellipse(0,-6,5.6,9.5,left?-.06:.06,0,Math.PI*2); g.fill();
    g.beginPath(); g.ellipse(left?.4:-.4,10.5,4.3,5,0,0,Math.PI*2); g.fill();
  }
  // a little bare foot: heel, narrow arch on the big-toe side, wide ball, five toes curving down from the big toe
  function baby(left){
    const m=left?1:-1; g.scale(2.3*m,2.3);
    g.beginPath();
    g.moveTo(0.2,7.2);
    g.bezierCurveTo(2.6,7.2,3.1,4.6,2.9,2.2);      // outer heel to outer edge
    g.bezierCurveTo(2.8,0,3.6,-2,3.4,-3.6);        // outer edge to the ball
    g.bezierCurveTo(3.2,-5.2,-2.3,-5.6,-2.9,-3.9); // across the ball
    g.bezierCurveTo(-3.2,-2.6,-1.5,-1.2,-1.4,0.9); // in toward the arch
    g.bezierCurveTo(-1.3,3.2,-2.4,7.2,0.2,7.2);    // arch back to the heel
    g.fill();
    [[-2.1,-6.9,1.35,1.6],[-0.1,-7.3,0.85,1.0],[1.3,-6.9,0.75,0.9],[2.45,-6.1,0.65,0.8],[3.3,-5.0,0.55,0.7]]
      .forEach(([x,y,rx,ry])=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()});
  }
  function frame(t){
    const dt=Math.min(.25,(t-(last||t))/1000); last=t;
    if (head<0) head=startHere();
    head+=SPEED*dt;
    const [,hy]=at(Math.min(head,total));
    // walked off the bottom of the screen (or the page): start again at the top of what you can see
    if (hy>scrollY+H+40 || head>total+TRAIL || hy<scrollY-H) head=startHere();
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
    for (const p of steps){
      if (p.s>head) break;
      const age=head-p.s; if (age>TRAIL) continue;
      const y=p.y-scrollY; if (y<-30||y>H+30) continue;
      const appear=Math.min(1,age/20), alpha=PEAK*appear*(1-age/TRAIL)**1.4;
      g.fillStyle=`rgba(${INK},${alpha.toFixed(3)})`;
      g.setTransform(dpr,0,0,dpr,p.x*dpr,y*dpr); g.rotate(p.a+Math.PI/2);
      p.kind==='shoe'?shoe(p.left):baby(p.left);
    }
    requestAnimationFrame(frame);
  }
  let rt; addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{build();head=startHere()},150)});
  addEventListener('load',()=>{build();head=-1});
  build(); setTimeout(()=>requestAnimationFrame(frame),900);
})();
