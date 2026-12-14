(function () {
  function parseLocalDate(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
  }

  function daysInMonth(year, monthIndex0) {
    return new Date(year, monthIndex0 + 1, 0).getDate();
  }

  function addCalendarMonths(baseDate, monthsToAdd) {
    const targetMonthIndex = baseDate.getMonth() + monthsToAdd;
    const targetYear = baseDate.getFullYear() + Math.floor(targetMonthIndex / 12);
    const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
    const day = Math.min(baseDate.getDate(), daysInMonth(targetYear, normalizedMonth));
    return new Date(targetYear, normalizedMonth, day, 0, 0, 0, 0);
  }

  function computeElapsed(startDate, now) {
    if (now < startDate) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, totalMonths: 0 };
    }
    let totalMonths = (now.getFullYear() - startDate.getFullYear()) * 12 + (now.getMonth() - startDate.getMonth());
    if (addCalendarMonths(startDate, totalMonths) > now) totalMonths -= 1;

    const anchor = addCalendarMonths(startDate, Math.max(0, totalMonths));
    let rem = Math.max(0, now.getTime() - anchor.getTime());
    const days = Math.floor(rem / 86400000);
    rem %= 86400000;
    const hours = Math.floor(rem / 3600000);
    rem %= 3600000;
    const minutes = Math.floor(rem / 60000);
    const seconds = Math.floor((rem % 60000) / 1000);

    return {
      years: Math.floor(totalMonths / 12),
      months: totalMonths % 12,
      days,
      hours,
      minutes,
      seconds,
      totalMonths
    };
  }

  function getNextAnniversary(startDate, now) {
    let y = now.getFullYear();
    let m = now.getMonth();
    const build = (yr, mo) => new Date(yr, mo, Math.min(startDate.getDate(), daysInMonth(yr, mo)), 0, 0, 0, 0);
    let target = build(y, m);
    if (target <= now) {
      m += 1;
      if (m > 11) { m = 0; y += 1; }
      target = build(y, m);
    }
    return target;
  }

  window.SnoopyTimer = { parseLocalDate, computeElapsed, getNextAnniversary };
})();
