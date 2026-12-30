/* Match the homepage presentation to its selected original menu template.
 * Only the currently active theme is fetched from this same website.
 * The existing cart, products, forms, permanent service content and analytics
 * are not reloaded. The static evergreen hero is a safe fallback if unavailable.
 */
(function () {
  'use strict';
  const allowed = new Set(['summer','autumn','winter','spring','valentines-day','easter','mothers-day','fathers-day','christmas']);
  const menu = window.TLC_SEASON?.name;
  if (!allowed.has(menu)) return;
  const ready = document.readyState === 'loading'
    ? new Promise(resolve => document.addEventListener('DOMContentLoaded',resolve,{once:true}))
    : Promise.resolve();
  const get = id => document.getElementById(id);
  const setText = (id,value) => {const el=get(id);if(el)el.textContent=value;};
  const setHTML = (id,value) => {const el=get(id);if(el)el.innerHTML=value;};
  function setLink(id,link) {
    const el=get(id);
    if(el && link && (link.href.startsWith('#') || link.href.startsWith('/'))) {
      el.href=link.href; el.textContent=link.text;
    }
  }
  function apply(theme) {
    if(!theme || theme.name!==menu) return;
    const style=get('tlc-base-theme');
    const hero=document.querySelector('.hero');
    const hinner=hero?.querySelector('.hero-inner');
    const feature=get('featuredCake');
    const container=feature?.querySelector('.container');
    const symbols=get('tlc-theme-symbols');
    if(!style || !hero || !hinner || !feature || !container) return;
    // All data and markup are fixed, locally generated files from the named
    // menu templates. There is no user input in this presentation loader.
    // Keep the permanent, local-search H1. Render the original occasion
    // statement as the prominent visual headline with the same named H1 style.
    const sourceCSS=typeof theme.css==='string'?theme.css:style.textContent;
    style.textContent=sourceCSS.replace(/\.hero h1|\.valentine-hero h1/g,
      selector=>selector+', '+selector.replace(' h1',' .tlc-theme-statement'));
    if(symbols) symbols.outerHTML=theme.symbols;
    for(const child of [...hero.children])if(child!==hinner)child.remove();
    hero.className=theme.heroClass;
    hinner.insertAdjacentHTML('beforebegin',theme.heroBefore);
    hinner.insertAdjacentHTML('afterend',theme.heroAfter);
    for(const child of [...feature.children])if(child!==container)child.remove();
    container.insertAdjacentHTML('beforebegin',theme.featuredOrnaments);
    const statement=get('tlc-theme-statement');
    if(statement){statement.textContent=theme.heading;statement.hidden=false;}
    setHTML('tlc-theme-intro',theme.introHTML);
    setHTML('tlc-theme-detail',theme.detailHTML);
    setLink('tlc-featured-cta',theme.primary);
    setLink('tlc-theme-secondary',theme.secondary);
    setText('tlc-season-heading',theme.cateringHeading);
    setText('tlc-theme-catering-description',theme.cateringDescription);
    setLink('tlc-theme-catering-primary',theme.cateringPrimary);
    setLink('tlc-theme-catering-secondary',theme.cateringSecondary);
    setText('tlc-season-eyebrow',theme.featuredEyebrow);
    setText('tlc-featured-heading',theme.featuredHeading);
    setText('tlc-featured-description',theme.featuredDescription);
    if(get('order'))get('order').style.background=theme.orderBackground;
    if(get('about'))get('about').style.background=theme.aboutBackground;
    document.documentElement.dataset.tlcTheme=menu;
  }
  // Fetch while the page parses. Apply only when both theme and DOM are ready.
  // A failed static request retains the original fallback presentation without
  // affecting menu selection or current orders.
  const themePromise=fetch('/assets/menu-themes/'+menu+'.json',{credentials:'same-origin'})
    .then(response=>{if(!response.ok)throw new Error('Theme unavailable');return response.json();});
  Promise.all([ready,themePromise]).then(([,theme])=>apply(theme)).catch(()=>{});
})();
