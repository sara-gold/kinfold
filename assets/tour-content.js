// The five chapters of the home-page tour. Camera keys live in tour.js, in the same order.
// Each chapter: label, headline, body paragraphs, an optional note about the robotics, and number chips.
{
window.CHAPTERS = [
 {label:'For the grandparent', title:'Grips at 84 cm, brakes that lock on release',
  body:['The two leather grips sit at the same height as a standard walker, so the hold is one grandparents already know. Take both hands off and all four wheels lock. The brakes are mechanical and work with a flat battery.'],
  robotic:'Force sensors under the leather would notice a slipping hand and slow the stroller to a stop.',
  chips:['84 cm grip','4-wheel brakes']},
 {label:'For the baby, 0 to about 6 months', title:'The carrycot faces the person pushing',
  body:['The baby lies in a deep quilted pod that faces the grandparent, so they can see and talk to each other the whole way.',
        'The pod sits 56 to 72 cm off the ground, high enough to lift the baby out without bending down. The canopy is at the front, shading the baby from the sun ahead.'],
  chips:['56–72 cm carrycot']},
 {label:'When the baby sits up, from about 6 months', title:'Tilt up the backrest and the baby sits up',
  body:['Once the baby can sit up without help, usually around 6 months, the back half of the quilted mattress tilts up into a backrest, with padded bolsters on each side and a small head pillow.',
        'A five-point harness holds the baby in: two shoulder straps, two lap straps and one between the legs, meeting at a wooden buckle. It\'s the same carrycot under the same canopy, still facing the grandparent.'],
  chips:['From about 6 months','5-point harness']},
 {label:'On the pavement', title:'A wide, low frame that holds its speed on hills',
  body:['In our simulation, heavy weight on the handle never tipped this frame. There are two soft buttons and a small light on the handlebar, and no screen. A clip-on holder on the basket takes a travel mug and keys.'],
  robotic:'On a downhill, wheel sensors and a brake controller would keep the speed down.',
  chips:['93 cm wheelbase','66 cm track']},
 {label:'When the baby walks', title:'Lift off the carrycot and the frame gets 20 cm longer',
  body:['The basket and rear brace move up out of the way, and a small grip flips up at the front at 49 cm. The toddler walks inside the frame, holding their own handle, just ahead of the grandparent.'],
  robotic:'Sensors in both handles would keep the stroller at the slower walker\'s pace, and stop it if either of them lets go.',
  chips:['93 → 113 cm wheelbase','49 cm toddler grip']},
];
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
document.getElementById('stops').innerHTML = CHAPTERS.map((c,i)=>`
  <section class="stop" id="c${i}" data-k="${i+1}"><div class="wrap"><article class="card">
    <span class="chapter">${esc(c.label)}</span>
    <h2>${esc(c.title)}</h2>
    ${c.body.map(p=>`<p>${esc(p)}</p>`).join('')}
    ${c.robotic?`<p class="robotic">${esc(c.robotic)}</p>`:''}
    <div class="spec">${c.chips.map(s=>`<span>${esc(s)}</span>`).join('')}</div>
  </article></div></section>`).join('');
}
