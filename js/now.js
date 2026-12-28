/* Which occasion is on now. Runs first on the home page and on every occasion's own page.
   While an occasion is on, the home page opens it. When it ends, the home page is the family page again,
   and the occasion's page becomes a memory: it can be read, but it takes no new wishes.
   `from` is the date it may first show and `day` is the day itself, both beginning at midnight in India.
   It ends after 2 days, the day itself and the day after, unless `days` gives another number. */
{
  const OCCASIONS = [
    { at: 'new-year-2027/', from: '2026-12-28', day: '2027-01-01' },
  ];
  const DAYS = 2;
  const midnight = d => Date.parse(d + 'T00:00:00+05:30'), end = o => midnight(o.day) + (o.days || DAYS) * 864e5;
  const root = document.documentElement, here = root.dataset.at || '';   // '' on the home page
  /* On the home page: the occasion to open, or ''. On an occasion's page: 'memory' once it has ended, or ''. */
  const state = () => {
    const t = Date.now();
    if (here) return OCCASIONS.some(o => o.at === here && t >= end(o)) ? 'memory' : '';
    return OCCASIONS.find(o => t >= midnight(o.from) && t < end(o))?.at || '';
  };
  const first = state();
  if (here) root.classList.toggle('memory', first === 'memory');
  else if (first) location.replace(first + location.hash);
  /* A page left open past the change moves on by itself, but never while someone is writing or reading */
  const look = () => { if (state() !== first && !document.hidden && window.App?.ready && App.view === 'home' && !document.body.classList.contains('free') && !document.querySelector('dialog[open]')) here ? location.replace('../') : location.reload(); };
  document.addEventListener('visibilitychange', look); setInterval(look, 30000);
}
