// The four chapters of the home-page tour. Camera keys live in tour.js, in the same order.
// Each chapter: label, headline, intro, points [[bold, text, robotic?]], number-only chips.
{
window.CHAPTERS = [
 {label:'Steady for them', title:'Let go, and it stops',
  intro:'Kinfold is built around the moment a grandparent\'s balance wobbles.',
  points:[
   ['Brakes on release.','All four wheels lock whenever the handle is let go. They\'re mechanical, so they work without power.',0],
   ['Grips that notice.','Force sensors under the leather are designed to tell a slipping hand from a firm grip and bring Kinfold to a smooth stop.',1],
   ['Walker height.','Two cushioned grips sit at the height of a standard walker, the hold grandparents already know.',0]],
  chips:['84 cm grip height','4-wheel brakes']},
 {label:'Snug for the baby', title:'Face to face, all walk long',
  intro:'The carrycot faces the grandparent, not the street, so every smile gets an answer.',
  points:[
   ['Held high.','A deep, quilted cocoon sits 56–72 cm off the ground, so nobody has to bend low to lift the baby. It lifts off in one piece.',0],
   ['Canopy at the front.','It shades the baby from sun and wind ahead and keeps the view back to the grandparent open, with a mesh window for air.',0]],
  chips:['56–72 cm carrycot height']},
 {label:'Safe anywhere', title:'Steady on slopes, calm to use',
  intro:'A wide, low frame and quiet robotics keep Kinfold in hand.',
  points:[
   ['Speed cap on downhills.','Wheel sensors and a brake controller are designed to limit speed on slopes, so a hill never pulls Kinfold away.',1],
   ['Wide, low stance.','In simulation, heavy lean on the handle never pushed this frame past its stability limit.',0],
   ['No screens.','Two soft buttons and a warm light. Padded sleeves make every edge soft to knees and little hands.',0],
   ['Hands free.','A clip-on holder on the basket keeps a drink and keys within reach, so both hands stay on the grips.',0]],
  chips:['93 cm wheelbase','66 cm track']},
 {label:'It grows up', title:'Then it becomes a walker you share',
  intro:'Once the baby walks, the carrycot lifts off and the frame lengthens. Same four wheels, no extra parts.',
  points:[
   ['Room to walk inside.','The basket and rear brace move up, leaving clear floor. A toddler grip flips up at the front.',0],
   ['Walking together.','Sensors in both handles are designed to keep Kinfold at the slower walker\'s pace and stop smoothly if either one lets go.',1]],
  chips:['93 → 113 cm wheelbase','49 cm toddler grip']},
];
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
document.getElementById('stops').innerHTML = CHAPTERS.map((c,i)=>`
  <section class="stop" id="c${i}" data-k="${i+1}"><div class="wrap"><article class="card">
    <span class="chapter">${esc(c.label)}</span>
    <h2>${esc(c.title)}</h2>
    <p>${esc(c.intro)}</p>
    <ul class="points">${c.points.map(([b,t,r])=>`<li${r?' class="robotic"':''}><b>${esc(b)}</b> ${esc(t)}${r?' <span class="tag plus">Robotic</span>':''}</li>`).join('')}</ul>
    <div class="spec">${c.chips.map(s=>`<span>${esc(s)}</span>`).join('')}</div>
  </article></div></section>`).join('');

const stops = [...document.querySelectorAll('.stop')];
const io = new IntersectionObserver(es=>{ for(const e of es) e.target.classList.toggle('on', e.isIntersecting); }, {rootMargin:'-30% 0px -30% 0px'});
stops.forEach(s=>io.observe(s));
}
