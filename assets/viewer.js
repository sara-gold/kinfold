import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const stage = document.getElementById('stage');
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
try { await Promise.race([document.fonts.load('800 96px Nunito'), new Promise(r=>setTimeout(r,1500))]); } catch(e) {}

// ---------- renderer / nap-time light ----------
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);
window.kinfoldGL = true;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(34,1,0.05,50);
camera.up.set(0,0,1); camera.position.set(2.05,-2.4,1.3);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0,0,0.42); controls.enableDamping = true; controls.minDistance = 1; controls.maxDistance = 6;
controls.maxPolarAngle = Math.PI*0.49;
const key = new THREE.DirectionalLight(0xfff1e4,1.05);
key.position.set(1.6,-1.3,3.6); key.castShadow = true; key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-1.7,right:1.7,top:1.7,bottom:-1.7,near:.5,far:8});
key.shadow.bias = -0.0002; key.shadow.normalBias = 0.025;
const fill = new THREE.DirectionalLight(0xfff8f0,0.35); fill.position.set(-2.5,1.5,1.6);
scene.add(key, fill, new THREE.HemisphereLight(0xfff7ee,0xd5c1a6,1.05));
const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(10,10), new THREE.ShadowMaterial({opacity:.11, color:0x4a3626}));
shadowCatcher.position.z = 0.006; shadowCatcher.receiveShadow = true; scene.add(shadowCatcher);

// ---------- procedural textures (fabric, quilting, knit, wood, rattan, wordmark) ----------
let seed = 7; const rnd = ()=>{ seed = (seed*16807)%2147483647; return seed/2147483647; };
function canvasTex(size, draw, {repeat=[1,1], srgb=true, h=size}={}){
  const c = document.createElement('canvas'); c.width = size; c.height = h; const g = c.getContext('2d'); draw(g,size,h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  if(srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const linenDraw = (g,s)=>{ g.fillStyle='#f4f4f4'; g.fillRect(0,0,s,s);
  for(let i=0;i<s;i+=2){ const v=222+rnd()*33|0; g.fillStyle=`rgba(${v},${v},${v},.55)`; g.fillRect(0,i,s,1.2); }
  for(let i=0;i<s;i+=2){ const v=215+rnd()*40|0; g.fillStyle=`rgba(${v},${v},${v},.45)`; g.fillRect(i,0,1.2,s); }
  for(let k=0;k<900;k++){ const v=200+rnd()*55|0; g.fillStyle=`rgba(${v},${v},${v},.5)`; g.fillRect(rnd()*s,rnd()*s,2+rnd()*8,1); } };
const linen = canvasTex(256, linenDraw, {repeat:[5,3]});
const linenBump = canvasTex(256, linenDraw, {repeat:[5,3], srgb:false});
const quiltDraw = (g,s)=>{ g.fillStyle='#ffffff'; g.fillRect(0,0,s,s);
  const grad = g.createRadialGradient(s/2,s/2,4,s/2,s/2,s*.55); grad.addColorStop(0,'#ffffff'); grad.addColorStop(1,'#d9d9d9');
  g.fillStyle = grad; g.fillRect(0,0,s,s);
  g.strokeStyle='#a9a9a9'; g.lineWidth=5; g.shadowColor='#9a9a9a'; g.shadowBlur=10;
  g.beginPath(); g.moveTo(0,0); g.lineTo(s,s); g.moveTo(s,0); g.lineTo(0,s); g.stroke();
  g.shadowBlur=0; g.fillStyle='#f6f2ec'; for(let k=0;k<s*1.42;k+=10){ const p=k/1.414; g.fillRect(p-1.5,p-1.5,3,3); g.fillRect(s-p-1.5,p-1.5,3,3); } };
const quilt = canvasTex(256, quiltDraw, {repeat:[4,2]});
const quiltBump = canvasTex(256, quiltDraw, {repeat:[4,2], srgb:false});
const boucleDraw = (g,s)=>{ g.fillStyle='#f2f2f2'; g.fillRect(0,0,s,s);
  for(let k=0;k<2600;k++){ const v=205+rnd()*50|0; g.strokeStyle=`rgb(${v},${v},${v})`; g.lineWidth=1.4+rnd()*1.4;
    g.beginPath(); g.arc(rnd()*s,rnd()*s,1.5+rnd()*3.2,0,Math.PI*2); g.stroke(); } };
const boucle = canvasTex(256, boucleDraw, {repeat:[6,2]});
const boucleBump = canvasTex(256, boucleDraw, {repeat:[6,2], srgb:false});
const knitDraw = (g,s)=>{ g.fillStyle='#ebebeb'; g.fillRect(0,0,s,s);
  const cw = s/4;
  for(let c=0;c<4;c++){ const x0=c*cw;
    for(let y=0;y<s;y+=8){ g.fillStyle='#d9d9d9'; g.fillRect(x0+2,y,5,5); g.fillRect(x0+cw-7,y+4,5,5); }
    for(const ph of [0,Math.PI]){ for(let y=-4;y<s+4;y+=3){ const x=x0+cw/2+Math.sin(y/s*Math.PI*4+ph)*cw*.22;
      const lit = Math.cos(y/s*Math.PI*4+ph)>0; g.fillStyle = lit ? '#ffffff' : '#f1f1f1'; g.beginPath(); g.ellipse(x,y,8,4.5,0,0,Math.PI*2); g.fill(); } } } };
const knit = canvasTex(256, knitDraw, {repeat:[3,2]});
const knitBump = canvasTex(256, knitDraw, {repeat:[3,2], srgb:false});
const woodDraw = (g,s)=>{ g.fillStyle='#e6cfaa'; g.fillRect(0,0,s,s);
  for(let k=0;k<70;k++){ const y=rnd()*s, a=.08+rnd()*.18; g.strokeStyle=`rgba(176,132,84,${a})`; g.lineWidth=.6+rnd()*1.8;
    g.beginPath(); for(let x=0;x<=s;x+=8){ const yy=y+Math.sin(x/s*Math.PI*2*(1+k%3)+k)*3; x?g.lineTo(x,yy):g.moveTo(x,yy); } g.stroke(); } };
const wood = canvasTex(256, woodDraw, {repeat:[1,1]});
const rattanDraw = (g,s)=>{ g.fillStyle='#8f6e48'; g.fillRect(0,0,s,s); const n=8, c=s/n;
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const hz=(i+j)%2===0, x=i*c, y=j*c;
    const gr = hz ? g.createLinearGradient(x,y,x,y+c) : g.createLinearGradient(x,y,x+c,y);
    gr.addColorStop(0,'#c9a676'); gr.addColorStop(.5,'#ecd3a8'); gr.addColorStop(1,'#c09a68'); g.fillStyle=gr;
    g.beginPath(); g.roundRect(x+2,y+2,c-4,c-4,8); g.fill(); } };
const rattan = canvasTex(256, rattanDraw, {repeat:[4,3]});
const plankDraw = (g,s)=>{ const n=5, w=s/n; for(let i=0;i<n;i++){ const v=rnd()*16; g.fillStyle=`rgb(${232-v},${217-v},${193-v})`; g.fillRect(i*w,0,w,s);
  for(let k=0;k<26;k++){ const x=i*w+rnd()*w; g.strokeStyle=`rgba(170,135,95,${.05+rnd()*.12})`; g.lineWidth=.6+rnd()*1.2; g.beginPath(); g.moveTo(x,0); g.bezierCurveTo(x+rnd()*6-3,s*.3,x+rnd()*6-3,s*.7,x,s); g.stroke(); }
  g.fillStyle='rgba(150,118,84,.3)'; g.fillRect(i*w,0,1.2,s); if(i%2) g.fillRect(i*w,rnd()*s,w,1.2); } };
const planks = canvasTex(512, plankDraw, {repeat:[11,4]});
const fadeAlpha = canvasTex(256,(g,s)=>{ const gr=g.createRadialGradient(s/2,s/2,s*.08,s/2,s/2,s*.5); gr.addColorStop(0,'#fff'); gr.addColorStop(.55,'#fff'); gr.addColorStop(1,'#000'); g.fillStyle=gr; g.fillRect(0,0,s,s); },{srgb:false});
fadeAlpha.wrapS = fadeAlpha.wrapT = THREE.ClampToEdgeWrapping;
const blob = canvasTex(256,(g,s)=>{ const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2); gr.addColorStop(0,'#aaa'); gr.addColorStop(.5,'#555'); gr.addColorStop(1,'#000'); g.fillStyle=gr; g.fillRect(0,0,s,s); },{srgb:false});
const meshAlpha = canvasTex(128,(g,s)=>{ g.fillStyle='#fff'; g.fillRect(0,0,s,s); g.fillStyle='#262626';
  for(let y=0;y<s;y+=8) for(let x=(y/8%2)*4;x<s;x+=8){ g.beginPath(); g.arc(x,y,2.7,0,Math.PI*2); g.fill(); } },{repeat:[6,4], srgb:false});
const logoDraw = (g,w,h)=>{ g.fillStyle='#000'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.font='800 96px Nunito, "Arial Rounded MT Bold", sans-serif';
  g.textAlign='center'; g.textBaseline='middle'; g.fillText('kinfold',w/2,h/2+4); };
const logo = canvasTex(512, logoDraw, {h:128, srgb:false}); logo.wrapS = logo.wrapT = THREE.ClampToEdgeWrapping;
const grainDraw = (g,s)=>{ g.fillStyle='#e8e8e8'; g.fillRect(0,0,s,s); for(let k=0;k<4000;k++){ const v=200+rnd()*55|0; g.fillStyle=`rgb(${v},${v},${v})`; g.fillRect(rnd()*s,rnd()*s,1.5,1.5); } };
const leatherBump = canvasTex(128, grainDraw, {repeat:[4,2], srgb:false});

// ---------- materials, by role so colorways can retint ----------
const roles = {};
function M(role, opts){ const m = new THREE.MeshPhysicalMaterial({envMapIntensity:.65, ...opts}); (roles[role] ||= []).push(m); return m; }
const P = {
  frame:   () => M('frame',  {color:'#d8c7b0',metalness:.18,roughness:.56,clearcoat:.2,clearcoatRoughness:.65}),
  shell:   () => M('shell',  {color:'#f1ebe2',roughness:.8,sheen:.5,sheenRoughness:.8,sheenColor:new THREE.Color('#ffffff')}),
  pebble:  () => M('accent', {color:'#c7dbe7',roughness:.75,sheen:.4,sheenColor:new THREE.Color('#ffffff')}),
  tire:    () => M('tire',   {color:'#8f8279',roughness:.92}),
  leather: () => M('leather',{color:'#c49a72',roughness:.55,sheen:.35,sheenColor:new THREE.Color('#ffe9d2'),clearcoat:.12,clearcoatRoughness:.6,bumpMap:leatherBump,bumpScale:.6}),
  wood:    () => M('wood',   {color:'#ffffff',map:wood,roughness:.6,clearcoat:.25,clearcoatRoughness:.55}),
  body:    () => M('body',   {color:'#e9dfd1',map:linen,bumpMap:linenBump,bumpScale:1.2,roughness:1,sheen:1,sheenRoughness:.6,sheenColor:new THREE.Color('#fff6ea')}),
  accent:  () => M('accent', {color:'#c7dbe7',map:linen,bumpMap:linenBump,bumpScale:1,roughness:1,sheen:1,sheenRoughness:.55,sheenColor:new THREE.Color('#fff4ef')}),
  lining:  () => M('accent', {color:'#c7dbe7',map:linen,roughness:1,sheen:.8,sheenColor:new THREE.Color('#fff4ef'),side:THREE.BackSide}),
  liner:   () => M('liner',  {color:'#f4ede3',map:boucle,bumpMap:boucleBump,bumpScale:2,roughness:1,sheen:1,sheenRoughness:.8,sheenColor:new THREE.Color('#ffffff'),side:THREE.BackSide}),
  mattress:() => M('liner',  {color:'#f4ede3',map:quilt,bumpMap:quiltBump,bumpScale:3,roughness:1,sheen:.8,sheenColor:new THREE.Color('#ffffff')}),
  pillow:  () => M('liner',  {color:'#f4ede3',map:boucle,bumpMap:boucleBump,bumpScale:2,roughness:1,sheen:1,sheenColor:new THREE.Color('#ffffff')}),
  knit:    () => M('knit',   {color:'#efd9d2',map:knit,bumpMap:knitBump,bumpScale:4,roughness:1,sheen:1,sheenRoughness:.6,sheenColor:new THREE.Color('#ffffff'),side:THREE.DoubleSide}),
  rattan:  () => M('rattan', {color:'#ffffff',map:rattan,bumpMap:rattan,bumpScale:2,roughness:.8}),
  trim:    () => M('accent', {color:'#c7dbe7',roughness:.72,sheen:.6,sheenRoughness:.7,sheenColor:new THREE.Color('#ffffff')}),
  glow:    () => M('glow',   {color:'#fff6ea',emissive:'#ffe4c4',emissiveIntensity:1.1,roughness:.4}),
  mesh:    () => M('mesh',   {color:'#cfc2b4',alphaMap:meshAlpha,transparent:true,roughness:1,side:THREE.DoubleSide,depthWrite:false}),
  emboss:  () => M('emboss', {color:'#ddd1c1',alphaMap:logo,bumpMap:logo,bumpScale:3,transparent:true,roughness:1,sheen:.8,sheenColor:new THREE.Color('#fff6ea'),polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}),
  felt:    c  => M('felt',   {color:c,roughness:1,sheen:1,sheenRoughness:.5,sheenColor:new THREE.Color('#ffffff')}),
};
const COLORWAYS = [
  {name:'Oat & Sky',         frame:'#d8c7b0', body:'#e9dfd1', accent:'#c7dbe7', tire:'#8f8279', leather:'#c49a72'},
  {name:'Sand & Sage',       frame:'#cdb99c', body:'#e3d7c3', accent:'#c4cfb4', tire:'#7d6e63', leather:'#b88a62'},
  {name:'Bone & Eucalyptus', frame:'#e3dace', body:'#f0ebe3', accent:'#c2d4cc', tire:'#9a8f87', leather:'#d6b896'},
  {name:'Mushroom & Lilac',  frame:'#bcae9f', body:'#d9cec2', accent:'#d6cadd', tire:'#75675e', leather:'#a98466'},
  {name:'Biscuit & Butter',  frame:'#d4bd9c', body:'#eadabf', accent:'#efe0ae', tire:'#8a786a', leather:'#c08f5f'},
];
const tint = (hex, toward, k) => new THREE.Color(hex).lerp(new THREE.Color(toward), k);
function setColorway(i){
  const c = COLORWAYS[i];
  const set = (r,col)=>roles[r]?.forEach(m=>m.color.copy(col));
  set('frame',new THREE.Color(c.frame)); set('body',new THREE.Color(c.body)); set('accent',new THREE.Color(c.accent));
  set('tire',new THREE.Color(c.tire)); set('leather',new THREE.Color(c.leather));
  set('shell',tint(c.body,'#ffffff',.45)); set('knit',tint(c.accent,'#f7f1e8',.5)); set('emboss',tint(c.body,'#8a7465',.1));
  [...document.querySelectorAll('.chip')].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  document.getElementById('chipname').textContent = c.name;
}

// ---------- geometry helpers ----------
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
function mesh(geo, mat){ const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function tubeFrom(points, r, mat, seg, closed=false){ return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,closed,'centripetal'), seg||points.length*2, r, 20, closed), mat); }
function path(pts, r, mat, seg=60){ return tubeFrom(pts.map(p=>V(...p)), r, mat, seg); }
function orient(m,A,B){ const d=B.clone().sub(A); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0,1,0), d.normalize()); return m; }
function rod(a,b,r,mat){ const A=V(...a),B=V(...b); return orient(mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),24), mat),A,B); }
function capsule(a,b,r,mat){ const A=V(...a),B=V(...b); return orient(mesh(new THREE.CapsuleGeometry(r,Math.max(A.distanceTo(B),.001),8,24), mat),A,B); }
function rbox(sx,sy,sz,r,pos,mat){ const m = mesh(new RoundedBoxGeometry(sx,sy,sz,5,r), mat); m.position.set(...pos); return m; }
function disc(r,th,pos,mat){ const m = mesh(new THREE.CylinderGeometry(r,r,th,48), mat); m.position.set(...pos); return m; }
function ball(r,pos,mat){ const m = mesh(new THREE.SphereGeometry(r,32,20), mat); m.position.set(...pos); return m; }
function pebble(sx,sy,sz,pos,mat){ const m = ball(1,pos,mat); m.scale.set(sx,sy,sz); return m; }
// thick pebble-smooth sleeve over part of a frame tube: swells in the middle, rounds closed at both ends
function sleeve(pts, t0, t1, rMax, mat, n=0.28){
  const base = new THREE.CatmullRomCurve3(pts,false,'centripetal'), sub=[];
  for(let k=0;k<=24;k++) sub.push(base.getPointAt(t0+(t1-t0)*k/24));
  const c = new THREE.CatmullRomCurve3(sub,false,'centripetal'), TS=64, RS=28, geo = new THREE.TubeGeometry(c,TS,1,RS,false);
  const pa = geo.attributes.position, C=new THREE.Vector3(), Q=new THREE.Vector3();
  for(let i=0;i<=TS;i++){ c.getPointAt(i/TS,C); const r = rMax*Math.max(0.03,Math.pow(Math.sin(Math.PI*i/TS),n));
    for(let j=0;j<=RS;j++){ const k=i*(RS+1)+j; Q.fromBufferAttribute(pa,k).sub(C).multiplyScalar(r).add(C); pa.setXYZ(k,Q.x,Q.y,Q.z); } }
  geo.computeVertexNormals(); return mesh(geo,mat);
}
const sq = (v,n)=>Math.sign(v)*Math.pow(Math.abs(v),n);
// flat webbing: a w×t rectangle swept along a curve, lying on a surface whose normal is N
function strap(pts, w, t, mat, N=[0,0,1], n=48){
  const c = new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal'), Nv = V(...N), pos=[], uv=[], idx=[];
  const ring = [];
  for(let i=0;i<=n;i++){ const p = c.getPointAt(i/n), T = c.getTangentAt(i/n), B = T.clone().cross(Nv).normalize(), Nn = B.clone().cross(T).normalize();
    const a = B.clone().multiplyScalar(w/2), b = Nn.clone().multiplyScalar(t/2);
    ring.push([p.clone().add(a).add(b), p.clone().sub(a).add(b), p.clone().sub(a).sub(b), p.clone().add(a).sub(b)]); }
  for(let k=0;k<4;k++){ const base = pos.length/3;
    for(let i=0;i<=n;i++){ const A = ring[i][k], B2 = ring[i][(k+1)%4]; pos.push(A.x,A.y,A.z, B2.x,B2.y,B2.z); uv.push(i/n*4,0, i/n*4,1); }
    for(let i=0;i<n;i++){ const q = base+i*2; idx.push(q,q+2,q+1, q+1,q+2,q+3); } }
  const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals(); return mesh(g, mat);
}

// chunky friendly wheel: fat rounded tyre, soft hub cap flush with the tyre wall, no spokes
function wheel(R, w){
  const g = new THREE.Group(), t = w*0.5;
  const tire = mesh(new THREE.TorusGeometry(R-t, t, 28, 80), P.tire()); tire.rotation.x = Math.PI/2; tire.scale.z = 1.06; g.add(tire);
  g.add(disc(R-t*1.5, t*1.3, [0,0,0], P.shell()));
  const cap = ball(R-t*1.55,[0,0,0],P.shell()); cap.scale.y = (t*0.98)/(R-t*1.55); g.add(cap);
  const dot = ball(R*0.12,[0,0,0],P.wood()); dot.scale.y = (t*1.02)/(R*0.12); g.add(dot);
  return g;
}
function swivelWheel(R, at){
  const g = new THREE.Group(), [x,y,z] = at, cz = R;
  g.add(pebble(0.03,0.04,0.026,[x,y,z],P.shell()));
  for(const s of [-1,1]) g.add(capsule([x,y+s*0.031,z-0.01],[x-0.012,y+s*0.031,cz],0.0075,P.frame()));
  const w = wheel(R,0.042); w.position.set(x-0.012,y,cz); g.add(w);
  return g;
}

// ---------- Kinfold frame: dimensions from P00036 ----------
const HUB = 0.40, WB = 0.4665, TRK = 0.332, GRIP_Z = 0.841, YS = 0.27, TR = 0.017;
const rear = new THREE.Group(), front = new THREE.Group(), cot = new THREE.Group();
scene.add(rear, front, cot);

// one continuous pebble-smooth side line per side: front wheel -> hub -> handle -> grip. Split at the hub.
for(const s of [-1,1]){
  const line = new THREE.CatmullRomCurve3([
    V(WB,s*0.305,0.215), V(0.32,s*0.285,0.278), V(0,s*YS,HUB), V(-0.2,s*YS,0.505),
    V(-0.335,s*YS,0.645), V(-0.405,s*YS,0.775), V(-0.432,s*YS,0.828), V(-0.47,s*YS,GRIP_Z), V(-0.535,s*YS,GRIP_Z)
  ], false, 'centripetal');
  const pts = line.getSpacedPoints(240);
  let hi = 0; pts.forEach((p,i)=>{ if(Math.abs(p.x) < Math.abs(pts[hi].x)) hi = i; });
  front.add(tubeFrom(pts.slice(0,hi+1), TR, P.frame(), 120));
  front.add(sleeve(pts.slice(0,hi+1),0.16,0.8,0.029,P.shell()));
  const upper = pts.slice(hi).filter(p=>p.x > -0.455);
  rear.add(tubeFrom(upper, TR, P.frame(), 160));
  // cushioned vegan-leather grip, stitched ends, beech end knob; grip sensing sits under the leather
  rear.add(capsule([-0.468,s*YS,GRIP_Z],[-0.53,s*YS,GRIP_Z],0.025,P.leather()));
  for(const x of [-0.466,-0.532]){ const st = mesh(new THREE.TorusGeometry(0.0247,0.0015,8,40), P.shell()); st.rotation.y = Math.PI/2; st.position.set(x,s*YS,GRIP_Z); rear.add(st); }
  rear.add(pebble(0.016,0.027,0.027,[-0.556,s*YS,GRIP_Z],P.wood()));
  // soft paddle brake under each hand
  rear.add(path([[-0.452,s*YS,GRIP_Z-0.022],[-0.49,s*YS,GRIP_Z-0.046],[-0.532,s*YS,GRIP_Z-0.042]],0.0075,P.shell(),24));
  // rear leg
  const legPts = [[0,s*YS,HUB],[-0.25,s*0.282,0.26],[-WB,s*0.296,0.11]];
  rear.add(path(legPts,TR,P.frame()));
  rear.add(sleeve(legPts.map(p=>V(...p)),0.16,0.7,0.031,P.shell()));
  const w = wheel(0.11,0.056); w.position.set(-WB,s*TRK,0.11); rear.add(w);
  rear.add(rod([-WB,s*0.296,0.11],[-WB,s*(TRK-0.02),0.11],0.013,P.frame()));
  // blended hub knuckle with a pebble release button
  rear.add(pebble(0.036,0.03,0.036,[0,s*YS,HUB],P.frame()));
  rear.add(pebble(0.05,0.016,0.05,[0,s*(YS+0.024),HUB],P.shell()));
  rear.add(pebble(0.017,0.006,0.017,[0,s*(YS+0.039),HUB],P.trim()));
  // front wheel
  front.add(swivelWheel(0.095,[WB,s*TRK,0.215]));
  front.add(rod([WB,s*0.305,0.215],[WB,s*(TRK-0.012),0.215],0.013,P.frame()));
}
// cross-braces
const rearBrace = path([[-0.33,-0.287,0.2],[-0.33,0,0.215],[-0.33,0.287,0.2]],0.014,P.frame(),30); rear.add(rearBrace);
rearBrace.add(sleeve([V(-0.33,-0.287,0.2),V(-0.33,0,0.215),V(-0.33,0.287,0.2)],0.12,0.88,0.026,P.trim()));
front.add(path([[0.3,-0.284,0.285],[0.315,0,0.29],[0.3,0.284,0.285]],0.014,P.frame(),30));
front.add(sleeve([V(0.3,-0.284,0.285),V(0.315,0,0.29),V(0.3,0.284,0.285)],0.12,0.88,0.025,P.trim()));
// battery and main controller: protected enclosure low under the carrycot, toward the front, hanging from the front cross-brace
const BATT=[0.255,0,0.238], BATT_W=0.2;
front.add(rbox(0.075,BATT_W,0.05,0.018,BATT,P.shell()));
front.add(rbox(0.004,0.05,0.008,0.003,[BATT[0]+0.038,0,BATT[2]+0.008],P.glow()));
// obstacle sensor hidden in a pebble housing with a warm pinhole glow
front.add(pebble(0.026,0.066,0.026,[0.334,0,0.3],P.shell()));
front.add(pebble(0.003,0.028,0.004,[0.36,0,0.303],P.glow()));
// handlebar cross bar with a pebble control pod
rear.add(rod([-0.44,-YS,GRIP_Z-0.004],[-0.44,YS,GRIP_Z-0.004],0.013,P.frame()));
rear.add(pebble(0.032,0.062,0.02,[-0.44,0,GRIP_Z+0.006],P.shell()));
for(const s of [-1,1]) rear.add(pebble(0.011,0.013,0.005,[-0.442,s*0.024,GRIP_Z+0.023],P.pebble()));
rear.add(ball(0.0045,[-0.442,0,GRIP_Z+0.025],P.glow()));
// woven rattan basket under the seat, leather rim and straps
const bag = new THREE.Group();
bag.add(rbox(0.24,0.40,0.14,0.058,[-0.17,0,0.40],P.rattan()));
{ const pts=[]; for(let k=0;k<64;k++){ const a=k/64*Math.PI*2; pts.push(V(-0.17+sq(Math.cos(a),.35)*0.108, sq(Math.sin(a),.35)*0.188, 0.468)); }
  bag.add(tubeFrom(pts,0.008,P.leather(),140,true)); }
for(const s of [-1,1]) bag.add(path([[-0.24,s*0.19,0.47],[-0.21,s*0.235,0.51],[-0.17,s*YS,0.51]],0.0065,P.leather(),14));
for(const s of [-1,1]) bag.add(path([[-0.10,s*0.19,0.47],[-0.13,s*0.235,0.51],[-0.17,s*YS,0.51]],0.0065,P.leather(),14));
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

// ---------- carrycot: a deep cocooning pod ----------
const COT_X = 0.04, COT_W = 0.38, COT_B = 0.555, COT_H = 0.165, RIM = COT_B+COT_H;
const PHX = 0.32, PHY = 0.18, PBZ = 0.09, FL = 1.04;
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
// puffy padded rim with soft piping
const rimPts = (dx=0,z=RIM)=>{ const pts=[]; for(let k=0;k<96;k++){ const a=k/96*Math.PI*2;
  pts.push(V(COT_X+sq(Math.cos(a),.5)*(PHX*FL+dx), sq(Math.sin(a),.5)*(PHY*FL+dx), z)); } return pts; };
cot.add(tubeFrom(rimPts(), 0.023, P.accent(), 220, true));
cot.add(tubeFrom(rimPts(0.022,RIM-0.002), 0.0035, P.shell(), 220, true));
// quilted mattress and a little rounded pillow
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
  backExtras.add(rbox(0.008,0.034,0.006,0.002,[0.178,s*0.048,0.019],P.tire()));                              // harness slot
  backExtras.add(strap([[0.178,s*0.048,0.022],[0.13,s*0.05,0.024],[0.07,s*0.042,0.024],[0.012,s*0.034,0.024]],WEB,WT,P.leather()));   // shoulder strap
  backExtras.add(rbox(0.07,0.036,0.012,0.006,[0.135,s*0.05,0.03],P.body()));                                 // shoulder pad
  seatExtras.add(strap([[COT_X+0.032,s*0.034,COT_B+0.112],[COT_X-0.01,s*0.03,COT_B+0.106],[COT_X-0.06,s*0.022,COT_B+0.107],[COT_X-0.088,s*0.014,COT_B+0.108]],WEB,WT,P.leather()));   // shoulder strap down to the buckle
  seatExtras.add(strap([[COT_X+0.008,s*0.128,COT_B+0.1],[COT_X-0.035,s*0.085,COT_B+0.1],[COT_X-0.075,s*0.04,COT_B+0.101],[COT_X-0.092,s*0.018,COT_B+0.102]],WEB,WT,P.leather()));  // lap strap
  seatExtras.add(rbox(0.016,0.014,0.004,0.002,[COT_X-0.09,s*0.016,COT_B+0.108],P.frame()));                 // buckle tongue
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
// tone-on-tone embossed wordmark on the near side
{ const lg = mesh(new THREE.PlaneGeometry(0.15,0.0375), P.emboss()); lg.castShadow = false;
  lg.rotation.x = Math.PI/2; lg.position.set(COT_X-0.17,-0.1845,COT_B+0.118); cot.add(lg); }
// mount arms from the hubs to the pod
for(const s of [-1,1]){ cot.add(path([[0,s*(YS-0.03),HUB+0.02],[0.01,s*0.2,COT_B-0.02],[0.02,s*0.15,COT_B+0.03]],0.013,P.frame(),18));
  cot.add(pebble(0.03,0.022,0.012,[0.02,s*0.15,COT_B+0.032],P.shell())); }
// cable-knit blanket draped over the near rim
{ const prof = new THREE.CatmullRomCurve3([[0.13,0.6595],[0.04,0.664],[-0.06,0.672],[-0.13,0.69],[-0.165,RIM+0.012],[-0.193,RIM+0.029],[-0.217,RIM+0.012],[-0.222,RIM-0.04],[-0.212,RIM-0.10],[-0.204,RIM-0.118]].map(([y,z])=>V(0,y,z)),false,'centripetal');
  const NX=36, NP=60, X0=COT_X-0.23, X1=COT_X+0.03, pos=[], uv=[], idx=[];
  const pp = prof.getSpacedPoints(NP);
  for(let i=0;i<=NX;i++){ const fx=i/NX, x=X0+(X1-X0)*fx;
    for(let j=0;j<=NP;j++){ const p=pp[j], f=j/NP, hang=Math.max(0,(f-0.55)/0.45);
      const wav = Math.sin(fx*Math.PI*5)*0.007*hang, end = Math.sin(fx*Math.PI)*0.012*hang*hang;
      pos.push(x, p.y - wav, p.z + end*.6 + (Math.sin(fx*Math.PI*3+1)*0.002)); uv.push(fx*2.2, f*3.2); } }
  for(let i=0;i<NX;i++) for(let j=0;j<NP;j++){ const a=i*(NP+1)+j; idx.push(a,a+NP+1,a+1, a+1,a+NP+1,a+NP+2); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.computeVertexNormals(); blanket = mesh(g,P.knit()); cot.add(blanket); }
// wooden bumper bar with leather clips and a felt rainbow
cot.add(path([[COT_X-0.27,-0.19,RIM+0.012],[COT_X-0.275,-0.1,RIM+0.06],[COT_X-0.28,0,RIM+0.074],[COT_X-0.275,0.1,RIM+0.06],[COT_X-0.27,0.19,RIM+0.012]],0.011,P.wood(),60));
for(const s of [-1,1]) cot.add(rbox(0.04,0.03,0.05,0.013,[COT_X-0.27,s*0.19,RIM+0.006],P.leather()));
{ const RX = COT_X-0.28, top = RIM+0.063, rb = new THREE.Group();
  rb.add(rod([RX,0,top],[RX,0,top-0.026],0.0016,P.shell()));
  [['#bcd2e2',0.042],['#eadba6',0.031],['#b9c6a8',0.02]].forEach(([c,r])=>{
    const geo = new THREE.TorusGeometry(r,0.0055,14,40,Math.PI).rotateX(Math.PI/2).rotateZ(Math.PI/2);
    const m = mesh(geo,P.felt(c)); m.position.set(RX,0,top-0.076); rb.add(m); });
  cot.add(rb); }
// soft canopy: gentle arch, scalloped edge with piping, padded pleats and a peekaboo mesh window
const SCAL = 0.1, NSC = 7;
const al0 = th => -SCAL*Math.pow(Math.abs(Math.sin(NSC*th)),0.7);
function hoodGeo(rx,ry,rz,o={}){
  const {scal=true, a0=0, a1=Math.PI/2*0.98, t0=0, t1=Math.PI, U=96, A=26} = o;
  const g = new THREE.BufferGeometry(), pos=[], uv=[], idx=[];
  for(let a=0;a<=A;a++) for(let u=0;u<=U;u++){
    const th=t0+(t1-t0)*u/U, s=scal?al0(th):a0, al=s+(a1-s)*a/A;
    pos.push(-Math.sin(al)*rx, Math.cos(th)*ry*Math.cos(al), Math.sin(th)*rz*Math.cos(al)); uv.push(u/U*4, a/A*2.4);
  }
  for(let a=0;a<A;a++) for(let u=0;u<U;u++){ const i=a*(U+1)+u; idx.push(i,i+U+1,i+1, i+1,i+U+1,i+U+2); }
  g.setIndex(idx); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals(); return g;
}
const HRX=0.29, HRY=0.2, HRZ=0.24;
const hp = (al,th,k=1)=>V(-Math.sin(al)*HRX*k, Math.cos(th)*HRY*k*Math.cos(al), Math.sin(th)*HRZ*k*Math.cos(al));
const hood = new THREE.Group(); hood.position.set(COT_X+0.06,0,RIM-0.004); hood.rotation.z = Math.PI;   // canopy at the front: the baby faces the grandparent
hood.add(mesh(hoodGeo(HRX,HRY,HRZ), P.body()));
hood.add(mesh(hoodGeo(HRX*0.992,HRY*0.99,HRZ*0.99), P.lining()));
{ const pts=[]; for(let u=0;u<=160;u++){ const th=u/160*Math.PI; pts.push(hp(al0(th),th,1.0)); }
  hood.add(tubeFrom(pts,0.0065,P.accent(),320)); }
for(const al of [0.42,0.82]){ const pts=[]; for(let u=0;u<=40;u++){ const th=u/40*Math.PI; pts.push(hp(al,th,1.004)); } hood.add(tubeFrom(pts,0.006,P.body(),80)); }
{ const W={a0:1.02,a1:1.38,t0:Math.PI*0.36,t1:Math.PI*0.64};
  hood.add(mesh(hoodGeo(HRX*1.006,HRY*1.006,HRZ*1.006,{scal:false,...W,U:30,A:12}), P.mesh()));
  const b=[]; for(let k=0;k<=20;k++) b.push(hp(W.a0,W.t0+(W.t1-W.t0)*k/20,1.008)); for(let k=1;k<=10;k++) b.push(hp(W.a0+(W.a1-W.a0)*k/10,W.t1,1.008));
  for(let k=1;k<=20;k++) b.push(hp(W.a1,W.t1-(W.t1-W.t0)*k/20,1.008)); for(let k=1;k<10;k++) b.push(hp(W.a1-(W.a1-W.a0)*k/10,W.t0,1.008));
  hood.add(tubeFrom(b,0.0045,P.accent(),160,true)); }
for(const s of [-1,1]) hood.add(pebble(0.017,0.006,0.017,[-0.05,s*(HRY*Math.cos(0.17)+0.004),0.012],P.shell()));
cot.add(hood);


// ---------- walk-inside parts ----------
const EXT = 0.0995;  // half of (113.2 - 93.3) cm: indoor -> outdoor wheelbase
const legAng = (dx,dz)=>Math.atan2(dz,dx);
// toddler grip: folds back under the carrycot, flips up from the front brace
const TG_ARM = [-0.06,0.21];
const tGrip = new THREE.Group(); tGrip.position.set(0.30,0,0.285);
for(const s of [-1,1]) tGrip.add(capsule([0,s*0.255,0],[TG_ARM[0],s*0.245,TG_ARM[1]],0.012,P.frame()));
tGrip.add(capsule([TG_ARM[0],-0.245,TG_ARM[1]],[TG_ARM[0],0.245,TG_ARM[1]],0.011,P.frame()));
tGrip.add(capsule([TG_ARM[0],-0.13,TG_ARM[1]],[TG_ARM[0],0.13,TG_ARM[1]],0.021,P.leather()));
for(const s of [-1,1]) tGrip.add(pebble(0.024,0.014,0.024,[TG_ARM[0],s*0.158,TG_ARM[1]],P.wood()));
front.add(tGrip);
const TG_FOLD = legAng(...TG_ARM) - legAng(-0.3,0.115);
// toddler-zone sensor under the handlebar, in a pebble housing
rear.add(pebble(0.02,0.036,0.015,[-0.425,0,GRIP_Z-0.03],P.shell()));
rear.add(ball(0.0038,[-0.408,0,GRIP_Z-0.036],P.glow()));
// telescoping sleeves at the hubs, wrapped in soft collars
const unitX = (r,seg=24)=>new THREE.CylinderGeometry(r,r,1,seg).rotateZ(-Math.PI/2).translate(0.5,0,0);
const sleeves = new THREE.Group(); scene.add(sleeves);
const SL = [-1,1].map(s=>{ const g=new THREE.Group(); sleeves.add(g);
  const inner = mesh(unitX(0.0135), P.frame()); g.add(inner);
  const ring = mesh(new THREE.TorusGeometry(0.019,0.006,12,36).rotateY(Math.PI/2), P.shell()); g.add(ring);
  return {s,g,inner,ring}; });
function placeSleeves(){
  for(const r of SL){ const a = V(0,r.s*YS,HUB).add(rear.position), b = V(0,r.s*YS,HUB).add(front.position);
    r.g.position.copy(a); r.inner.scale.x = Math.max(b.x-a.x,0.001); r.ring.position.x = Math.max(b.x-a.x,0.001)/2; }
}
// sensor field and footprints, shown at the end, in a soft light blue
const fieldMat = new THREE.MeshBasicMaterial({color:0xb7d1e3,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
const apex = V(-0.425-EXT,0,GRIP_Z-0.03), aim = V(0.13,0,0.06), fdir = aim.clone().sub(apex), fh = fdir.length();
const field = new THREE.Mesh(new THREE.ConeGeometry(0.2,fh,48,1,true), fieldMat);
field.position.copy(apex).addScaledVector(fdir.clone().normalize(),fh/2);
field.quaternion.setFromUnitVectors(V(0,1,0), fdir.clone().normalize().negate()); scene.add(field);
const feet = new THREE.Group(); scene.add(feet);
const footMat = new THREE.MeshBasicMaterial({color:0x9fc0d8,transparent:true,opacity:0,depthWrite:false});
function foot(x,y,len,ang){ const m = new THREE.Mesh(new THREE.CircleGeometry(.5,28), footMat); m.scale.set(len,len*.42,1); m.position.set(x,y,0.008); m.rotation.z=ang; feet.add(m); }
foot(0.17,-0.045,0.11,0.08); foot(0.11,0.045,0.11,-0.08);
foot(-0.86,-0.11,0.26,0.05); foot(-0.92,0.11,0.26,-0.05);

// soft contact shadow under the chassis
const contact = new THREE.Mesh(new THREE.PlaneGeometry(1.35,0.95), new THREE.MeshBasicMaterial({color:0x5a4434,alphaMap:blob,transparent:true,opacity:.32,depthWrite:false}));
contact.position.z = 0.007; scene.add(contact);

// ---------- minimal nursery: light ash floor, linen rug, a plant ----------
const nursery = new THREE.Group(); nursery.visible = false; scene.add(nursery);
{ const floor = new THREE.Mesh(new THREE.PlaneGeometry(7,7), new THREE.MeshStandardMaterial({map:planks,alphaMap:fadeAlpha,transparent:true,roughness:.7,depthWrite:false}));
  floor.receiveShadow = true; nursery.add(floor);
  const sh = new THREE.Shape(), w=1.05, h=0.78, r=0.22;
  sh.moveTo(-w+r,-h); sh.lineTo(w-r,-h); sh.quadraticCurveTo(w,-h,w,-h+r); sh.lineTo(w,h-r); sh.quadraticCurveTo(w,h,w-r,h);
  sh.lineTo(-w+r,h); sh.quadraticCurveTo(-w,h,-w,h-r); sh.lineTo(-w,-h+r); sh.quadraticCurveTo(-w,-h,-w+r,-h);
  const rugTex = linen.clone(); rugTex.repeat.set(3,3); rugTex.needsUpdate = true;
  const rug = new THREE.Mesh(new THREE.ShapeGeometry(sh,24), new THREE.MeshStandardMaterial({color:'#f3ece1',map:rugTex,roughness:1}));
  rug.position.z = 0.003; rug.receiveShadow = true; nursery.add(rug);
  const edge = new THREE.Mesh(new THREE.ShapeGeometry(sh,24), new THREE.MeshStandardMaterial({color:'#cbb9a4',roughness:1})); edge.scale.set(1.025,1.035,1); edge.position.z = 0.0015; edge.receiveShadow = true; nursery.add(edge);
  const pot = mesh(new THREE.LatheGeometry([[0,0],[0.09,0],[0.125,0.035],[0.14,0.11],[0.132,0.19],[0.118,0.215],[0.112,0.212]].map(([x,y])=>new THREE.Vector2(x,y)),48).rotateX(Math.PI/2),
    new THREE.MeshPhysicalMaterial({color:'#e2d3bf',roughness:.85,sheen:.3}));
  const plant = new THREE.Group(); plant.position.set(-1.05,1.0,0); plant.add(pot);
  plant.add(disc(0.11,0.01,[0,0,0.2],new THREE.MeshStandardMaterial({color:'#7a6352',roughness:1})).rotateX(Math.PI/2));
  const leafA = new THREE.MeshPhysicalMaterial({color:'#a3b293',roughness:.8,sheen:.4,side:THREE.DoubleSide}), leafB = new THREE.MeshPhysicalMaterial({color:'#bcc8ad',roughness:.8,sheen:.4,side:THREE.DoubleSide});
  for(let i=0;i<14;i++){ const az=i*2.4, tilt=0.35+(i%4)*0.17, len=0.3+(i%3)*0.07;
    const dir = V(Math.cos(az)*Math.sin(tilt), Math.sin(az)*Math.sin(tilt), Math.cos(tilt));
    const base = V(0,0,0.2), tip = base.clone().addScaledVector(dir,len);
    plant.add(tubeFrom([base, base.clone().addScaledVector(dir,len*.5).add(V(0,0,0.03)), tip],0.004,leafA,12));
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1,24,12), i%2?leafA:leafB); leaf.castShadow = true;
    leaf.scale.set(0.085,0.042,0.006); leaf.position.copy(tip);
    leaf.quaternion.setFromUnitVectors(V(1,0,0), dir.clone().add(V(0,0,-0.35)).normalize()); leaf.rotateX(az*0.3); plant.add(leaf); }
  nursery.add(plant); }

// ---------- fades ----------
function fade(g,o){ g.visible = o>0.01; g.traverse(n=>{ const m=n.material; if(!m) return;
  m.userData.bt ??= m.transparent; m.userData.bo ??= m.opacity; m.userData.bd ??= m.depthWrite;
  m.transparent = m.userData.bt || o<0.999; m.opacity = m.userData.bo*o; m.depthWrite = m.userData.bd && o>0.6; }); }
for(const g of [cot, sleeves]) g.traverse(n=>{ if(n.material){ const role = Object.keys(roles).find(k=>roles[k].includes(n.material)); const c = n.material.clone(); if(role) roles[role].push(c); n.material = c; } });

// ---------- transformation ----------
const ease = x => x<.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2;
const seg = (t,a,b) => ease(Math.min(1,Math.max(0,(t-a)/(b-a))));
function pose(t, S=0){
  const lift=seg(t,0,.25), ext=seg(t,.28,.6), brace=seg(t,.38,.66), grip=seg(t,.55,.82), end=seg(t,.82,1), vis=1-seg(t,.1,.3);
  cot.position.set(-0.05*lift,0,lift*0.38); fade(cot,vis); seatPose(S);
  front.position.set(EXT*ext,0,0); rear.position.set(-EXT*ext,0,0);
  placeSleeves(); fade(sleeves, seg(t,.28,.36));
  rearBrace.position.z = brace*0.42; bag.position.set(-0.16*brace,0,0.13*brace);
  tGrip.rotation.y = (1-grip)*TG_FOLD;
  contact.scale.x = 1+ext*0.18;
  fieldMat.opacity = 0.16*end; field.visible = end>.01;
  footMat.opacity = 0.75*end; feet.visible = end>.01;
}

// ---------- labels ----------
const labelsEl = document.getElementById('labels');
const L = [
  {html:'Caregiver grips<small>Approximately 84 cm high, with proposed mechanical brake controls</small>', at:()=>V(-0.53,-0.1,GRIP_Z+0.035).add(rear.position), show:t=>1-seg(t,.15,.3)},
  {html:'Parent-facing carrycot<small>Keeping shared attention at the center of the experience</small>', at:()=>V(0.06,-0.21,RIM-0.1).add(cot.position), show:t=>1-seg(t,.03,.18)},
  {html:'Canopy concept<small>Shelter without losing sight of one another</small>', at:()=>V(0.23,0,RIM+0.37).add(cot.position), show:t=>1-seg(t,.03,.18)},
  {html:'Proposed extension joint<small>Future reconfiguration and locking mechanism</small>', at:()=>V(0,-0.3,HUB+0.06), show:t=>1-seg(t,.1,.25)},
  {html:'Electronic brake actuators<small>Proposed controlled braking near the rear wheels</small>', at:()=>V(-WB,-TRK,0.27), show:t=>1-seg(t,.1,.25)},
  {cls:'below', html:'Battery and controller<small>Low-mounted, protected, and designed for accessible charging</small>', at:()=>V(BATT[0],-BATT_W/2,BATT[2]-0.03).add(front.position), show:t=>1-seg(t,.1,.25)},
  {html:'Optional environmental sensing<small>Exploratory component for future development</small>', at:()=>V(0.33,0,0.34).add(front.position), show:t=>1-seg(t,.1,.25)},
  {html:'Child-interaction sensing concept<small>Future research into shared movement</small>', at:()=>V(-0.43,0,GRIP_Z+0.07).add(rear.position), show:t=>seg(t,.85,1)},
  {html:'Reconfigurable storage and brace<small>Proposed walking-space adjustment</small>', at:()=>V(-0.33,0.3,0.68).add(rear.position), show:t=>seg(t,.85,1)},
  {html:'Proposed chassis extension<small>93 → 113 cm wheelbase</small>', at:()=>V(0,-YS-0.02,HUB+0.06), show:t=>seg(t,.85,1)},
  {html:'Proposed child grip<small>Approximately 49 cm high</small>', at:()=>V(0.3+TG_ARM[0],0.12,0.285+TG_ARM[1]+0.08).add(front.position), show:t=>seg(t,.85,1)},
  {html:'Accessible storage<small>Small everyday essentials, within reach</small>', at:()=>V(HOLD_X-0.04,0.105,0.53).add(bag.position).add(rear.position), show:t=>seg(t,.85,1)},
].map(l=>{const d=document.createElement('div');d.className='lbl '+(l.cls||'');d.innerHTML=l.html;labelsEl.appendChild(d);return {...l,el:d}});
let showLabels = true;
const pv = new THREE.Vector3();
function placeLabels(t){
  const w=stage.clientWidth,h=stage.clientHeight;
  for(const l of L){
    const o = showLabels ? l.show(t) : 0; if(o<.02){l.el.style.opacity=0;continue}
    pv.copy(l.at()).project(camera);
    l.el.style.left=((pv.x+1)/2*w)+'px'; l.el.style.top=((1-pv.y)/2*h)+'px'; l.el.style.opacity=o;
  }
}

// ---------- side panel ----------
const MODES = {
  stroller:{pill:'Carrycot concept · Their earliest outings',title:'Parent-facing carrycot',
    desc:['A familiar, intuitive interaction designed around both the caregiver and the child. Cushioned grips, proposed mechanical braking, and a parent-facing carrycot bring the two generations into the same experience.','The focus is on making the little moments of an ordinary walk easier to share.'],
    dims:[['grp','Transforming P00036 concept'],['Wheelbase','93.3 cm'],['Wheel track','66.4 cm'],['Grip height','84.1 cm'],['Carrycot height','56–72 cm'],['Long-term weight target','Under 8 kg, aspirational'],['V3c fixed chassis, modeled mass','about 13.7 kg'],
      ['grp','Proposed materials and finishes'],['Frame','Engineered aluminum concept, champagne-inspired finish'],['Frame sleeves','Proposed soft-touch protective padding'],['Carrycot','Linen-inspired exterior with a proposed soft interior finish'],['Grips','Soft-touch grip finish with beech-inspired detailing'],['Basket','Woven-inspired storage finish'],
      ['note','Material choices are illustrative. Final materials will be selected around cleanability, durability, structural performance, and applicable infant-product requirements.']],
    feats:['Parent-facing carrycot: designed to preserve shared attention throughout the outing','Proposed battery and controller housed low within the front chassis, with electronic brake actuators near the rear wheels','Proposed force sensing integrated into the grips, keeping the interaction familiar and unobtrusive','Optional environmental sensing concept, subject to further robotics evaluation','Tactile controls and a gentle status indicator, without a required screen','Accessible storage for the little things families bring along','Proposed protective sleeves and rounded detailing, designed with everyday contact and accessibility in mind','Illustrative textile and decorative styling, reflecting the warmth we envision for Kinfold. Decorative items and loose bedding are shown for styling only and would need safety review before any infant use.']},

  seat:{pill:'Seated concept · Discovering the world',title:'Proposed seated configuration',
    desc:['As the child begins sitting independently, we envision a configuration that accommodates their changing perspective while preserving the familiar face in front of them.','The proposed seated structure, adjustable backrest, and restraint system will require dedicated infant-product development.'],
    dims:[['grp','Transforming P00036 concept'],['Wheelbase','93.3 cm'],['Wheel track','66.4 cm'],['Grip height','84.1 cm'],['Proposed restraint','5-point'],['Proposed developmental stage','Independent sitting, subject to validated usage criteria'],['Intended transition','Determined by future product development and safety requirements']],
    feats:['Proposed adjustable backrest and seating structure','Illustrative seating contours and protective padding, subject to safety assessment','Proposed five-point restraint with appropriately tested fastening hardware','A consistent visual identity across the proposed configurations']},

  walk:{pill:'Future shared-walking concept · Growing together',title:'Shared-walking concept',
    desc:['We envision a later stage in which the frame adapts to the child’s growing independence. A proposed extension mechanism and smaller grip create an illustrated shared space for two generations.','This is a future concept that still requires independent structural, developmental, and human-robot interaction validation.'],
    dims:[['grp','Illustrative design dimensions'],['Wheelbase','113.2 cm proposed extended wheelbase'],['Wheel track','66.4 cm'],['Wheels','4, same as stroller'],['Grandparent grip','84.1 cm'],['Toddler grip','about 49 cm'],['Toddler space','about 50 × 54 cm']],
    feats:['A proposed single-frame transformation, with final dimensions and assembly requirements still to be established','The interaction is intended to accommodate two different walking patterns, a behavior that requires dedicated dynamics and usability testing','Proposed sensing within the child’s walking space, to investigate how the system could respond to changes in interaction','Illustrated repositioning of the basket and brace to create additional walking space','The proposed braking architecture would need to be independently evaluated in this configuration','Draws on our earlier parametric chassis design; moving-child behavior and transformation mechanics remain unvalidated']},
};
let shown='';
function panel(t){
  const k = t<.5?(SEAT>.5?'seat':'stroller'):'walk'; if(k===shown) return; shown=k; const m=MODES[k];
  document.getElementById('pill').textContent=m.pill;
  document.getElementById('title').textContent=m.title;
  document.getElementById('desc').innerHTML=m.desc.map(p=>`<p>${p}</p>`).join('');
  document.getElementById('dims').innerHTML=m.dims.map(([a,b])=>a==='grp'?`<div class="grp">${b}</div>`:a==='note'?`<p class="dnote">${b}</p>`:`<div><span>${a}</span><b>${b}</b></div>`).join('');
  document.getElementById('feats').innerHTML=m.feats.map(f=>`<li>${f}</li>`).join('');
  tabS.setAttribute('aria-pressed',k==='stroller'); tabSeat.setAttribute('aria-pressed',k==='seat'); tabW.setAttribute('aria-pressed',k==='walk');
}

// ---------- controls ----------
const chips = document.getElementById('chips');
COLORWAYS.forEach((c,i)=>{const b=document.createElement('button');b.className='chip';b.style.background=`linear-gradient(135deg,${c.body} 0 52%,${c.accent} 52% 100%)`;b.setAttribute('aria-label',c.name+' colorway');b.onclick=()=>setColorway(i);chips.appendChild(b)});
const nm=document.createElement('span');nm.className='chipname';nm.id='chipname';chips.appendChild(nm);
setColorway(0);
const lblBtn=document.getElementById('lblToggle');
lblBtn.onclick=()=>{showLabels=!showLabels;lblBtn.textContent=showLabels?'Hide labels':'Show labels';lblBtn.setAttribute('aria-pressed',showLabels)};
const scBtn=document.getElementById('sceneToggle');
scBtn.onclick=()=>{nursery.visible=!nursery.visible;scBtn.textContent=nursery.visible?'Plain backdrop':'Show nursery';scBtn.setAttribute('aria-pressed',nursery.visible)};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VIEWS = {hero:{p:V(2.05,-2.4,1.3),t:V(0,0,0.42)}, side:{p:V(0.0,-3.25,0.52),t:V(-0.02,0,0.43)}};
let camAnim=null;
function goView(k){
  document.getElementById('vHero').setAttribute('aria-pressed',k==='hero'); document.getElementById('vSide').setAttribute('aria-pressed',k==='side');
  const v=VIEWS[k]; if(reduce){camera.position.copy(v.p);controls.target.copy(v.t);return}
  const p0=camera.position.clone(), t0=controls.target.clone(), st=performance.now();
  camAnim=now=>{const k=ease(Math.min(1,(now-st)/1100)); camera.position.lerpVectors(p0,v.p,k); controls.target.lerpVectors(t0,v.t,k); if(k>=1)camAnim=null};
}
document.getElementById('vHero').onclick=()=>goView('hero'); document.getElementById('vSide').onclick=()=>goView('side');
const slider=document.getElementById('t'), tabS=document.getElementById('tabStroller'), tabW=document.getElementById('tabWalk'), playBtn=document.getElementById('play');
let T=0, anim=null;
let SEAT=0, seatTarget=0;
const tabSeat=document.getElementById('tabSeat');
function setT(x){T=x;slider.value=Math.round(x*1000);pose(T,SEAT);panel(T)}
function seatStep(dt){ if(SEAT===seatTarget) return; SEAT = reduce ? seatTarget : SEAT+Math.sign(seatTarget-SEAT)*Math.min(Math.abs(seatTarget-SEAT),dt/0.9); shown=''; pose(T,SEAT); panel(T); }
function animateTo(target,dur=3400){
  if(reduce){setT(target);return}
  const from=T,start=performance.now(),d=dur*Math.abs(target-from);
  anim=now=>{const k=Math.min(1,(now-start)/Math.max(d,1));setT(from+(target-from)*k);if(k>=1)anim=null};
}
slider.addEventListener('input',()=>{anim=null;setT(slider.value/1000)});
tabS.onclick=()=>{ seatTarget=0; animateTo(0); }; tabSeat.onclick=()=>{ seatTarget=1; animateTo(0); }; tabW.onclick=()=>animateTo(1);
playBtn.onclick=()=>{ if(T>0.99) setT(0); animateTo(1); };
function applyTheme(){ const dark = getComputedStyle(document.body).color.match(/\d+/g).slice(0,3).reduce((t,v)=>t+ +v,0) > 380; shadowCatcher.material.opacity = dark ? .4 : .11; contact.material.opacity = dark ? .55 : .32; }
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<560?46:34;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(stage); resize();
setT(0);
controls.addEventListener('start',()=>{camAnim=null});
let lastLoop=performance.now();
renderer.setAnimationLoop(now=>{ const ldt=Math.min(.1,(now-lastLoop)/1000); lastLoop=now; seatStep(ldt); if(anim) anim(now); if(camAnim) camAnim(now); controls.update(); renderer.render(scene,camera); placeLabels(T); });
