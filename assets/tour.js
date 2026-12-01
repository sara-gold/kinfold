// Home-page 3D tour: the Kinfold model, fixed full-screen. Scrolling flies the camera
// to each feature stop and unfolds the frame into walk-inside mode.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('gl');
try { await Promise.race([document.fonts.load('800 96px Nunito'), new Promise(r=>setTimeout(r,1500))]); } catch(e) {}
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true}); }
catch(e){ canvas.style.display='none'; document.getElementById('fallback').style.display='grid'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(34,1,0.05,50); camera.up.set(0,0,1);
const key = new THREE.DirectionalLight(0xfff1e4,1.05);
key.position.set(1.6,-1.3,3.6); key.castShadow = true; key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-1.7,right:1.7,top:1.7,bottom:-1.7,near:.5,far:8});
key.shadow.bias = -0.0002; key.shadow.normalBias = 0.025;
const fill = new THREE.DirectionalLight(0xfff8f0,0.35); fill.position.set(-2.5,1.5,1.6);
scene.add(key, fill, new THREE.HemisphereLight(0xfff7ee,0xd5c1a6,1.05));
const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(10,10), new THREE.ShadowMaterial({opacity:.11, color:0x4a3626}));
shadowCatcher.position.z = 0.006; shadowCatcher.receiveShadow = true; scene.add(shadowCatcher);

// ---------- procedural textures ----------
let seed = 7; const rnd = ()=>{ seed = (seed*16807)%2147483647; return seed/2147483647; };
function canvasTex(size, draw, {repeat=[1,1], srgb=true, h=size}={}){
  const c = document.createElement('canvas'); c.width = size; c.height = h; draw(c.getContext('2d'),size,h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  if(srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const linenDraw = (g,s)=>{ g.fillStyle='#f4f4f4'; g.fillRect(0,0,s,s);
  for(let i=0;i<s;i+=2){ const v=222+rnd()*33|0; g.fillStyle=`rgba(${v},${v},${v},.55)`; g.fillRect(0,i,s,1.2); }
  for(let i=0;i<s;i+=2){ const v=215+rnd()*40|0; g.fillStyle=`rgba(${v},${v},${v},.45)`; g.fillRect(i,0,1.2,s); }
  for(let k=0;k<900;k++){ const v=200+rnd()*55|0; g.fillStyle=`rgba(${v},${v},${v},.5)`; g.fillRect(rnd()*s,rnd()*s,2+rnd()*8,1); } };
const linen = canvasTex(256, linenDraw, {repeat:[5,3]}), linenBump = canvasTex(256, linenDraw, {repeat:[5,3], srgb:false});
const quiltDraw = (g,s)=>{ const grad = g.createRadialGradient(s/2,s/2,4,s/2,s/2,s*.55); grad.addColorStop(0,'#ffffff'); grad.addColorStop(1,'#d9d9d9');
  g.fillStyle = grad; g.fillRect(0,0,s,s); g.strokeStyle='#a9a9a9'; g.lineWidth=5; g.shadowColor='#9a9a9a'; g.shadowBlur=10;
  g.beginPath(); g.moveTo(0,0); g.lineTo(s,s); g.moveTo(s,0); g.lineTo(0,s); g.stroke(); g.shadowBlur=0; };
const quilt = canvasTex(256, quiltDraw, {repeat:[4,2]}), quiltBump = canvasTex(256, quiltDraw, {repeat:[4,2], srgb:false});
const boucleDraw = (g,s)=>{ g.fillStyle='#f2f2f2'; g.fillRect(0,0,s,s);
  for(let k=0;k<2600;k++){ const v=205+rnd()*50|0; g.strokeStyle=`rgb(${v},${v},${v})`; g.lineWidth=1.4+rnd()*1.4; g.beginPath(); g.arc(rnd()*s,rnd()*s,1.5+rnd()*3.2,0,Math.PI*2); g.stroke(); } };
const boucle = canvasTex(256, boucleDraw, {repeat:[6,2]}), boucleBump = canvasTex(256, boucleDraw, {repeat:[6,2], srgb:false});
const knitDraw = (g,s)=>{ g.fillStyle='#ebebeb'; g.fillRect(0,0,s,s); const cw = s/4;
  for(let c=0;c<4;c++){ const x0=c*cw;
    for(const ph of [0,Math.PI]) for(let y=-4;y<s+4;y+=3){ const x=x0+cw/2+Math.sin(y/s*Math.PI*4+ph)*cw*.22;
      g.fillStyle = Math.cos(y/s*Math.PI*4+ph)>0 ? '#ffffff' : '#f1f1f1'; g.beginPath(); g.ellipse(x,y,8,4.5,0,0,Math.PI*2); g.fill(); } } };
const knit = canvasTex(256, knitDraw, {repeat:[3,2]}), knitBump = canvasTex(256, knitDraw, {repeat:[3,2], srgb:false});
const wood = canvasTex(256,(g,s)=>{ g.fillStyle='#e6cfaa'; g.fillRect(0,0,s,s);
  for(let k=0;k<70;k++){ const y=rnd()*s; g.strokeStyle=`rgba(176,132,84,${.08+rnd()*.18})`; g.lineWidth=.6+rnd()*1.8;
    g.beginPath(); for(let x=0;x<=s;x+=8){ const yy=y+Math.sin(x/s*Math.PI*2*(1+k%3)+k)*3; x?g.lineTo(x,yy):g.moveTo(x,yy); } g.stroke(); } });
const rattan = canvasTex(256,(g,s)=>{ g.fillStyle='#8f6e48'; g.fillRect(0,0,s,s); const n=8, c=s/n;
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const hz=(i+j)%2===0, x=i*c, y=j*c;
    const gr = hz ? g.createLinearGradient(x,y,x,y+c) : g.createLinearGradient(x,y,x+c,y);
    gr.addColorStop(0,'#c9a676'); gr.addColorStop(.5,'#ecd3a8'); gr.addColorStop(1,'#c09a68'); g.fillStyle=gr; g.beginPath(); g.roundRect(x+2,y+2,c-4,c-4,8); g.fill(); } },{repeat:[4,3]});
const blob = canvasTex(256,(g,s)=>{ const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2); gr.addColorStop(0,'#aaa'); gr.addColorStop(.5,'#555'); gr.addColorStop(1,'#000'); g.fillStyle=gr; g.fillRect(0,0,s,s); },{srgb:false});
const meshAlpha = canvasTex(128,(g,s)=>{ g.fillStyle='#fff'; g.fillRect(0,0,s,s); g.fillStyle='#262626';
  for(let y=0;y<s;y+=8) for(let x=(y/8%2)*4;x<s;x+=8){ g.beginPath(); g.arc(x,y,2.7,0,Math.PI*2); g.fill(); } },{repeat:[6,4], srgb:false});
const logo = canvasTex(512,(g,w,h)=>{ g.fillStyle='#000'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.font='800 96px Nunito, "Arial Rounded MT Bold", sans-serif';
  g.textAlign='center'; g.textBaseline='middle'; g.fillText('kinfold',w/2,h/2+4); }, {h:128, srgb:false}); logo.wrapS = logo.wrapT = THREE.ClampToEdgeWrapping;
const leatherBump = canvasTex(128,(g,s)=>{ g.fillStyle='#e8e8e8'; g.fillRect(0,0,s,s); for(let k=0;k<4000;k++){ const v=200+rnd()*55|0; g.fillStyle=`rgb(${v},${v},${v})`; g.fillRect(rnd()*s,rnd()*s,1.5,1.5); } }, {repeat:[4,2], srgb:false});

// ---------- materials (Oat & Sky colorway) ----------
const M = o => new THREE.MeshPhysicalMaterial({envMapIntensity:.65, ...o});
const W = '#ffffff';
const P = {
  frame:   () => M({color:'#d8c7b0',metalness:.18,roughness:.56,clearcoat:.2,clearcoatRoughness:.65}),
  shell:   () => M({color:'#f1ebe2',roughness:.8,sheen:.5,sheenRoughness:.8,sheenColor:new THREE.Color(W)}),
  pebble:  () => M({color:'#c7dbe7',roughness:.75,sheen:.4,sheenColor:new THREE.Color(W)}),
  tire:    () => M({color:'#8f8279',roughness:.92}),
  leather: () => M({color:'#c49a72',roughness:.55,sheen:.35,sheenColor:new THREE.Color('#ffe9d2'),clearcoat:.12,clearcoatRoughness:.6,bumpMap:leatherBump,bumpScale:.6}),
  wood:    () => M({color:W,map:wood,roughness:.6,clearcoat:.25,clearcoatRoughness:.55}),
  body:    () => M({color:'#e9dfd1',map:linen,bumpMap:linenBump,bumpScale:1.2,roughness:1,sheen:1,sheenRoughness:.6,sheenColor:new THREE.Color('#fff6ea')}),
  accent:  () => M({color:'#c7dbe7',map:linen,bumpMap:linenBump,bumpScale:1,roughness:1,sheen:1,sheenRoughness:.55,sheenColor:new THREE.Color('#fff4ef')}),
  lining:  () => M({color:'#c7dbe7',map:linen,roughness:1,sheen:.8,sheenColor:new THREE.Color('#fff4ef'),side:THREE.BackSide}),
  liner:   () => M({color:'#f4ede3',map:boucle,bumpMap:boucleBump,bumpScale:2,roughness:1,sheen:1,sheenRoughness:.8,sheenColor:new THREE.Color(W),side:THREE.BackSide}),
  mattress:() => M({color:'#f4ede3',map:quilt,bumpMap:quiltBump,bumpScale:3,roughness:1,sheen:.8,sheenColor:new THREE.Color(W)}),
  pillow:  () => M({color:'#f4ede3',map:boucle,bumpMap:boucleBump,bumpScale:2,roughness:1,sheen:1,sheenColor:new THREE.Color(W)}),
  knit:    () => M({color:'#efd9d2',map:knit,bumpMap:knitBump,bumpScale:4,roughness:1,sheen:1,sheenRoughness:.6,sheenColor:new THREE.Color(W),side:THREE.DoubleSide}),
  rattan:  () => M({color:W,map:rattan,bumpMap:rattan,bumpScale:2,roughness:.8}),
  trim:    () => M({color:'#c7dbe7',roughness:.72,sheen:.6,sheenRoughness:.7,sheenColor:new THREE.Color(W)}),
  glow:    () => M({color:'#fff6ea',emissive:'#ffe4c4',emissiveIntensity:1.1,roughness:.4}),
  mesh:    () => M({color:'#cfc2b4',alphaMap:meshAlpha,transparent:true,roughness:1,side:THREE.DoubleSide,depthWrite:false}),
  emboss:  () => M({color:'#ddd1c1',alphaMap:logo,bumpMap:logo,bumpScale:3,transparent:true,roughness:1,sheen:.8,sheenColor:new THREE.Color('#fff6ea'),polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}),
  felt:    c  => M({color:c,roughness:1,sheen:1,sheenRoughness:.5,sheenColor:new THREE.Color(W)}),
};

// internals: circuit boards, chips, metal, copper, wiring; and the frame turns see-through in the technical views
Object.assign(P, {
  pcb:    () => M({color:'#3f5866',roughness:.45,metalness:.1,clearcoat:.5}),
  chip:   () => M({color:'#3e342d',roughness:.35}),
  metal:  () => M({color:'#d9d6d0',metalness:.7,roughness:.32}),
  copper: () => M({color:'#c8925a',metalness:.65,roughness:.35}),
});

const XR = [], xr = m => (XR.push(m), m);
{ const f = P.frame; P.frame = () => xr(f()); }

// ---------- geometry helpers ----------
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
function mesh(geo, mat){ const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function tubeFrom(points, r, mat, n, closed=false){ return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,closed,'centripetal'), n||points.length*2, r, 20, closed), mat); }
function path(pts, r, mat, n=60){ return tubeFrom(pts.map(p=>V(...p)), r, mat, n); }
function orient(m,A,B){ const d=B.clone().sub(A); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0,1,0), d.normalize()); return m; }
function rod(a,b,r,mat){ const A=V(...a),B=V(...b); return orient(mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),24), mat),A,B); }
function capsule(a,b,r,mat){ const A=V(...a),B=V(...b); return orient(mesh(new THREE.CapsuleGeometry(r,Math.max(A.distanceTo(B),.001),8,24), mat),A,B); }
function rbox(sx,sy,sz,r,pos,mat){ const m = mesh(new RoundedBoxGeometry(sx,sy,sz,5,r), mat); m.position.set(...pos); return m; }
function disc(r,th,pos,mat){ const m = mesh(new THREE.CylinderGeometry(r,r,th,48), mat); m.position.set(...pos); return m; }
function ball(r,pos,mat){ const m = mesh(new THREE.SphereGeometry(r,32,20), mat); m.position.set(...pos); return m; }
function pebble(sx,sy,sz,pos,mat){ const m = ball(1,pos,mat); m.scale.set(sx,sy,sz); return m; }
function sleeve(pts, t0, t1, rMax, mat, n=0.28){
  const base = new THREE.CatmullRomCurve3(pts,false,'centripetal'), sub=[];
  for(let k=0;k<=24;k++) sub.push(base.getPointAt(t0+(t1-t0)*k/24));
  const c = new THREE.CatmullRomCurve3(sub,false,'centripetal'), TS=64, RS=28, geo = new THREE.TubeGeometry(c,TS,1,RS,false);
  const pa = geo.attributes.position, Cc=new THREE.Vector3(), Q=new THREE.Vector3();
  for(let i=0;i<=TS;i++){ c.getPointAt(i/TS,Cc); const r = rMax*Math.max(0.03,Math.pow(Math.sin(Math.PI*i/TS),n));
    for(let j=0;j<=RS;j++){ const k=i*(RS+1)+j; Q.fromBufferAttribute(pa,k).sub(Cc).multiplyScalar(r).add(Cc); pa.setXYZ(k,Q.x,Q.y,Q.z); } }
  geo.computeVertexNormals(); return mesh(geo,mat);
}
const sq = (v,n)=>Math.sign(v)*Math.pow(Math.abs(v),n);
// flat webbing: a w×t rectangle swept along a curve, lying on a surface whose normal is N
function strap(pts, w, t, mat, N=[0,0,1], n=48, across=false){   // across: N is the fixed width direction instead of the surface normal
  const c = new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal'), Nv = V(...N), pos=[], uv=[], idx=[];
  const ring = [];
  for(let i=0;i<=n;i++){ const p = c.getPointAt(i/n), T = c.getTangentAt(i/n), B = across ? Nv.clone() : T.clone().cross(Nv).normalize(), Nn = B.clone().cross(T).normalize();
    const a = B.clone().multiplyScalar(w/2), b = Nn.clone().multiplyScalar(t/2);
    ring.push([p.clone().add(a).add(b), p.clone().sub(a).add(b), p.clone().sub(a).sub(b), p.clone().add(a).sub(b)]); }
  for(let k=0;k<4;k++){ const base = pos.length/3;
    for(let i=0;i<=n;i++){ const A = ring[i][k], B2 = ring[i][(k+1)%4]; pos.push(A.x,A.y,A.z, B2.x,B2.y,B2.z); uv.push(i/n*4,0, i/n*4,1); }
    for(let i=0;i<n;i++){ const q = base+i*2; idx.push(q,q+2,q+1, q+1,q+2,q+3); } }
  const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals(); return mesh(g, mat);
}
function wheel(R, w){
  const g = new THREE.Group(), t = w*0.5;
  const tire = mesh(new THREE.TorusGeometry(R-t, t, 28, 80), P.tire()); tire.rotation.x = Math.PI/2; tire.scale.z = 1.06; g.add(tire);
  g.add(disc(R-t*1.5, t*1.3, [0,0,0], P.shell()));
  const cap = ball(R-t*1.55,[0,0,0],P.shell()); cap.scale.y = (t*0.98)/(R-t*1.55); g.add(cap);
  const dot = ball(R*0.12,[0,0,0],P.wood()); dot.scale.y = (t*1.02)/(R*0.12); g.add(dot);
  return g;
}
function swivelWheel(R, at){
  const g = new THREE.Group(), [x,y,z] = at;
  g.add(pebble(0.03,0.04,0.026,[x,y,z],P.shell()));
  for(const s of [-1,1]) g.add(capsule([x,y+s*0.031,z-0.01],[x-0.012,y+s*0.031,R],0.0075,P.frame()));
  const w = wheel(R,0.042); w.position.set(x-0.012,y,R); g.add(w); return g;
}

// ---------- exploded views: each chapter's parts slide apart along their own offsets ----------
// X(ch, obj, offset): obj moves by offset (in its parent's frame) as chapter ch explodes.
// IN(ch, obj): an inner part (sensor, board, battery, wiring) that only shows while chapter ch (or one of a list) is exploded.
const XP = [], INNER = [];
const X = (c,o,d)=>{ XP.push({c,o,d:V(...d),base:o.position.clone()}); return o; };
const IN = (c,o)=>{ INNER.push({cs:[].concat(c),o}); o.visible = false; return o; };
const ringX = (r,t,pos,mat)=>{ const m = mesh(new THREE.TorusGeometry(r,t,10,40).rotateY(Math.PI/2), mat); m.position.set(...pos); return m; };   // ring around an x-axis tube
const ringY = (r,t,pos,mat)=>{ const m = mesh(new THREE.TorusGeometry(r,t,10,40).rotateX(Math.PI/2), mat); m.position.set(...pos); return m; };   // ring around a y-axis axle

// ---------- Kinfold frame (P00036 dimensions) ----------
const HUB = 0.40, WB = 0.4665, TRK = 0.332, GRIP_Z = 0.841, YS = 0.27, TR = 0.017;
const rear = new THREE.Group(), front = new THREE.Group(), cot = new THREE.Group();
scene.add(rear, front, cot);
for(const s of [-1,1]){
  const line = new THREE.CatmullRomCurve3([V(WB,s*0.305,0.215), V(0.32,s*0.285,0.278), V(0,s*YS,HUB), V(-0.2,s*YS,0.505),
    V(-0.335,s*YS,0.645), V(-0.405,s*YS,0.775), V(-0.432,s*YS,0.828), V(-0.47,s*YS,GRIP_Z), V(-0.535,s*YS,GRIP_Z)], false, 'centripetal');
  const pts = line.getSpacedPoints(240);
  let hi = 0; pts.forEach((p,i)=>{ if(Math.abs(p.x) < Math.abs(pts[hi].x)) hi = i; });
  front.add(tubeFrom(pts.slice(0,hi+1), TR, P.frame(), 120));
  front.add(sleeve(pts.slice(0,hi+1),0.16,0.8,0.029,xr(P.shell())));
  rear.add(tubeFrom(pts.slice(hi).filter(p=>p.x > -0.455), TR, P.frame(), 160));
  const gripCover = X(0, new THREE.Group(), [-0.15,0,0]); rear.add(gripCover);
  gripCover.add(capsule([-0.468,s*YS,GRIP_Z],[-0.53,s*YS,GRIP_Z],0.025,P.leather()));
  for(const x of [-0.466,-0.532]){ const st = mesh(new THREE.TorusGeometry(0.0247,0.0015,8,40), P.shell()); st.rotation.y = Math.PI/2; st.position.set(x,s*YS,GRIP_Z); gripCover.add(st); }
  rear.add(X(0, pebble(0.016,0.027,0.027,[-0.556,s*YS,GRIP_Z],P.wood()), [-0.24,0,0]));
  rear.add(X(0, path([[-0.452,s*YS,GRIP_Z-0.022],[-0.49,s*YS,GRIP_Z-0.046],[-0.532,s*YS,GRIP_Z-0.042]],0.0075,P.shell(),24), [0,0,-0.08]));
  { const fsr = IN(0, X(0, new THREE.Group(), [0,0,-0.125])); rear.add(fsr);   // thin-film strip FSR along the finger side of the brake lever: reads how firmly the lever is squeezed
    const at = (x,dz)=>[x,s*YS,GRIP_Z+dz];
    fsr.add(strap([at(-0.53,-0.0505),at(-0.49,-0.0545),at(-0.462,-0.04),at(-0.452,-0.03)],0.0085,0.0008,P.chip(),[0,1,0],40,true));   // dark film
    fsr.add(strap([at(-0.527,-0.0506),at(-0.49,-0.0546),at(-0.466,-0.043)],0.0048,0.0014,P.metal(),[0,1,0],32,true));               // printed sensing area
    fsr.add(strap([at(-0.452,-0.03),at(-0.449,-0.022),at(-0.447,-0.015)],0.0042,0.0008,P.copper(),[0,1,0],12,true));                  // tail
    for(const dy of [-0.0012,0.0012]) fsr.add(rbox(0.0012,0.0012,0.006,0.0004,[-0.447,s*YS+dy,GRIP_Z-0.01],P.metal())); }         // connector pins
  { const fs = IN(0, X(0, new THREE.Group(), [-0.075,0,0])); rear.add(fs);          // proposed force-sensing sleeve under each cushioned grip
    fs.add(capsule([-0.474,s*YS,GRIP_Z],[-0.524,s*YS,GRIP_Z],0.0195,P.pebble()));
    for(const x of [-0.482,-0.499,-0.516]) fs.add(ringX(0.0198,0.0016,[x,s*YS,GRIP_Z],P.shell())); }
  { const lc = IN(0, new THREE.Group()); rear.add(lc);          // load cell with two strain gauges, on top of the handle tube
    lc.add(rbox(0.05,0.012,0.006,0.002,[-0.499,s*YS,GRIP_Z+0.019],P.metal()));
    for(const x of [-0.488,-0.51]) lc.add(rbox(0.009,0.009,0.0015,0.0005,[x,s*YS,GRIP_Z+0.0225],P.copper())); }
  const legPts = [[0,s*YS,HUB],[-0.25,s*0.282,0.26],[-WB,s*0.296,0.11]];
  rear.add(path(legPts,TR,P.frame()));
  rear.add(sleeve(legPts.map(p=>V(...p)),0.16,0.7,0.031,xr(P.shell())));
  const w = wheel(0.11,0.056); w.position.set(-WB,s*TRK,0.11); rear.add(X(3, w, [0,s*0.2,0]));
  rear.add(IN(3, X(3, disc(0.055,0.006,[-WB,s*(TRK-0.004),0.11],P.metal()), [0,s*0.07,0])));          // mechanical brake disc
  rear.add(IN(3, X(3, ringY(0.032,0.0045,[-WB,s*(TRK+0.006),0.11],P.chip()), [0,s*0.13,0])));        // magnetic encoder ring
  rear.add(IN([3,6], rbox(0.012,0.005,0.01,0.001,[-WB,s*(TRK-0.012),0.147],P.pcb())));                    // hall-effect sensor on the axle bracket
  { const act = IN([3,6], new THREE.Group()); rear.add(act);         // proposed brake actuator: cover, motor and gearbox, pad
    const ax = -WB+0.04, ay = s*(TRK-0.022), az = 0.17;
    act.add(X(3, rbox(0.05,0.026,0.034,0.008,[ax,ay,az],P.pebble()), [0,0,0.1]));
    act.add(X(3, rod([ax-0.012,ay,az],[ax+0.02,ay,az],0.008,P.metal()), [0,0,0.04]));
    act.add(X(3, rod([ax-0.022,ay,az],[ax-0.012,ay,az],0.0095,P.copper()), [0,0,0.04]));
    act.add(rbox(0.016,0.01,0.012,0.003,[-WB+0.012,ay,0.152],P.chip())); }
  rear.add(rod([-WB,s*0.296,0.11],[-WB,s*(TRK-0.02),0.11],0.013,P.frame()));
  rear.add(pebble(0.036,0.03,0.036,[0,s*YS,HUB],P.frame()));
  rear.add(pebble(0.05,0.016,0.05,[0,s*(YS+0.024),HUB],P.shell()));
  rear.add(pebble(0.017,0.006,0.017,[0,s*(YS+0.039),HUB],P.trim()));
  front.add(swivelWheel(0.095,[WB,s*TRK,0.215]));
  front.add(rod([WB,s*0.305,0.215],[WB,s*(TRK-0.012),0.215],0.013,P.frame()));
}
const rearBrace = path([[-0.33,-0.287,0.2],[-0.33,0,0.215],[-0.33,0.287,0.2]],0.014,P.frame(),30); rear.add(rearBrace);
rearBrace.add(sleeve([V(-0.33,-0.287,0.2),V(-0.33,0,0.215),V(-0.33,0.287,0.2)],0.12,0.88,0.026,xr(P.trim())));
front.add(path([[0.3,-0.284,0.285],[0.315,0,0.29],[0.3,0.284,0.285]],0.014,P.frame(),30));
front.add(sleeve([V(0.3,-0.284,0.285),V(0.315,0,0.29),V(0.3,0.284,0.285)],0.12,0.88,0.025,xr(P.trim())));
front.add(pebble(0.026,0.066,0.026,[0.334,0,0.3],P.shell()));
front.add(pebble(0.003,0.028,0.004,[0.36,0,0.303],P.glow()));
// battery and main controller: protected enclosure low under the carrycot, toward the front
front.add(X(5, rbox(0.075,0.2,0.05,0.018,[0.255,0,0.238],P.shell()), [0.02,-0.5,0.24]));
front.add(X(5, rbox(0.004,0.05,0.008,0.003,[0.293,0,0.246],P.glow()), [0.02,-0.5,0.24]));
{ const bat = IN(5, new THREE.Group()); front.add(bat);         // removable rechargeable battery: tray, cells, management board
  bat.add(X(5, rbox(0.064,0.165,0.012,0.004,[0.255,0,0.222],P.wood()), [0.02,-0.5,0]));
  const cells = X(5, new THREE.Group(), [0.02,-0.5,0.08]); bat.add(cells);
  for(const y of [-0.06,-0.02,0.02,0.06]){ cells.add(rod([0.229,y,0.24],[0.281,y,0.24],0.0088,P.shell())); cells.add(ringX(0.0089,0.0016,[0.272,y,0.24],P.pebble())); }
  for(const x of [0.227,0.283]) cells.add(rbox(0.002,0.13,0.006,0.0008,[x,0,0.24],P.metal()));
  const bms = X(5, new THREE.Group(), [0.02,-0.5,0.15]); bat.add(bms);
  bms.add(rbox(0.05,0.12,0.003,0.001,[0.255,0,0.256],P.pcb()));
  for(const y of [-0.03,0.01]) bms.add(rbox(0.012,0.012,0.003,0.001,[0.255,y,0.259],P.chip()));
  bms.add(rbox(0.012,0.02,0.008,0.002,[0.255,0.05,0.261],P.shell())); }
{ const ctl = IN(5, X(5, new THREE.Group(), [0.2,-0.82,-0.05])); front.add(ctl);                        // controller board
  ctl.add(rbox(0.064,0.14,0.003,0.001,[0.255,0,0.238],P.pcb()));
  ctl.add(rbox(0.018,0.018,0.004,0.001,[0.255,-0.02,0.241],P.chip()));                                    // microcontroller
  ctl.add(rbox(0.008,0.008,0.003,0.001,[0.24,0.03,0.241],P.chip()));                                      // inertial sensor
  for(const y of [0.045,0.06]) ctl.add(rbox(0.012,0.01,0.004,0.001,[0.27,y,0.241],P.chip()));            // brake motor drivers
  for(const x of [0.232,0.278]) ctl.add(rod([x,-0.052,0.239],[x,-0.052,0.254],0.005,P.metal()));         // capacitors
  for(const y of [-0.066,0.066]) ctl.add(rbox(0.03,0.008,0.008,0.002,[0.255,y,0.243],P.shell())); }       // harness connectors
front.add(IN(5, rbox(0.016,0.05,0.01,0.003,[0.24,0,0.252],P.shell())));                                   // harness plug where the controller sits
rear.add(rod([-0.44,-YS,GRIP_Z-0.004],[-0.44,YS,GRIP_Z-0.004],0.013,P.frame()));
rear.add(X(0, pebble(0.032,0.062,0.02,[-0.44,0,GRIP_Z+0.006],P.shell()), [0,0,0.06]));
for(const s of [-1,1]) rear.add(X(0, pebble(0.011,0.013,0.005,[-0.442,s*0.024,GRIP_Z+0.023],P.pebble()), [0,0,0.13]));
rear.add(X(0, ball(0.0045,[-0.442,0,GRIP_Z+0.025],P.glow()), [0,0,0.105]));
{ const pb = IN(0, X(0, new THREE.Group(), [0,0,0.03])); rear.add(pb);                                 // button and light board
  pb.add(rbox(0.036,0.09,0.003,0.001,[-0.44,0,GRIP_Z+0.008],P.pcb()));
  for(const s of [-1,1]) pb.add(rbox(0.01,0.01,0.004,0.001,[-0.442,s*0.024,GRIP_Z+0.011],P.chip()));     // tactile switches
  pb.add(rbox(0.005,0.005,0.003,0.001,[-0.442,0,GRIP_Z+0.011],P.glow()));                                // indicator LED
  pb.add(rbox(0.008,0.014,0.004,0.001,[-0.428,-0.03,GRIP_Z+0.011],P.shell())); }                          // cable connector
const bag = new THREE.Group();
bag.add(rbox(0.24,0.40,0.14,0.058,[-0.17,0,0.40],P.rattan()));
{ const pts=[]; for(let k=0;k<64;k++){ const a=k/64*Math.PI*2; pts.push(V(-0.17+sq(Math.cos(a),.35)*0.108, sq(Math.sin(a),.35)*0.188, 0.468)); }
  bag.add(tubeFrom(pts,0.008,P.leather(),140,true)); }
for(const s of [-1,1]){ bag.add(path([[-0.24,s*0.19,0.47],[-0.21,s*0.235,0.51],[-0.17,s*YS,0.51]],0.0065,P.leather(),14));
  bag.add(path([[-0.10,s*0.19,0.47],[-0.13,s*0.235,0.51],[-0.17,s*YS,0.51]],0.0065,P.leather(),14)); }
// clip-on caddy on the grandparent side of the basket: a leather cup sleeve with a travel mug, and a key hook
const HOLD_X = -0.296;   // just behind the basket's rear face
{ const caddy = new THREE.Group();
  // cup holder: leather strap over the rim, open sleeve, wooden base
  const CX = HOLD_X-0.04, CY = 0.105, CB = 0.395, CH = 0.07, CR = 0.037;
  caddy.add(rbox(0.05,0.05,0.018,0.008,[HOLD_X-0.012,CY,0.468],P.leather()));
  caddy.add(rbox(0.012,0.05,0.07,0.005,[HOLD_X-0.004,CY,0.44],P.leather()));
  const sleeveGeo = new THREE.CylinderGeometry(CR,CR*0.94,CH,40,1,true).rotateX(Math.PI/2);
  const cup = mesh(sleeveGeo, P.leather()); cup.material.side = THREE.DoubleSide; cup.position.set(CX,CY,CB+CH/2); caddy.add(cup);
  const lip = mesh(new THREE.TorusGeometry(CR,0.004,10,48), P.shell()); lip.position.set(CX,CY,CB+CH); caddy.add(lip);
  caddy.add(disc(CR*0.94,0.008,[CX,CY,CB],P.wood()).rotateX(Math.PI/2));
  // travel mug inside it
  const mug = mesh(new THREE.CylinderGeometry(0.031,0.028,0.105,36).rotateX(Math.PI/2), P.pebble()); mug.position.set(CX,CY,CB+0.004+0.0525); caddy.add(mug);
  const lid = mesh(new THREE.CylinderGeometry(0.032,0.032,0.014,36).rotateX(Math.PI/2), P.shell()); lid.position.set(CX,CY,CB+0.116); caddy.add(lid);
  caddy.add(pebble(0.009,0.016,0.004,[CX-0.012,CY,CB+0.124],P.wood()));
  // key hook: leather tab, ring, beech fob and two keys
  const KY = -0.105;
  caddy.add(rbox(0.012,0.03,0.05,0.005,[HOLD_X-0.004,KY,0.44],P.leather()));
  const hook = mesh(new THREE.TorusGeometry(0.012,0.0025,10,32,Math.PI*1.4).rotateY(Math.PI/2).rotateX(-Math.PI*0.2), P.frame()); hook.position.set(HOLD_X-0.016,KY,0.414); caddy.add(hook);
  const ringK = mesh(new THREE.TorusGeometry(0.011,0.0018,8,28).rotateY(Math.PI/2), P.frame()); ringK.position.set(HOLD_X-0.018,KY,0.395); caddy.add(ringK);
  caddy.add(pebble(0.006,0.013,0.02,[HOLD_X-0.019,KY-0.008,0.37],P.wood()));
  for(const [dy,ang] of [[0.006,0.25],[0.012,-0.15]]){ const k = rbox(0.003,0.011,0.034,0.0012,[0,0,0],P.frame()); k.position.set(HOLD_X-0.019,KY+dy,0.372); k.rotation.x = ang; caddy.add(k); }
  bag.add(caddy); }
rear.add(bag);

// ---------- carrycot ----------
const COT_X = 0.04, COT_B = 0.555, COT_H = 0.165, RIM = COT_B+COT_H, PHX = 0.32, PHY = 0.18, PBZ = 0.09, FL = 1.04;
function podGeo(){
  const U = 112, rows = [];
  for(let i=0;i<=14;i++){ const f=i/14*Math.PI/2; rows.push([Math.sin(f), COT_B+PBZ*(1-Math.cos(f))]); }
  for(let i=1;i<=6;i++){ const k=i/6; rows.push([1+(FL-1)*k, COT_B+PBZ+(RIM-COT_B-PBZ)*k]); }
  const pos=[], uv=[], idx=[];
  rows.forEach(([r,z],j)=>{ for(let u=0;u<=U;u++){ const a=u/U*Math.PI*2;
    pos.push(COT_X+sq(Math.cos(a),.5)*PHX*r, sq(Math.sin(a),.5)*PHY*r, z); uv.push(u/U*6, j/rows.length*1.4); } });
  for(let j=0;j<rows.length-1;j++) for(let u=0;u<U;u++){ const i=j*(U+1)+u; idx.push(i,i+1,i+U+1, i+1,i+U+2,i+U+1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals(); return g;
}
const podG = podGeo();
cot.add(mesh(podG, P.body()));
{ const inner = mesh(podG, P.liner()); inner.castShadow = false; cot.add(inner); }
const rimPts = (dx=0,z=RIM)=>{ const pts=[]; for(let k=0;k<96;k++){ const a=k/96*Math.PI*2;
  pts.push(V(COT_X+sq(Math.cos(a),.5)*(PHX*FL+dx), sq(Math.sin(a),.5)*(PHY*FL+dx), z)); } return pts; };
cot.add(tubeFrom(rimPts(), 0.023, P.accent(), 220, true));
cot.add(tubeFrom(rimPts(0.022,RIM-0.002), 0.0035, P.shell(), 220, true));
// quilted insert: lies flat as the carrycot mattress; in seat mode (about 6 months on) the back half tilts up into a backrest
const HINGE = [COT_X+0.02, 0, COT_B+0.075];
cot.add(rbox(0.26,0.28,0.036,0.017,[COT_X-0.11,0,COT_B+0.075],P.mattress()));          // seat cushion
const seatBack = new THREE.Group(); seatBack.position.set(...HINGE); cot.add(seatBack);
seatBack.add(rbox(0.30,0.28,0.036,0.017,[0.15,0,0],P.mattress()));                    // backrest (the other half of the mattress)
seatBack.add(rbox(0.095,0.17,0.032,0.0155,[0.23,0,0.033],P.pillow()));               // head pillow
const seatExtras = new THREE.Group(); cot.add(seatExtras);                             // only shown when sitting up
const backExtras = new THREE.Group(); seatBack.add(backExtras);
// five-point harness, car-seat style: shoulder straps from slots in the backrest under padded covers, joined by a chest clip,
// then down to a centre buckle with the two lap straps; a padded crotch strap comes up from the seat to meet it
const WEB = 0.026, WT = 0.004;
for(const s of [-1,1]){
  backExtras.add(capsule([0.09,s*0.122,0.036],[0.27,s*0.122,0.036],0.022,P.body()));                        // padded side bolsters
  backExtras.add(rbox(0.008,0.034,0.006,0.002,[0.178,s*0.048,0.019],P.chip()));                              // harness slot
  backExtras.add(strap([[0.178,s*0.048,0.022],[0.13,s*0.05,0.024],[0.07,s*0.042,0.024],[0.012,s*0.034,0.024]],WEB,WT,P.leather()));   // shoulder strap
  backExtras.add(rbox(0.07,0.036,0.012,0.006,[0.135,s*0.05,0.03],P.body()));                                 // shoulder pad
  seatExtras.add(strap([[COT_X+0.032,s*0.034,COT_B+0.112],[COT_X-0.01,s*0.03,COT_B+0.106],[COT_X-0.06,s*0.022,COT_B+0.107],[COT_X-0.088,s*0.014,COT_B+0.108]],WEB,WT,P.leather()));   // shoulder strap down to the buckle
  seatExtras.add(strap([[COT_X+0.008,s*0.128,COT_B+0.1],[COT_X-0.035,s*0.085,COT_B+0.1],[COT_X-0.075,s*0.04,COT_B+0.101],[COT_X-0.092,s*0.018,COT_B+0.102]],WEB,WT,P.leather()));  // lap strap
  seatExtras.add(rbox(0.016,0.014,0.004,0.002,[COT_X-0.09,s*0.016,COT_B+0.108],P.metal()));                 // buckle tongue
}
backExtras.add(rbox(0.024,0.12,0.009,0.004,[0.075,0,0.029],P.wood()));                                         // chest clip
backExtras.add(rbox(0.014,0.03,0.004,0.002,[0.075,0,0.034],P.shell()));                                        //   its release
const BUCKLE = [COT_X-0.105, 0, COT_B+0.11];
seatExtras.add(strap([[COT_X-0.2,0,COT_B+0.094],[COT_X-0.16,0,COT_B+0.097],[BUCKLE[0]-0.012,0,BUCKLE[2]-0.004]],0.03,WT,P.leather(),[0,0,1],24));   // crotch strap
seatExtras.add(rbox(0.04,0.05,0.014,0.006,[COT_X-0.16,0,COT_B+0.1],P.body()));                              // crotch pad
seatExtras.add(rbox(0.036,0.044,0.013,0.006,BUCKLE,P.wood()));                                                // buckle
seatExtras.add(rbox(0.014,0.02,0.004,0.002,[BUCKLE[0]-0.004,0,BUCKLE[2]+0.007],P.leather()));               // release button
function seatPose(S){ seatBack.rotation.y = -0.8*S; const on = S>0.25; seatExtras.visible = on; backExtras.visible = on; if(blanket) blanket.visible = !on; }   // the knit blanket is for the carrycot; it comes off when the child sits up
let blanket;
seatPose(0);
{ const lg = mesh(new THREE.PlaneGeometry(0.15,0.0375), P.emboss()); lg.castShadow = false;
  lg.rotation.x = Math.PI/2; lg.position.set(COT_X-0.17,-0.1845,COT_B+0.118); cot.add(lg); }
for(const s of [-1,1]){ cot.add(path([[0,s*(YS-0.03),HUB+0.02],[0.01,s*0.2,COT_B-0.02],[0.02,s*0.15,COT_B+0.03]],0.013,P.frame(),18));
  cot.add(pebble(0.03,0.022,0.012,[0.02,s*0.15,COT_B+0.032],P.shell())); }
{ const prof = new THREE.CatmullRomCurve3([[0.13,0.6595],[0.04,0.664],[-0.06,0.672],[-0.13,0.69],[-0.165,RIM+0.012],[-0.193,RIM+0.029],[-0.217,RIM+0.012],[-0.222,RIM-0.04],[-0.212,RIM-0.10],[-0.204,RIM-0.118]].map(([y,z])=>V(0,y,z)),false,'centripetal');
  const NX=36, NP=60, X0=COT_X-0.23, X1=COT_X+0.03, pos=[], uv=[], idx=[], pp = prof.getSpacedPoints(NP);
  for(let i=0;i<=NX;i++){ const fx=i/NX, x=X0+(X1-X0)*fx;
    for(let j=0;j<=NP;j++){ const p=pp[j], f=j/NP, hang=Math.max(0,(f-0.55)/0.45);
      const wav = Math.sin(fx*Math.PI*5)*0.007*hang, end = Math.sin(fx*Math.PI)*0.012*hang*hang;
      pos.push(x, p.y - wav, p.z + end*.6 + (Math.sin(fx*Math.PI*3+1)*0.002)); uv.push(fx*2.2, f*3.2); } }
  for(let i=0;i<NX;i++) for(let j=0;j<NP;j++){ const a=i*(NP+1)+j; idx.push(a,a+NP+1,a+1, a+1,a+NP+1,a+NP+2); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.computeVertexNormals(); blanket = mesh(g,P.knit()); cot.add(blanket); }
const toyBar = new THREE.Group(); cot.add(toyBar);
toyBar.add(path([[COT_X-0.27,-0.19,RIM+0.012],[COT_X-0.275,-0.1,RIM+0.06],[COT_X-0.28,0,RIM+0.074],[COT_X-0.275,0.1,RIM+0.06],[COT_X-0.27,0.19,RIM+0.012]],0.011,P.wood(),60));
for(const s of [-1,1]) toyBar.add(rbox(0.04,0.03,0.05,0.013,[COT_X-0.27,s*0.19,RIM+0.006],P.leather()));
{ const RX = COT_X-0.28, top = RIM+0.063;
  toyBar.add(rod([RX,0,top],[RX,0,top-0.026],0.0016,P.shell()));
  [['#bcd2e2',0.042],['#eadba6',0.031],['#b9c6a8',0.02]].forEach(([c,r])=>{
    const m = mesh(new THREE.TorusGeometry(r,0.0055,14,40,Math.PI).rotateX(Math.PI/2).rotateZ(Math.PI/2),P.felt(c)); m.position.set(RX,0,top-0.076); toyBar.add(m); }); }
const SCAL = 0.1, NSC = 7, al0 = th => -SCAL*Math.pow(Math.abs(Math.sin(NSC*th)),0.7);
function hoodGeo(rx,ry,rz,o={}){
  const {scal=true, a0=0, a1=Math.PI/2*0.98, t0=0, t1=Math.PI, U=96, A=26} = o;
  const g = new THREE.BufferGeometry(), pos=[], uv=[], idx=[];
  for(let a=0;a<=A;a++) for(let u=0;u<=U;u++){ const th=t0+(t1-t0)*u/U, s=scal?al0(th):a0, al=s+(a1-s)*a/A;
    pos.push(-Math.sin(al)*rx, Math.cos(th)*ry*Math.cos(al), Math.sin(th)*rz*Math.cos(al)); uv.push(u/U*4, a/A*2.4); }
  for(let a=0;a<A;a++) for(let u=0;u<U;u++){ const i=a*(U+1)+u; idx.push(i,i+U+1,i+1, i+1,i+U+1,i+U+2); }
  g.setIndex(idx); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals(); return g;
}
const HRX=0.29, HRY=0.2, HRZ=0.24;
const hp = (al,th,k=1)=>V(-Math.sin(al)*HRX*k, Math.cos(th)*HRY*k*Math.cos(al), Math.sin(th)*HRZ*k*Math.cos(al));
const hood = new THREE.Group(); hood.position.set(COT_X+0.06,0,RIM-0.004); hood.rotation.z = Math.PI; // canopy at the front: the baby faces the grandparent
hood.add(mesh(hoodGeo(HRX,HRY,HRZ), P.body()));
hood.add(mesh(hoodGeo(HRX*0.992,HRY*0.99,HRZ*0.99), P.lining()));
{ const pts=[]; for(let u=0;u<=160;u++){ const th=u/160*Math.PI; pts.push(hp(al0(th),th,1.0)); } hood.add(tubeFrom(pts,0.0065,P.accent(),320)); }
for(const al of [0.42,0.82]){ const pts=[]; for(let u=0;u<=40;u++){ const th=u/40*Math.PI; pts.push(hp(al,th,1.004)); } hood.add(tubeFrom(pts,0.006,P.body(),80)); }
{ const Wn={a0:1.02,a1:1.38,t0:Math.PI*0.36,t1:Math.PI*0.64};
  hood.add(mesh(hoodGeo(HRX*1.006,HRY*1.006,HRZ*1.006,{scal:false,...Wn,U:30,A:12}), P.mesh()));
  const b=[]; for(let k=0;k<=20;k++) b.push(hp(Wn.a0,Wn.t0+(Wn.t1-Wn.t0)*k/20,1.008)); for(let k=1;k<=10;k++) b.push(hp(Wn.a0+(Wn.a1-Wn.a0)*k/10,Wn.t1,1.008));
  for(let k=1;k<=20;k++) b.push(hp(Wn.a1,Wn.t1-(Wn.t1-Wn.t0)*k/20,1.008)); for(let k=1;k<10;k++) b.push(hp(Wn.a1-(Wn.a1-Wn.a0)*k/10,Wn.t0,1.008));
  hood.add(tubeFrom(b,0.0045,P.accent(),160,true)); }
cot.add(hood);


// ---------- walk-inside parts ----------
const EXT = 0.0995, legAng = (dx,dz)=>Math.atan2(dz,dx), TG_ARM = [-0.06,0.21];
const tGrip = new THREE.Group(); tGrip.position.set(0.30,0,0.285);
for(const s of [-1,1]) tGrip.add(capsule([0,s*0.255,0],[TG_ARM[0],s*0.245,TG_ARM[1]],0.012,P.frame()));
tGrip.add(capsule([TG_ARM[0],-0.245,TG_ARM[1]],[TG_ARM[0],0.245,TG_ARM[1]],0.011,P.frame()));
const tgCover = X(4, new THREE.Group(), [0,0,0.09]); tGrip.add(tgCover);
tgCover.add(capsule([TG_ARM[0],-0.13,TG_ARM[1]],[TG_ARM[0],0.13,TG_ARM[1]],0.021,P.leather()));
for(const s of [-1,1]) tgCover.add(pebble(0.024,0.014,0.024,[TG_ARM[0],s*0.158,TG_ARM[1]],P.wood()));
{ const fs = IN(4, new THREE.Group()); tGrip.add(fs);       // proposed grip sensing for the child
  fs.add(capsule([TG_ARM[0],-0.12,TG_ARM[1]],[TG_ARM[0],0.12,TG_ARM[1]],0.0165,P.pebble()));
  for(const y of [-0.08,0,0.08]){ const r = mesh(new THREE.TorusGeometry(0.0168,0.0015,10,40).rotateX(Math.PI/2), P.shell()); r.position.set(TG_ARM[0],y,TG_ARM[1]); fs.add(r); }
  fs.add(rbox(0.008,0.06,0.005,0.002,[TG_ARM[0],-0.03,TG_ARM[1]+0.017],P.metal()));
  for(const y of [-0.045,-0.015]) fs.add(rbox(0.007,0.008,0.0015,0.0005,[TG_ARM[0],y,TG_ARM[1]+0.0205],P.copper())); }
front.add(X(4, tGrip, [0.05,0,0.16]));
const TG_FOLD = legAng(...TG_ARM) - legAng(-0.3,0.115);
rear.add(pebble(0.02,0.036,0.015,[-0.425,0,GRIP_Z-0.03],P.shell()));
rear.add(ball(0.0038,[-0.408,0,GRIP_Z-0.036],P.glow()));
const unitX = r=>new THREE.CylinderGeometry(r,r,1,24).rotateZ(-Math.PI/2).translate(0.5,0,0);
const sleeves = new THREE.Group(); scene.add(sleeves);
const SL = [-1,1].map(s=>{ const g=new THREE.Group(); sleeves.add(g);
  const inner = mesh(unitX(0.0135), P.frame()); g.add(inner);
  const ring = mesh(new THREE.TorusGeometry(0.019,0.006,12,36).rotateY(Math.PI/2), P.shell()); g.add(ring);
  return {s,g,inner,ring}; });
function placeSleeves(){ for(const r of SL){ const a = V(0,r.s*YS,HUB).add(rear.position), b = V(0,r.s*YS,HUB).add(front.position);
  r.g.position.copy(a); const L = Math.max(b.x-a.x,0.001); r.inner.scale.x = L; r.ring.position.x = L/2; } }
const fieldMat = new THREE.MeshBasicMaterial({color:0xb7d1e3,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
const apex = V(-0.425-EXT,0,GRIP_Z-0.03), aim = V(0.13,0,0.06), fdir = aim.clone().sub(apex), fh = fdir.length();
const field = new THREE.Mesh(new THREE.ConeGeometry(0.2,fh,48,1,true), fieldMat);
field.position.copy(apex).addScaledVector(fdir.clone().normalize(),fh/2);
field.quaternion.setFromUnitVectors(V(0,1,0), fdir.clone().normalize().negate()); scene.add(field);
const feet = new THREE.Group(); scene.add(feet);
const footMat = new THREE.MeshBasicMaterial({color:0x9fc0d8,transparent:true,opacity:0,depthWrite:false});
for(const [x,y,len,ang] of [[0.17,-0.045,0.11,0.08],[0.11,0.045,0.11,-0.08],[-0.86,-0.11,0.26,0.05],[-0.92,0.11,0.26,-0.05]]){
  const m = new THREE.Mesh(new THREE.CircleGeometry(.5,28), footMat); m.scale.set(len,len*.42,1); m.position.set(x,y,0.008); m.rotation.z=ang; feet.add(m); }
const contact = new THREE.Mesh(new THREE.PlaneGeometry(1.35,0.95), new THREE.MeshBasicMaterial({color:0x5a4434,alphaMap:blob,transparent:true,opacity:.32,depthWrite:false}));
contact.position.z = 0.007; scene.add(contact);

// ---------- wiring harness: signal (slate) and power (copper) cables routed inside the frame tubes ----------
const DATA = '#3f5866', POWER = '#b0703f';
const wire = (pts,c,r=0.003)=>{ const m = path(pts,r,M({color:c,roughness:.45,clearcoat:.4}),90); m.castShadow = false; return m; };
// the run from the near rear wheel's sensor and brake motor to the controller: it ties the wheel view to the battery view
const hubRun = IN([5,6], new THREE.Group()); rear.add(hubRun);
for(const [c,o] of [[DATA,0],[POWER,0.008]]) hubRun.add(wire([[-0.455,-0.31+o,0.152],[-0.43,-0.3+o,0.17],[-0.33,-0.27+o,0.2],[-0.29,-0.12+o,0.21],[0,-0.07+o,0.2],[0.2,-0.03+o,0.24],[0.236,-0.01+o,0.252]], c, 0.0028));
const harnessG = IN(0, new THREE.Group()); rear.add(harnessG);   // around the grips (grips view only)
const harnessR = IN([], new THREE.Group()); rear.add(harnessR);        // down the frame to the rear wheels
const harnessF = IN([], new THREE.Group()); front.add(harnessF);       // forward to the controller
for(const s of [-1,1]){
  const o = (pts,dy,dz)=>pts.map(([x,y,z])=>[x,y+s*dy,z+dz]);
  // grip sensor down the handle tube to the hub joint
  harnessG.add(wire([[-0.5,s*YS,GRIP_Z+0.014],[-0.47,s*YS,GRIP_Z-0.004],[-0.432,s*YS,0.826],[-0.405,s*YS,0.773],[-0.335,s*YS,0.643]], DATA));
  harnessR.add(wire([[-0.335,s*YS,0.643],[-0.2,s*YS,0.503],[-0.07,s*YS,0.432],[0,s*YS,HUB]], DATA));
  harnessG.add(wire([[-0.447,s*YS,GRIP_Z-0.007],[-0.444,s*YS,GRIP_Z-0.003],[-0.436,s*YS,0.832],[-0.432,s*YS,0.826]], DATA, 0.0022));   // lever FSR up into the handle tube
  // hub joint down the rear leg: power to the brake actuator, signal from the wheel encoder
  const leg = [[0,s*YS,HUB],[-0.12,s*0.276,0.33],[-0.25,s*0.282,0.26],[-WB+0.02,s*0.296,0.118]];
  harnessR.add(wire([...o(leg,0,0.004),[-WB+0.03,s*(TRK-0.022),0.158]], POWER));
  harnessR.add(wire([...o(leg,0.004,-0.004),[-WB,s*(TRK-0.012),0.142]], DATA));
  // hub joint along the front tube to the controller
  const fr = [[0,s*YS,HUB],[0.1,s*0.29,0.36],[0.2,s*0.288,0.318],[0.24,s*0.16,0.264],[0.24,s*0.03,0.252]];
  harnessF.add(wire(o(fr,0,0.003), DATA)); harnessF.add(wire(o(fr,0.004,-0.003), POWER));
}
harnessG.add(wire([[-0.428,-0.03,GRIP_Z+0.008],[-0.44,-0.1,GRIP_Z-0.003],[-0.44,-YS+0.012,GRIP_Z-0.003],[-0.432,-YS+0.004,0.835],[-0.405,-YS+0.004,0.775]], DATA, 0.0025));   // button pod
{ const tw = IN(4, new THREE.Group()); tGrip.add(tw);               // child grip sensor down its arm to the pivot
  tw.add(wire([[TG_ARM[0],-0.03,TG_ARM[1]+0.012],[TG_ARM[0],0.235,TG_ARM[1]],[TG_ARM[0]*0.5,0.25,TG_ARM[1]*0.5],[0,0.255,0]], DATA, 0.0025));
  front.add(IN(4, wire([[0.30,0.255,0.285],[0.29,0.2,0.27],[0.26,0.08,0.256],[0.245,0.03,0.25]], DATA, 0.0025))); }

// ---------- fades and the transformation ----------
for(const g of [cot, sleeves]) g.traverse(n=>{ if(n.material) n.material = n.material.clone(); });
function fade(g,o){ g.visible = o>0.01; g.traverse(n=>{ const m=n.material; if(!m) return;
  m.userData.bt ??= m.transparent; m.userData.bo ??= m.opacity; m.userData.bd ??= m.depthWrite;
  m.transparent = m.userData.bt || o<0.999; m.opacity = m.userData.bo*o; m.depthWrite = m.userData.bd && o>0.6; }); }
const ease = x => x<.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2;
const seg = (t,a,b) => ease(Math.min(1,Math.max(0,(t-a)/(b-a))));
function pose(t, S=0){
  const lift=seg(t,0,.25), ext=seg(t,.28,.6), brace=seg(t,.38,.66), grip=seg(t,.55,.82), end=seg(t,.82,1), vis=1-seg(t,.1,.3);
  cot.position.set(-0.05*lift,0,lift*0.38); fade(cot,vis); seatPose(S);
  front.position.set(EXT*ext,0,0); rear.position.set(-EXT*ext,0,0);
  placeSleeves(); fade(sleeves, seg(t,.28,.36));
  rearBrace.position.z = brace*0.42; bag.position.set(-0.16*brace,0,0.13*brace);
  tGrip.rotation.y = (1-grip)*TG_FOLD; contact.scale.x = 1+ext*0.18;
  fieldMat.opacity = 0.16*end; field.visible = end>.01; footMat.opacity = 0.75*end; feet.visible = end>.01;
}

// ---------- beacon that marks the part being described ----------
const beacon = new THREE.Group(); scene.add(beacon);
const ringMat = new THREE.MeshBasicMaterial({color:0x4f6a7a,transparent:true,opacity:0,depthTest:false});
const dotMat = new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthTest:false});
const ring = new THREE.Mesh(new THREE.RingGeometry(0.034,0.041,48), ringMat), dot = new THREE.Mesh(new THREE.CircleGeometry(0.011,24), dotMat);
const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.034,0.038,48), ringMat.clone());
ring.renderOrder = ring2.renderOrder = dot.renderOrder = 10; beacon.add(ring, ring2, dot);

// ---------- isolated view: once a robotic chapter explodes, only its assembly renders ----------
// the wheel and battery views share one scene (layer 2), so the camera can travel between them
// view 6 is the underside: the whole stroller (layer 0) with the frame see-through, between the wheel and battery views
const ISO_LAYER = {0:1, 3:2, 4:3, 5:2, 6:0}, ISO_MESHES = {0:[], 3:[], 4:[], 5:[], 6:[]};
// the handlebar itself, so the grip assembly has something to sit on once the rest of the frame is hidden
const handleBar = IN(0, new THREE.Group()); rear.add(handleBar);
for(const s of [-1,1]) handleBar.add(path([[-0.405,s*YS,0.775],[-0.432,s*YS,0.828],[-0.47,s*YS,GRIP_Z],[-0.535,s*YS,GRIP_Z]],TR,P.frame(),40));
handleBar.add(rod([-0.44,-YS,GRIP_Z-0.004],[-0.44,YS,GRIP_Z-0.004],0.013,P.frame()));
// dashed centrelines along each explode direction
const dashMat = new THREE.LineDashedMaterial({color:0x8d8279, dashSize:0.012, gapSize:0.009});
const dash = (c,parent,a,b)=>{ const g = new THREE.BufferGeometry().setFromPoints([V(...a),V(...b)]); const l = new THREE.Line(g,dashMat); l.computeLineDistances(); l.layers.set(ISO_LAYER[c]); parent.add(l); };
for(const s of [-1,1]){
  dash(0, rear,[-0.4,s*YS,GRIP_Z],[-0.83,s*YS,GRIP_Z]);                          // grip axis: cover, sleeve and end cap slide along it
  dash(0, rear,[-0.49,s*YS,GRIP_Z-0.035],[-0.49,s*YS,GRIP_Z-0.2]);              // lever and its FSR strip drop along this
  if(s<0) dash(3, rear,[-WB,s*(TRK-0.05),0.11],[-WB,s*(TRK+0.26),0.11]);                // wheel axle: disc, encoder ring, wheel
}
dash(0, rear,[-0.442,0,GRIP_Z],[-0.442,0,GRIP_Z+0.17]);                           // button pod stack
dash(5, front,[0.255,0,0.238],[0.275,-0.5,0.238]); dash(5, front,[0.275,-0.5,0.2],[0.275,-0.5,0.53]);   // battery stack
dash(5, front,[0.255,0,0.238],[0.455,-0.82,0.188]);                               // controller
dash(4, front,[0.24,0,0.495],[0.29,0,0.79]);                                       // child grip lifts off its arms
scene.updateMatrixWorld(); const BOX = new THREE.Box3(), CEN = new THREE.Vector3();
for(const c of [0,3,4,5]){
  const layer = ISO_LAYER[c], seen = new Set();
  // the wheel view shows the near wheel only, like a single-wheel drawing
  const far = n => c===3 && BOX.setFromObject(n).getCenter(CEN).y > 0;
  const tag = o => o.traverse(n=>{ if(n.isMesh && far(n)) return; n.layers.enable(layer); if(n.isMesh && !seen.has(n)){ seen.add(n); ISO_MESHES[c].push(n); } });
  XP.filter(e=>e.c===c).forEach(e=>tag(e.o)); INNER.filter(e=>e.cs.includes(c)).forEach(e=>tag(e.o));
  if(c===4) tag(sleeves);
}
scene.traverse(n=>{ if(n.isLight) for(const l of [1,2,3]) n.layers.enable(l); });
let isoOn = -1;
function setCad(c){
  if(c === isoOn) return;
  isoOn = c; const layer = c >= 0 ? ISO_LAYER[c] : 0;
  camera.layers.set(layer); key.shadow.camera.layers.set(layer); xl.classList.toggle('iso', c >= 0);
  if(c >= 0) xtitle.innerHTML = XTITLE[c];
}

// ---------- exploded-view labels: a dot on the part, a short leader line, the name ----------
// L(chapter, parent group, point at rest in the parent's frame, the part's explode offset, name, detail)
const LBL = [];
const L = (c,parent,at,d,text,sub='')=>LBL.push({c,parent,at:V(...at),d:V(...d),text,sub});
L(0, rear,[-0.499,-YS,GRIP_Z+0.022],[-0.15,0,0],'Cushioned grip','Where the hands rest');
L(0, rear,[-0.499,-YS,GRIP_Z-0.019],[-0.075,0,0],'Force-sensing sleeve','Proposed, senses hand pressure on the grip');
L(0, rear,[-0.499,-YS,GRIP_Z+0.022],[0,0,0],'Load cell','Measures force through the handlebar');
L(0, rear,[-0.49,-YS,GRIP_Z-0.0545],[0,0,-0.125],'Brake lever force sensor (FSR)','Measures how firmly the lever is squeezed');
L(0, rear,[-0.405,-YS,0.773],[0,0,0],'Sensor wiring','Routed inside the frame');
L(0, rear,[-0.49,-YS,GRIP_Z-0.046],[0,0,-0.08],'Release-to-brake lever','Mechanical, works without power');
L(0, rear,[-0.442,0.024,GRIP_Z+0.028],[0,0,0.13],'Two tactile buttons','Simple controls, no screen');
L(0, rear,[-0.442,0,GRIP_Z+0.011],[0,0,0.03],'Button and light board','Switches and an indicator light');
L(3, rear,[-WB,-(TRK+0.006),0.142],[0,-0.13,0],'Magnetic encoder ring','Turns with the wheel');
L(3, rear,[-WB,-(TRK-0.012),0.147],[0,0,0],'Hall-effect sensor','Measures wheel rotation');
L(3, rear,[-WB,-(TRK-0.004),0.055],[0,-0.07,0],'Mechanical brake (independent)','Works without power, on all four wheels');
L(3, rear,[-WB+0.04,-(TRK-0.022),0.187],[0,0,0.1],'Actuator cover','Protects the motor and gearbox');
L(3, rear,[-WB+0.04,-(TRK-0.022),0.17],[0,0,0.04],'Brake motor and gearbox','Proposed, provides controlled braking');
L(6, rear,[-WB+0.04,-(TRK-0.022),0.17],[0,0,0],'Wheel sensor and brake motor','At each rear wheel');
L(6, rear,[-0.29,-0.12,0.21],[0,0,0],'Wiring harness','Runs along the chassis');
L(6, front,[0.255,-0.1,0.238],[0,0,0],'Battery and controller','Low in the front chassis');
L(5, front,[0.24,-0.02,0.258],[0,0,0],'Harness connector','Wires from the wheels and grips');
L(5, front,[0.255,0,0.263],[0.02,-0.5,0.24],'Protective enclosure','Houses the battery and controller');
L(5, front,[0.255,0.05,0.265],[0.02,-0.5,0.15],'Battery management board','Monitors the cells');
L(5, front,[0.255,0.06,0.249],[0.02,-0.5,0.08],'Removable battery pack','Rechargeable, 4–6 h target');
L(5, front,[0.255,0.07,0.228],[0.02,-0.5,0],'Battery tray','Holds the pack in the chassis');
L(5, front,[0.255,-0.02,0.243],[0.2,-0.82,-0.05],'Microcontroller','Processes sensor data and control logic');
L(5, front,[0.24,0.03,0.243],[0.2,-0.82,-0.05],'Inertial sensor (IMU)','Measures incline and acceleration');
L(5, front,[0.27,0.06,0.243],[0.2,-0.82,-0.05],'Brake motor drivers','Power the brake motors');
L(4, tGrip,[TG_ARM[0],-0.06,TG_ARM[1]+0.021],[0,0,0.09],'Child-height grip','Proposed 49 cm');
L(4, tGrip,[TG_ARM[0],-0.03,TG_ARM[1]+0.02],[0,0,0],'Load cell','Proposed, senses the child’s grip');
L(4, front,[0.29,0.2,0.27],[0,0,0],'Sensor wiring','To the controller');
L(4, rear,[0,-YS,HUB],[0,0,0],'Extending frame','Wheelbase 93 → 113 cm');
const xl = document.createElement('div'); xl.id = 'xl'; xl.setAttribute('aria-hidden','true');
const svgNS = 'http://www.w3.org/2000/svg', xsvg = document.createElementNS(svgNS,'svg'); xl.append(xsvg);
const XTITLE = {0:'Handle &amp; brake lever <span>(exploded view)</span>', 3:'Wheel brake assembly <span>(exploded view)</span>', 5:'Battery &amp; controller <span>(exploded view)</span>', 6:'Underneath <span>(wiring route)</span>', 4:'Child grip <span>(exploded view)</span>'};
const xtitle = document.createElement('div'); xtitle.className = 'xtitle'; xl.append(xtitle);
canvas.after(xl);
for(const l of LBL){
  l.line = document.createElementNS(svgNS,'line'); l.dot = document.createElementNS(svgNS,'circle'); l.dot2 = document.createElementNS(svgNS,'circle');
  l.dot.setAttribute('r','3.5'); l.dot2.setAttribute('r','3'); l.dot2.classList.add('end'); xsvg.append(l.line, l.dot, l.dot2);
  l.el = document.createElement('div'); l.el.className = 'xlbl'; l.el.innerHTML = `<b>${l.text}</b>${l.sub?`<small>${l.sub}</small>`:''}`; xl.append(l.el);
}
const EX = [0,0,0,0,0,0,0];
// extra points the label column must stay clear of (parts with no label of their own)
const XCLEAR = {6:[[front,[WB,-TRK,0.215]],[front,[WB,TRK,0.215]],[front,[WB+0.1,-TRK,0.2]]]};
function explode(){
  for(const e of XP) e.o.position.copy(e.base);
  for(const e of XP) if(EX[e.c] > 0) e.o.position.addScaledVector(e.d, ease(EX[e.c]));
  for(const e of INNER) e.o.visible = e.cs.some(c=>EX[c] > 0.002);
  // the frame turns see-through in the technical views so the wiring inside it shows
  const xa = ease(Math.max(EX[0],EX[3],EX[4],EX[5],EX[6])), op = 1-0.5*xa, see = xa > 0.002;
  for(const m of XR){ if(m.transparent !== see){ m.transparent = see; m.needsUpdate = true; } m.opacity = op; m.depthWrite = !see; }
  let top = 0, iso = -1; for(const c of [0,3,4,5,6]) if(EX[c] > top){ top = EX[c]; iso = c; }
  setCad(top > 0.3 ? iso : -1);
}
const P3 = new THREE.Vector3(), C3 = new THREE.Vector3();
// callout layout: every label sits in one column to the right of the assembly, in the same top-to-bottom order as its part
function placeLabels(){
  scene.updateMatrixWorld();
  const w = innerWidth, h = innerHeight, narrow = w < 900, shown = [];
  let top = 0;
  for(const l of LBL){
    const op = Math.min(1, Math.max(0, (EX[l.c]-0.45)/0.3));
    if(op <= 0){ if(l.on){ l.el.style.opacity = 0; l.line.style.opacity = l.dot.style.opacity = l.dot2.style.opacity = 0; l.on = false; } continue; }
    l.on = true; l.op = op; top = Math.max(top, op);
    P3.copy(l.at).addScaledVector(l.d, ease(EX[l.c])); l.parent.localToWorld(P3); P3.project(camera);
    l.x = (P3.x+1)/2*w; l.y = (1-P3.y)/2*h; l.bh = l.el.offsetHeight; l.bw = l.el.offsetWidth;
    shown.push(l);
  }
  xtitle.style.opacity = top;
  if(!shown.length) return;
  let clearX = -Infinity; const ic = shown[0].c;
  for(const [par,pt] of XCLEAR[ic]||[]){ P3.set(...pt); par.localToWorld(P3); P3.project(camera); clearX = Math.max(clearX,(P3.x+1)/2*w); }
  const maxX = Math.max(clearX, ...shown.map(l=>l.x)), minX = Math.min(...shown.map(l=>l.x)), minY = Math.min(...shown.map(l=>l.y));
  const bw = Math.max(...shown.map(l=>l.bw)), gap = narrow ? 18 : 72;
  const colX = Math.max(minX, Math.min(w - bw - 16, maxX + gap));
  const yTop = narrow ? 70 : 132, yBot = h - 16;
  // spread down the column so labels never overlap, then pull the stack back up if it runs off the bottom
  const col = shown.sort((a,b)=>a.y-b.y);
  for(const l of col) l.ly = Math.max(yTop + l.bh/2, l.y);
  for(let k=1;k<col.length;k++){ const a = col[k-1], b = col[k], min = a.ly + (a.bh+b.bh)/2 + (narrow ? 4 : 10); if(b.ly < min) b.ly = min; }
  const last = col[col.length-1], over = last.ly + last.bh/2 - yBot;
  if(over > 0){ for(const l of col) l.ly -= over; for(let k=col.length-2;k>=0;k--){ const a = col[k], b = col[k+1], max = b.ly - (a.bh+b.bh)/2 - (narrow ? 4 : 10); if(a.ly > max) a.ly = max; } }
  for(const l of col){
    const ex = colX - 8;
    l.line.setAttribute('x1',l.x); l.line.setAttribute('y1',l.y); l.line.setAttribute('x2',ex); l.line.setAttribute('y2',l.ly);
    l.dot.setAttribute('cx',l.x); l.dot.setAttribute('cy',l.y); l.dot2.setAttribute('cx',ex); l.dot2.setAttribute('cy',l.ly);
    l.el.style.transform = `translate(${colX}px,${l.ly}px) translateY(-50%)`;
    l.el.style.opacity = l.op; l.line.style.opacity = l.dot.style.opacity = l.dot2.style.opacity = l.op;
  }
  const tx = Math.max(16, Math.min(w - xtitle.offsetWidth - 16, Math.min(minX, colX) - 10));
  const ty = Math.max(narrow ? 66 : 84, Math.min(minY, col[0].ly - col[0].bh/2) - 64);
  xtitle.style.transform = `translate(${tx}px,${ty}px)`;
}

// ---------- camera keys: hero, then one per chapter (p: camera, t: look-at, m: mode 0→1, b: beacon) ----------
// each chapter has two stops: the zoom, then its exploded view (x: which chapter's parts slide apart)
const K = [
  {p:[2.05,-2.4,1.3], t:[0,0,0.42], m:0},
  {p:[-1.25,-1.15,1.3], t:[-0.46,-0.12,0.78], m:0, b:[-0.5,-0.27,0.86]},   // steady for them: grips
  {p:[-0.92,-1.22,1.22], t:[-0.56,-0.06,0.86], m:0, x:0},                     //   exploded: grip covers, sensors, button pod
  {p:[-1.91,-0.77,1.77], t:[0.05,0,0.66], m:0, b:[0.02,0,0.74]},          // snug for the baby: carrycot
  {p:[-1.76,-1.47,1.33], t:[0.02,0,0.7], m:0, st:1, b:[0.0,-0.1,0.66]},   // sitting up: the seat replaces the carrycot
  {p:[0.0,-3.25,0.55], t:[-0.02,0,0.43], m:0, st:1},                       // safe anywhere: side view of the stance
  {p:[0.2,-0.3,0.4], t:[-0.45,-0.45,0.15], m:0, st:1, x:3},             //   exploded: close on the rear wheel hub: brake, encoder, actuator
  {p:[0.42,-3.0,-0.7], t:[0,-0.05,0.26], m:0, st:1, x:6},               //   underneath: the wire from the wheel to the battery
  {p:[1.55,-1.45,0.9], t:[0.3,-0.56,0.27], m:0, st:1, x:5},
  {p:[0.9,-2.6,0.7], t:[-0.02,0,0.36], m:0, st:1},                         //   if the battery runs out: the whole stroller, brakes on every wheel
  {p:[0.35,-3.0,1.05], t:[0,0,0.45], m:0.5, st:1},                        // the transformation, paused halfway              //   exploded: battery, controller
  {p:[2.05,-2.25,1.55], t:[-0.08,0,0.42], m:1, st:1},                            // it grows up: walk-inside mode
  {p:[1.75,-1.85,1.45], t:[0.12,0,0.5], m:1, st:1, x:4},                   //   exploded: child grip and its sensing
  {p:[2.45,-3.19,1.42], t:[-0.3,-0.29,0.42], m:0},                                   // evidence: back to stroller, beside the 0% vs 76% stat
];
// hero toggle: preview walk-inside mode without scrolling
let heroT = 0, heroTarget = 0, heroS = 0, heroSTarget = 0;
// "Discovering the world": swing round to the grandparent's side so the raised seat faces you
let heroV = 0, heroVTarget = 0; const HERO_SPIN = -Math.PI/2;
// the model turns a little toward wherever the mouse is on the screen (mouse only, eased)
const ptr = {x:0,y:0,tx:0,ty:0};
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  addEventListener('pointermove', e=>{ ptr.tx = (e.clientX/innerWidth)*2-1; ptr.ty = (e.clientY/innerHeight)*2-1; }, {passive:true});
const modeBtns = [...document.querySelectorAll('.mode')];
modeBtns.forEach(b=>['click','mouseenter','focus'].forEach(ev=>b.addEventListener(ev,()=>{ heroTarget = +b.dataset.mode; heroSTarget = +(b.dataset.seat||0); heroVTarget = (+b.dataset.mode===0 && heroSTarget===1) ? 1 : 0;
  modeBtns.forEach(x=>x.setAttribute('aria-pressed', x===b)); })));
window.kinfoldGL = true;
const anchors = [...document.querySelectorAll('.stop'), document.getElementById('model-spot')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function targetProgress(){
  const vc = scrollY + innerHeight/2, c = anchors.map(a=>{ const r=a.getBoundingClientRect(); return r.top+scrollY+r.height/2; });
  if(vc <= c[0]) return 0; if(vc >= c[c.length-1]) return c.length-1;
  let i=0; while(i < c.length-2 && vc >= c[i+1]) i++;
  return i + (vc-c[i])/(c[i+1]-c[i]);
}
const smooth = x => x*x*(3-2*x), A3 = (a,b,k)=>[a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k];
// each key as an orbit around its look-at point, so moves swing around the stroller instead of through it
const sph = k => { const d=[k.p[0]-k.t[0],k.p[1]-k.t[1],k.p[2]-k.t[2]], r=Math.hypot(...d); return {r, az:Math.atan2(d[1],d[0]), el:Math.asin(d[2]/r)}; };
K.forEach(k=>k.s=sph(k));
// the last stop sits beside the evidence text on wide screens and centered on phones
const LAST = {wide:K[K.length-1], narrow:{p:[2.5,-2.9,1.3], t:[0,0,0.42], m:0}}; LAST.narrow.s = sph(LAST.narrow);
let cur = targetProgress(), lastHz = -1, lastMode = -1, lastSeat = -1, lookAt = V(0,0,0.42), last = performance.now();
function frame(now){
  const dt = Math.min(0.1,(now-last)/1000); last = now;
  const tgt = targetProgress();
  // reduced motion: jump straight to the nearest chapter's view instead of flying between them
  if(reduce) cur = Math.round(tgt); else cur += (tgt-cur)*(1-Math.exp(-dt*4.5));
  const i = Math.min(K.length-2, Math.floor(cur)), f = smooth(Math.min(1,Math.max(0,cur-i))), a = K[i], b = K[i+1];
  lookAt.set(...A3(a.t,b.t,f));
  let daz = b.s.az-a.s.az; if(daz>Math.PI) daz-=2*Math.PI; if(daz<-Math.PI) daz+=2*Math.PI;
  heroV = reduce ? heroVTarget : heroV + Math.sign(heroVTarget-heroV)*Math.min(Math.abs(heroVTarget-heroV), dt/1.6);
  const hv = smooth(heroV)*(1-Math.min(1,Math.max(0,cur)));
  ptr.x += (ptr.tx-ptr.x)*Math.min(1,dt*4); ptr.y += (ptr.ty-ptr.y)*Math.min(1,dt*4);
  const r = a.s.r*Math.pow(b.s.r/a.s.r,f), az = a.s.az+daz*f+HERO_SPIN*hv+ptr.x*0.16, el = a.s.el+(b.s.el-a.s.el)*f+0.14*hv-ptr.y*0.07, lift = Math.sin(Math.PI*f)*0.12*Math.min(1,Math.abs(daz));
  camera.position.set(lookAt.x+r*Math.cos(el+lift)*Math.cos(az), lookAt.y+r*Math.cos(el+lift)*Math.sin(az), lookAt.z+r*Math.sin(el+lift));
  camera.lookAt(lookAt);
  const scrolled = a.m + (b.m-a.m)*Math.min(1,Math.max(0,(cur-i)*1.15-0.08));
  heroT = reduce ? heroTarget : heroT + Math.sign(heroTarget-heroT)*Math.min(Math.abs(heroTarget-heroT), dt/2.6);
  const h = Math.min(1,Math.max(0,cur));   // the hero toggle fades out as you scroll to chapter 1
  const mode = heroT*(1-h) + scrolled*h;
  heroS = reduce ? heroSTarget : heroS + Math.sign(heroSTarget-heroS)*Math.min(Math.abs(heroSTarget-heroS), dt/1.2);
  const sa = a.st||0, sb = b.st||0, seatScroll = sa + (sb-sa)*f, S = heroS*(1-h) + seatScroll*h;
  if(Math.abs(mode-lastMode) > 1e-4 || Math.abs(S-lastSeat) > 1e-4){ pose(mode, S); lastMode = mode; lastSeat = S; }
  // exploded views: the camera arrives first, then the parts slide apart (and back together on the way out)
  const g = smooth(Math.min(1,Math.max(0,(cur-i)*1.6-0.4)));
  let moved = false;
  for(let c=0;c<EX.length;c++){ const v = (a.x===c?1-g:0) + (b.x===c?g:0); if(Math.abs(v-EX[c])>1e-4){ EX[c] = v; moved = true; } }
  if(moved){ explode(); frameView(); }
  { const hz = Math.max(0, 1-Math.min(1, cur*1.5)); if(Math.abs(hz-lastHz)>1e-3){ lastHz = hz; frameView(); } }
  const n = Math.round(cur), kb = K[Math.min(K.length-1,n)].b, d = Math.abs(cur-n);
  const op = kb ? Math.max(0, 1-d*3.2) : 0;
  if(kb) beacon.position.set(...kb);
  beacon.quaternion.copy(camera.quaternion);
  const pulse = reduce ? 0.5 : (now/1600)%1;
  ring.material.opacity = op*0.95; dotMat.opacity = op;
  ring2.scale.setScalar(1+pulse*0.9); ring2.material.opacity = op*0.6*(1-pulse);
  // once you scroll past the evidence spot, fade the model out so it never sits behind the links below
  const spot = anchors[anchors.length-1].getBoundingClientRect(), past = innerHeight/2 - (spot.top + spot.height/2);
  canvas.style.opacity = Math.max(0, Math.min(1, 1 - past/(innerHeight*0.35))).toFixed(3);
  renderer.render(scene,camera);
  placeLabels();
  requestAnimationFrame(frame);
}
// the model normally sits right of the text cards; in an exploded view it moves toward the middle and
// shrinks a little, so the column of part labels fits to its right
function frameView(){
  const w = innerWidth, h = innerHeight, xa = ease(Math.max(EX[0],EX[3],EX[4],EX[5],EX[6]));
  // centre the exploded parts in the space right of the text card, leaving room for the label column
  const card = document.querySelector('.xstop .card'), cr = card ? card.getBoundingClientRect().right : w*0.36;
  const iso = w/2 - (cr + (w-cr)*0.42);
  const hzs = Math.max(0, 1-Math.min(1, cur*1.5));
  const side = (w < 1320 ? 0.22 - 0.025*hzs : 0.17 + (w >= 1500 ? 0.03 : 0)*hzs);   // with no cards behind the text, keep the model clear of it at in-between widths
  if(w>900) camera.setViewOffset(w,h,-w*side*(1-xa) + iso*xa,0,w,h); else camera.setViewOffset(w,h,0,h*0.2,w,h);
  // on the opening screen, pull the model back a touch so it sits clear of the title and the mode bar
  // on the opening screen the model is shown a little larger, and nudged right to fill the space beside the title
  const hz = Math.max(0, 1-Math.min(1, cur*1.5));
  const grow = w>900 ? Math.max(0.04, Math.min(0.16, (w-1150)/2400)) : 0.06;   // wider screens have more room to fill
  camera.zoom = (1 - (w>900 ? 0.2 : 0.08)*xa) * (1 + grow*hz);
  camera.updateProjectionMatrix();
}
function resize(){
  const w = innerWidth, h = innerHeight; renderer.setSize(w,h,false);
  camera.aspect = w/h; camera.fov = w<600 ? 52 : w<900 ? 44 : 34;
  frameView();
  K[K.length-1] = w>900 ? LAST.wide : LAST.narrow;
}
function applyTheme(){
  const dark = getComputedStyle(document.body).color.match(/\d+/g).slice(0,3).reduce((s,v)=>s+ +v,0) > 380;
  shadowCatcher.material.opacity = dark ? .4 : .11; contact.material.opacity = dark ? .55 : .32;
  ringMat.color.set(dark ? 0xc4d9e6 : 0x4f6a7a); ring2.material.color.copy(ringMat.color);
}
addEventListener('resize', resize); resize(); applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
pose(0); requestAnimationFrame(frame);
