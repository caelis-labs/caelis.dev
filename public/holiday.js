(() => {
  const MAX_DELAY = 2147483000;
  const root = document.documentElement;
  if (window.__caelisHoliday) {
    window.__caelisHoliday.sync();
    return;
  }

  let timer = 0;
  let active = null;

  const isChristmas = (date) => date.getMonth() === 11 && date.getDate() === 25;
  const nextBoundary = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    if (month === 11 && day === 25) return new Date(year, 11, 26, 0, 0, 0, 0);
    return new Date(month === 11 && day > 25 ? year + 1 : year, 11, 25, 0, 0, 0, 0);
  };

  const clearTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
  };

  const apply = (on) => {
    if (on) root.dataset.holiday = 'christmas';
    else delete root.dataset.holiday;
    if (active !== null && active !== on) {
      window.dispatchEvent(new CustomEvent('caelis:holidaychange', { detail: { holiday: on ? 'christmas' : null } }));
    }
    active = on;
  };

  const sync = () => {
    clearTimer();
    const now = new Date();
    const on = isChristmas(now);
    apply(on);
    const remaining = nextBoundary(now).getTime() - now.getTime();
    if (!Number.isFinite(remaining)) return;
    timer = setTimeout(sync, Math.min(Math.max(remaining, 1), MAX_DELAY));
  };

  const onVisibility = () => {
    if (!document.hidden) sync();
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('focus', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('online', sync);
  window.addEventListener('pagehide', clearTimer);

  window.__caelisHoliday = { sync, isChristmas, nextBoundary };
  sync();
})();
