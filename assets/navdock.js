/* Once the page's opening section (on the home page, the three mode options) scrolls out of view,
   Evidence and About slide down out of the top bar into a column on the right side, so they stay in reach.
   Scrolling back up returns them to the top bar. */
(()=>{
  const links=[...document.querySelectorAll('.site-nav a.foamlink')]; if(!links.length) return;
  const watch=document.querySelector('.mode-rail')||document.querySelector('main > section, main > header');
  if(!watch) return;
  const dock=document.createElement('nav'); dock.className='side-dock'; dock.setAttribute('aria-label','Pages');
  links.forEach(a=>{const c=a.cloneNode(true); c.tabIndex=-1; dock.appendChild(c);});
  document.body.appendChild(dock);
  const set=on=>{document.body.classList.toggle('docked',on); dock.querySelectorAll('a').forEach(a=>a.tabIndex=on?0:-1);
    links.forEach(a=>a.tabIndex=on?-1:0);};
  new IntersectionObserver(([e])=>set(!e.isIntersecting && e.boundingClientRect.top<0),{rootMargin:'-60px 0px 0px 0px'}).observe(watch);
})();
