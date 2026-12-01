// The five chapters of the home-page tour. Camera keys live in tour.js, in the same order.
// Each chapter: label, headline, body paragraphs, an optional validation caveat, an optional note about the robotics, and number chips.
// x: an exploded-view stop after the chapter (or a list of them), for the robotic parts only (the parts and labels live in tour.js).
{
window.CHAPTERS = [
 {label:'For the hands that have held generations.', title:'A familiar place to hold on.',
  body:['The cushioned grips are ==positioned at approximately 84 cm==, bringing the caregiver’s hands into a familiar, comfortable position. Our proposed mechanical release-to-brake system ==engages when the grips are released==, without depending on a charged battery.'],
  robotic:'Beneath the grips, ==proposed force sensors== would help the controller understand changes in the caregiver’s interaction with the stroller. We’re investigating how that information could enable ==more predictable braking== without introducing sudden or unnecessary movement.',
  chips:['84 cm proposed grip height','Mechanical four-wheel braking'],
  x:{title:'What sits beneath your hands.',
     body:'Under each cushioned grip, a proposed force-sensing sleeve and load cell would ==measure the force passing through the handlebar==. Separately, a thin-film force-sensing resistor where the fingers rest on each brake lever would measure ==how firmly the lever is squeezed==. Their wiring runs inside the frame, alongside the cable from the two-button pod. The mechanical release-to-brake lever itself works with or without a charged battery.',
     more:'Two tactile buttons and a gentle indicator light replace a screen, and ==no smartphone app is required==. The grandparent should be ==looking at their grandchild==, not their device.',
     caveat:'Internal parts are illustrative. The final layout will come from detailed design.'}},
 {label:'For the little one, in their earliest months.', title:'The world begins with a familiar face.',
  body:['==The carrycot faces the grandparent==, keeping their expressions, gestures, and conversations within the child’s view. Even before a child can respond with words, a walk can become ==a moment of shared attention==.',
        'We’ve positioned the proposed carrycot at a height of 56 to 72 cm to explore whether a more accessible arrangement could ==reduce unnecessary reaching and bending==.'],
  caveat:'The final height, attachment, and infant-carrying structure will require ergonomic and safety validation.',
  chips:['56–72 cm proposed carrycot height']},
 {label:'When their curiosity begins to grow.', title:'A different way to discover the same world.',
  body:['As a child begins sitting independently, we envision Kinfold adapting to their changing needs through ==a dedicated seated configuration==. An adjustable backrest and thoughtfully positioned padding are part of this concept, with the caregiver remaining within view.',
        'The seated concept includes a proposed ==five-point restraint system== and a parent-facing orientation.',
        'Rounded forms, proposed protective padding, and ==a place for keys, a bottle==, or the little things a family brings along are meant to make an ordinary outing feel less cumbersome.'],
  caveat:'This configuration requires separate development and infant-product safety assessment.',
  chips:['Proposed five-point restraint']},
 {label:'For the everyday paths in between.', title:'Designed around a more predictable walk.',
  body:['The low, reinforced chassis reflects our investigation into ==how forces travel from the caregiver’s hands== through the frame and into the ground.'],
  robotic:'Wheel sensors and a brake controller could allow Kinfold to ==respond to changing slopes== through carefully regulated braking. We’re investigating this as a proposed robotic capability, with smoothness and mechanical reliability as central design requirements. The initial design focuses on braking assistance and holding the stroller still, ==not powered pushing==. Any future hill assistance would need separate development and validation. Optional environmental sensing at the front of the frame is an exploratory component for future development.',
  chips:['93 cm compact concept wheelbase','66 cm concept wheel track','Under 8 kg aspirational weight target'],
  x:[{title:'Where the robotics live.',
     body:'Near each rear wheel, a magnetic encoder ring and a Hall-effect sensor would ==measure wheel rotation==, and a proposed brake motor and gearbox would provide controlled braking. A wiring harness inside the frame links them to the controller. The mechanical brakes on all four wheels are independent, and ==work without power==.',
     caveat:'Internal parts are illustrative. The final layout will come from detailed design.',
     chips:['Brakes work without power']},
    {title:'From the wheels to the controller.',
     body:'Underneath, a wiring harness runs from the sensor and brake motor at each rear wheel, along the chassis, to the battery and controller at the front. Keeping these heavier parts low and forward helps weight distribution and rearward stability, and enclosing the wiring within the frame means ==no exposed cables a child could reach==.',
     caveat:'Internal parts are illustrative. The final layout will come from detailed design.'},
    {title:'Power and control, low in the chassis.',
     body:'==A removable battery pack and the controller sit low== in the front chassis, inside a protective enclosure. The controller board carries the microcontroller, an inertial sensor and the brake motor drivers, and connects to the grip sensors, the wheel encoders and the brake actuators.',
     more:'The pack would release without much grip strength and ==charge in its own dock==, so nobody has to move the stroller to an outlet. A simple indicator shows the charge without an app, and the battery management board handles temperature monitoring, overcharge protection and controlled discharge.',
     caveat:'Internal parts are illustrative. Actual runtime will be determined through hardware testing.',
     chips:['4–6 hour target per charge','About 38 Wh proposed battery','Could mean several days between charges']},
    {kicker:'If the battery runs out', title:'The brakes don’t need it.',
     body:'This is one of the main reasons we chose a mechanical-first design. Electronic braking assistance is supplementary: the independent four-wheel brakes and parking brake are designed to ==keep working without electricity==.',
     more:'A low-battery warning would come well before the pack is empty, with enough power held in reserve for ==a controlled handover== out of electronic assistance, rather than the stroller changing its behavior unexpectedly mid-walk. We would specifically test complete power loss, actuator faults, and unexpected braking before approving the design for use.'}]},
 {label:'As the little one finds their feet.', title:'One frame, four simple changes.',
  body:['Our transformation concept explores how the same stroller could ==become a shared walking space==.'],
  steps:[['Remove the carrycot.','A proposed detachable mount would lift it off as one piece.'],
         ['Extend the chassis.','From about 93 cm to 113 cm. Its locking mechanism and structure require further engineering.'],
         ['Open a walking space.','Moving the basket and brace makes room for the child’s feet.'],
         ['Reveal the child’s grip.','At about 49 cm, so both generations have their own place to hold.']],
  caveat:'These mechanisms are proposed, not yet validated. Clearances, pinch points, and trip hazards remain important validation requirements.',
  chips:['About 50 × 54 cm proposed walking space']},
 {label:'When the little one takes their first steps.', title:'A new chapter, with the same familiar companion.',
  body:['Our longer-term vision explores how Kinfold might adapt beyond the stroller years. A reconfigurable frame and a smaller grip could create a space for a growing child and their grandparent to ==explore together==.'],
  caveat:'This is an illustrative future configuration. Its moving components, walking space, and child interaction still require independent engineering and safety validation.',
  robotic:'We envision a shared sensing system that responds to both users’ interactions, with sensing at both grips and within the child’s walking space. The research challenge is understanding how the frame could respond predictably when two people move at different speeds, ==without either person being unexpectedly pulled or stopped==.',
  chips:['93 → 113 cm proposed extension','49 cm proposed child grip'],
  x:{title:'A second grip for smaller hands.',
     body:'The frame extends and ==a child-height grip folds up== from the front. Under its cover, a proposed load cell would sense the child’s grip, with wiring down the grip arm to the controller. Sensing at both grips would let Kinfold recognize when either person lets go, and ==keep to the pace of the slower walker==.',
     caveat:'This is an illustrative future configuration that has not been validated. Internal parts are illustrative.'}},
];
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const hl = s => esc(s).replace(/==(.+?)==/g,'<mark>$1</mark>');   // ==phrase== marks a key phrase
document.getElementById('stops').innerHTML = CHAPTERS.map((c,i)=>`
  <section class="stop" id="c${i}" data-k="${i+1}"><div class="wrap"><article class="card">
    <h2>${esc(c.title)}</h2>
    ${c.body.map(p=>`<p>${hl(p)}</p>`).join('')}
    ${c.steps?`<ol class="changes">${c.steps.map(([t,d])=>`<li><b>${esc(t)}</b> ${esc(d)}</li>`).join('')}</ol>`:''}
    ${c.caveat?`<p class="caveat">${esc(c.caveat)}</p>`:''}
    ${c.robotic?`<p class="robotic">${hl(c.robotic)}</p>`:''}
    ${c.chips?`<div class="spec">${c.chips.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`:''}
  </article></div></section>${[].concat(c.x||[]).map((x,j)=>`
  <section class="stop xstop" id="c${i}x${j?j+1:''}"><div class="wrap"><article class="card">
    <h3>${esc(x.title)}</h3>
    <p>${hl(x.body)}</p>
    ${x.more?`<p>${hl(x.more)}</p>`:''}
    ${x.caveat?`<p class="caveat">${esc(x.caveat)}</p>`:''}
    ${x.chips?`<div class="spec">${x.chips.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`:''}
  </article></div></section>`).join('')}`).join('');
}
