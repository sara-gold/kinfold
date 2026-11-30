// The five chapters of the home-page tour. Camera keys live in tour.js, in the same order.
// Each chapter: label, headline, body paragraphs, an optional validation caveat, an optional note about the robotics, and number chips.
{
window.CHAPTERS = [
 {label:'For the hands that have held generations.', title:'A familiar place to hold on.',
  body:['The cushioned grips are positioned at approximately 84 cm, bringing the caregiver’s hands into a familiar, comfortable position. Our proposed mechanical release-to-brake system engages when the grips are released, without depending on a charged battery.',
        'Every interaction is intended to feel intuitive, even for someone who has never used a robotic device before.'],
  robotic:'Beneath the grips, proposed force sensors would help the controller understand changes in the caregiver’s interaction with the stroller. We’re investigating how that information could enable more predictable braking without introducing sudden or unnecessary movement.',
  chips:['84 cm proposed grip height','Mechanical four-wheel braking']},
 {label:'For the little one, in their earliest months.', title:'The world begins with a familiar face.',
  body:['The carrycot faces the grandparent, keeping their expressions, gestures, and conversations within the child’s view. Even before a child can respond with words, a walk can become a moment of shared attention.',
        'We’ve positioned the proposed carrycot at a height of 56 to 72 cm to explore whether a more accessible arrangement could reduce unnecessary reaching and bending. A canopy provides a sheltered space while preserving the connection between caregiver and child.'],
  caveat:'The final height, attachment, and infant-carrying structure will require ergonomic and safety validation.',
  chips:['56–72 cm proposed carrycot height']},
 {label:'When their curiosity begins to grow.', title:'A different way to discover the same world.',
  body:['As a child begins sitting independently, we envision Kinfold adapting to their changing needs through a dedicated seated configuration. An adjustable backrest and thoughtfully positioned padding are part of this concept, with the caregiver remaining within view.',
        'The seated concept includes a proposed five-point restraint system and a parent-facing orientation. The materials, restraint hardware, and seat structure will be selected and tested against applicable infant-product requirements before any child uses it.'],
  caveat:'This configuration requires separate development and infant-product safety assessment.',
  chips:['Proposed five-point restraint']},
 {label:'For the everyday paths in between.', title:'Designed around a more predictable walk.',
  body:['The low, reinforced chassis reflects our investigation into how forces travel from the caregiver’s hands through the frame and into the ground.',
        'We also wanted the smaller interactions to feel effortless. Two tactile buttons, a simple indicator light, and accessible storage keep the experience centered around the walk itself, rather than another screen demanding attention.'],
  robotic:'Wheel sensors and a brake controller could allow Kinfold to respond to changing slopes through carefully regulated braking. We’re investigating this as a proposed robotic capability, with smoothness and mechanical reliability as central design requirements.',
  chips:['93 cm compact concept wheelbase','66 cm concept wheel track']},
 {label:'When the little one takes their first steps.', title:'A new chapter, with the same familiar companion.',
  body:['Our longer-term vision explores how Kinfold might adapt beyond the stroller years. A reconfigurable frame and a smaller grip could create a space for a growing child and their grandparent to explore together.'],
  caveat:'This is an illustrative future configuration. Its moving components, walking space, and child interaction still require independent engineering and safety validation.',
  robotic:'We envision a shared sensing system that responds to both users’ interactions. The research challenge is understanding how the frame could respond predictably when two people move at different speeds, without either person being unexpectedly pulled or stopped.',
  chips:['93 → 113 cm proposed extension','49 cm proposed child grip']},
];
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
document.getElementById('stops').innerHTML = CHAPTERS.map((c,i)=>`
  <section class="stop" id="c${i}" data-k="${i+1}"><div class="wrap"><article class="card">
    <span class="chapter">${esc(c.label)}</span>
    <h2>${esc(c.title)}</h2>
    ${c.body.map(p=>`<p>${esc(p)}</p>`).join('')}
    ${c.caveat?`<p class="caveat">${esc(c.caveat)}</p>`:''}
    ${c.robotic?`<p class="robotic">${esc(c.robotic)}</p>`:''}
    <div class="spec">${c.chips.map(s=>`<span>${esc(s)}</span>`).join('')}</div>
  </article></div></section>`).join('');
}
