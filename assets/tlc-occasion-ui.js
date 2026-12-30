/* Show a concise live promotion notice on the homepage, and an availability
 * notice on named occasion pages. No customer data or new external services.
 */
(function () {
  'use strict';
  function init() {
    const calendar = window.tlcOccasionCalendar;
    if (!calendar) return;
    const root = document.getElementById('tlc-promotion');
    if (root && window.TLC_PROMOTION) {
      const p = window.TLC_PROMOTION, label = calendar.labels[p.name];
      const title = document.getElementById('tlc-promotion-title');
      const dates = document.getElementById('tlc-promotion-dates');
      if (title) title.textContent = label + ' specials';
      if (dates) dates.textContent = calendar.formatDay(p.start) + ' – ' + calendar.formatDay(p.end) + ' · Made to order, subject to availability.';
      const active = window.TLC_ACTIVE_PROMOTIONS || [];
      if (active.length > 1) {
        const alt = document.getElementById('tlc-promotion-alternative');
        const other = active.find(x => x.name !== p.name);
        if (alt && other) {
          alt.href = '/' + other.name + '.html';
          alt.textContent = 'Also browse ' + calendar.labels[other.name] + ' specials';
          alt.hidden = false;
        }
      }
      root.hidden = false;
    }
    const note = document.getElementById('tlc-occasion-notice');
    const slug = document.body.dataset.tlcMenu;
    if (note && slug) {
      const w = calendar.windowFor(slug);
      if (!w) return;
      note.textContent = (w.isActive ? 'Promotion: ' : 'Seasonal preview · Next promotion: ')
        + calendar.formatDay(w.start) + ' – ' + calendar.formatDay(w.end,true)
        + '. ' + (w.isActive ? 'Please order early; availability is confirmed by Stacey.' : 'Please enquire about availability before placing an occasion order.');
      note.hidden = false;
      const browse = document.getElementById("tlc-current-menu");
      if (browse) browse.hidden = w.isActive;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
