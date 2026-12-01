/* The top bar is roomy at the top of the page and shrinks to a slimmer bar once you scroll. */
(()=>{
  const set=()=>document.body.classList.toggle('nav-small', scrollY>40);
  addEventListener('scroll',set,{passive:true}); set();
})();
