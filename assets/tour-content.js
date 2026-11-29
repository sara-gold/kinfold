// Feature stops for the home-page tour.
// [chapter, title, body, specs, robotic?]. Camera keys live in tour.js, in the same order.
{
window.FEATURES = [
 ['Pushing with confidence','Grips at walker height','Two cushioned vegan-leather grips sit 84 cm off the ground, the height of a standard walker. Grandparents stand upright and hold on the way they already know, with beech end knobs to rest a palm on.',['84.1 cm grip height','Vegan leather'],0],
 ['Pushing with confidence','Let go, and it stops','Kinfold\'s four-wheel brakes lock whenever the handle is released, so it can never roll away on its own. The brakes are mechanical, so they work even without power.',['Automatic 4-wheel brakes','No power needed'],0],
 ['Pushing with confidence','Grips that notice','Force sensors under the leather tell a slipping hand from a firm grip and bring Kinfold to a smooth stop. On every walk they also record grip strength, walking pace and heart function, so families can spot changes in health early.',['Smooth stop on a slipping grip','Health trends'],1],
 ['A cocoon for the baby','Face to face','The carrycot faces the grandparent, not the street. Baby and grandparent can see each other the whole walk: every smile, every yawn, every first word gets an answer.',['Parent-facing','Eye contact all walk'],0],
 ['A cocoon for the baby','Cocoon carrycot','A deep pod with a quilted mattress and bouclé liner holds the baby high, at 56–72 cm, so a grandparent never has to bend low to lift. It lifts off the frame in one piece.',['56–72 cm high','Lifts off whole'],0],
 ['A cocoon for the baby','Canopy with a peekaboo window','The soft scalloped canopy sits at the front, shading the baby from sun and wind ahead while leaving the view back to the grandparent open. A mesh window in the top lets air through.',['Front canopy','Mesh window'],0],
 ['Built for steadiness','Wide, low stance','A long wheelbase, wide track and chunky wheels keep the center of mass low and inside the wheels. In our simulations this frame never crossed its stability limit under heavy downward lean.',['93.3 cm wheelbase','66.4 cm track'],0],
 ['Built for steadiness','Steady on slopes','Wheel sensors and a brake controller cap Kinfold\'s speed on downhills, so a slope never pulls it out of a grandparent\'s hands.',['Speed limit on slopes','Wheel sensors'],1],
 ['Built for steadiness','Calm controls, no screens','A pebble pod on the handlebar has two soft buttons and a warm white light. Nothing to learn, nothing to look down at.',['2 buttons','No screen'],0],
 ['Built for steadiness','Soft to every touch','Padded sleeves wrap the lower frame, so knees, toes and little hands only meet rounded surfaces. A woven rattan basket rides underneath.',['Padded braces','Rattan basket'],0],
 ['Growing with the child','The frame lengthens','Once the baby is walking, the carrycot lifts off and a release hub lets the frame slide out from its indoor wheelbase to its outdoor one. Same four wheels, no extra parts.',['93 → 113 cm wheelbase','About 1.1 m long'],0],
 ['Growing with the child','Open floor to walk on','The basket and rear brace move up and out of the way, leaving clear floor inside the frame, with nothing for small feet to trip on.',['Toddler space ~50 × 54 cm'],0],
 ['Growing with the child','A grip just for the toddler','A soft grip flips up from the front brace at toddler height. The child walks inside the frame, in front of the grandparent, each holding their own handle.',['About 49 cm high'],0],
 ['Growing with the child','Walking together','Sensors in both handles confirm that grandparent and toddler are holding on, and a sensor under the handlebar watches the toddler\'s space. Kinfold keeps to the slower walker\'s pace and comes to a smooth stop if either one lets go.',['Pace matching','Stops on let-go'],1],
];
document.getElementById('stops').innerHTML = FEATURES.map((f,i)=>`
  <section class="stop" id="f${i}" data-k="${i+1}"><div class="wrap"><article class="card">
    <span class="chapter">${f[0]} · ${i+1} of ${FEATURES.length}</span>
    ${f[4]?'<span class="tag plus">Robotic</span>':''}
    <h3>${f[1]}</h3><p>${f[2]}</p>
    <div class="spec">${f[3].map(s=>`<span>${s}</span>`).join('')}</div>
  </article></div></section>`).join('');
document.getElementById('rail').innerHTML = FEATURES.map((f,i)=>`<a href="#f${i}"><span>${f[1]}</span><i></i></a>`).join('');

// card focus + rail
const stops = [...document.querySelectorAll('.stop')], dots = [...document.querySelectorAll('.rail a')], rail = document.getElementById('rail');
const io = new IntersectionObserver(es=>{ for(const e of es){ e.target.classList.toggle('on', e.isIntersecting);
  const k = +e.target.dataset.k; if(e.isIntersecting) dots.forEach((d,j)=>d.classList.toggle('on', j===k-1)); } }, {rootMargin:'-35% 0px -35% 0px'});
stops.forEach(s=>io.observe(s));
const after = document.getElementById('after-tour');
addEventListener('scroll',()=>{ rail.style.opacity = after.getBoundingClientRect().top < innerHeight*.6 ? 0 : 1; }, {passive:true});
}
