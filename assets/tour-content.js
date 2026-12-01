// The five chapters of the home-page tour. Camera keys live in tour.js, in the same order.
// Each chapter: label, headline, body paragraphs, an optional validation caveat, an optional note about the robotics, and number chips.
// x: an exploded-view stop after the chapter (or a list of them), for the robotic parts only (the parts and labels live in tour.js).
{
window.CHAPTERS = [
 {label:'For the hands that have held generations.', title:'A familiar place to hold on.',
  body:['The cushioned grips are positioned at approximately 84 cm, bringing the caregiver’s hands into a familiar, comfortable position. Our proposed mechanical release-to-brake system engages when the grips are released, without depending on a charged battery.'],
  robotic:'Beneath the grips, proposed force sensors would help the controller understand changes in the caregiver’s interaction with the stroller. We’re investigating how that information could enable more predictable braking without introducing sudden or unnecessary movement.',
  chips:['84 cm proposed grip height','Mechanical four-wheel braking'],
  x:{title:'What sits beneath your hands.',
     body:'Under each cushioned grip, a proposed force-sensing sleeve and load cell would measure the force passing through the handlebar. Separately, a thin-film force-sensing resistor where the fingers rest on each brake lever would measure how firmly the lever is squeezed. Their wiring runs inside the frame, alongside the cable from the two-button pod. The mechanical release-to-brake lever itself works with or without a charged battery.',
     caveat:'Internal parts are illustrative. The final layout will come from detailed design.'}},
 {label:'For the little one, in their earliest months.', title:'The world begins with a familiar face.',
  body:['The carrycot faces the grandparent, keeping their expressions, gestures, and conversations within the child’s view. Even before a child can respond with words, a walk can become a moment of shared attention.',
        'We’ve positioned the proposed carrycot at a height of 56 to 72 cm to explore whether a more accessible arrangement could reduce unnecessary reaching and bending.'],
  caveat:'The final height, attachment, and infant-carrying structure will require ergonomic and safety validation.',
  chips:['56–72 cm proposed carrycot height']},
 {label:'When their curiosity begins to grow.', title:'A different way to discover the same world.',
  body:['As a child begins sitting independently, we envision Kinfold adapting to their changing needs through a dedicated seated configuration. An adjustable backrest and thoughtfully positioned padding are part of this concept, with the caregiver remaining within view.',
        'The seated concept includes a proposed five-point restraint system and a parent-facing orientation.'],
  caveat:'This configuration requires separate development and infant-product safety assessment.',
  chips:['Proposed five-point restraint']},
 {label:'For the everyday paths in between.', title:'Designed around a more predictable walk.',
  body:['The low, reinforced chassis reflects our investigation into how forces travel from the caregiver’s hands through the frame and into the ground.'],
  robotic:'Wheel sensors and a brake controller could allow Kinfold to respond to changing slopes through carefully regulated braking. We’re investigating this as a proposed robotic capability, with smoothness and mechanical reliability as central design requirements.',
  chips:['93 cm compact concept wheelbase','66 cm concept wheel track'],
  x:[{title:'Where the robotics live.',
     body:'Near each rear wheel, a magnetic encoder ring and a Hall-effect sensor would measure wheel rotation, and a proposed brake motor and gearbox would provide controlled braking. A wiring harness inside the frame links them to the controller. The mechanical brakes on all four wheels are independent, and work without power.',
     caveat:'Internal parts are illustrative. The final layout will come from detailed design.',
     chips:['Brakes work without power']},
    {title:'From the wheels to the controller.',
     body:'Underneath, a wiring harness runs from the sensor and brake motor at each rear wheel, along the chassis, to the battery and controller at the front.',
     caveat:'Internal parts are illustrative. The final layout will come from detailed design.'},
    {title:'Power and control, low in the chassis.',
     body:'A removable battery pack and the controller sit low in the front chassis, inside a protective enclosure. The controller board carries the microcontroller, an inertial sensor and the brake motor drivers, and connects to the grip sensors, the wheel encoders and the brake actuators.',
     caveat:'Internal parts are illustrative. The final layout will come from detailed design.',
     chips:['4–6 hour target per charge']}]},
 {label:'When the little one takes their first steps.', title:'A new chapter, with the same familiar companion.',
  body:['Our longer-term vision explores how Kinfold might adapt beyond the stroller years. A reconfigurable frame and a smaller grip could create a space for a growing child and their grandparent to explore together.'],
  caveat:'This is an illustrative future configuration. Its moving components, walking space, and child interaction still require independent engineering and safety validation.',
  robotic:'We envision a shared sensing system that responds to both users’ interactions. The research challenge is understanding how the frame could respond predictably when two people move at different speeds, without either person being unexpectedly pulled or stopped.',
  chips:['93 → 113 cm proposed extension','49 cm proposed child grip'],
  x:{title:'A second grip for smaller hands.',
     body:'The frame extends and a child-height grip folds up from the front. Under its cover, a proposed load cell would sense the child’s grip, with wiring down the grip arm to the controller. Sensing at both grips would let Kinfold recognize when either person lets go, and keep to the pace of the slower walker.',
     caveat:'This is an illustrative future configuration that has not been validated. Internal parts are illustrative.'}},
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
  </article></div></section>${[].concat(c.x||[]).map((x,j)=>`
  <section class="stop xstop" id="c${i}x${j?j+1:''}"><div class="wrap"><article class="card">
    <span class="chapter">Exploded view</span>
    <h3>${esc(x.title)}</h3>
    <p>${esc(x.body)}</p>
    ${x.caveat?`<p class="caveat">${esc(x.caveat)}</p>`:''}
    ${x.chips?`<div class="spec">${x.chips.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`:''}
  </article></div></section>`).join('')}`).join('');
}
