// Runs before first paint so the page never flashes the wrong theme.
(() => { let t = null; try { t = localStorage.getItem('rt-theme'); } catch {}
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; })();
