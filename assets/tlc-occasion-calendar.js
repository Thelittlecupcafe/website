/* The Little Cup Café — recurring Australian promotion dates.
 * Date-only UTC arithmetic avoids daylight-saving drift. The visitor's current
 * business date is always determined in Australia/Sydney, not their local zone.
 * Start and finish dates are inclusive. Easter takes priority if its window
 * overlaps Mother's Day; the latter resumes immediately after Easter Monday.
 */
(function () {
  'use strict';
  const DAY = 86400000;
  const timeZone = 'Australia/Sydney';
  const labels = Object.freeze({
    summer: 'Summer', autumn: 'Autumn', winter: 'Winter', spring: 'Spring',
    'valentines-day': 'Valentine’s Day', easter: 'Easter',
    'mothers-day': 'Mother’s Day', 'fathers-day': 'Father’s Day', christmas: 'Christmas'
  });
  const day = (year, month, date) => Date.UTC(year, month - 1, date) / DAY;
  function partsAt(instant = new Date()) {
    const parts = new Intl.DateTimeFormat('en-AU', {timeZone, year:'numeric', month:'numeric', day:'numeric'}).formatToParts(instant);
    const part = name => Number(parts.find(p => p.type === name).value);
    return {year:part('year'), month:part('month'), date:part('day')};
  }
  function sunday(year, month, nth) {
    const first = day(year, month, 1);
    const weekday = new Date(first * DAY).getUTCDay();
    return first + ((7 - weekday) % 7) + (nth - 1) * 7;
  }
  // Gregorian Easter Sunday (Meeus/Jones/Butcher computus).
  function easterSunday(year) {
    const a = year % 19, b = Math.floor(year / 100), c = year % 100,
      d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19*a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2*e + 2*i - h - k) % 7,
      m = Math.floor((a + 11*h + 22*l) / 451), q = h + l - 7*m + 114;
    return day(year, Math.floor(q / 31), (q % 31) + 1);
  }
  function periods(year) {
    const easter = easterSunday(year), mothers = sunday(year, 5, 2), fathers = sunday(year, 9, 1);
    return [
      {name:'valentines-day', start:day(year,1,20), end:day(year,2,14)},
      {name:'easter', start:easter-28, end:easter+1},
      {name:'mothers-day', start:mothers-21, end:mothers},
      {name:'fathers-day', start:fathers-21, end:fathers},
      {name:'christmas', start:day(year,11,14), end:day(year,12,25)}
    ];
  }
  function current(instant = new Date()) {
    const p = partsAt(instant), today = day(p.year,p.month,p.date);
    const season = p.month===12 || p.month<=2 ? 'summer' : p.month<=5 ? 'autumn' : p.month<=8 ? 'winter' : 'spring';
    const active = periods(p.year).filter(w => today >= w.start && today <= w.end);
    return {name:active.length ? active[0].name : season, season,
      promotion:active[0] || null, active, today, year:p.year};
  }
  function windowFor(name, instant = new Date()) {
    const c = current(instant);
    let range = periods(c.year).find(p => p.name===name);
    if (!range) return null;
    if (c.today > range.end) range = periods(c.year+1).find(p => p.name===name);
    return {...range, isActive:c.today>=range.start && c.today<=range.end};
  }
  function formatDay(serial, withYear=false) {
    return new Intl.DateTimeFormat('en-AU',{timeZone:'UTC',day:'numeric',month:'long',...(withYear ? {year:'numeric'} : {})}).format(new Date(serial * DAY));
  }
  window.tlcOccasionCalendar = Object.freeze({labels, current, periods, windowFor, formatDay});
})();
