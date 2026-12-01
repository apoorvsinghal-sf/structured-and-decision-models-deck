(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  const counter = document.getElementById('slideCounter');
  const progressBar = document.getElementById('progressBar');
  const themeBtn = document.getElementById('themeBtn');
  const THEME_KEY = 'decisions-struct-deck:theme';

  function initialIndex() {
    const raw = location.hash.replace(/^#\/?/, '');
    const n = Number.parseInt(raw, 10);
    if (!Number.isNaN(n) && n >= 1 && n <= total) return n - 1;
    const byId = slides.findIndex((s) => s.id && s.id === raw);
    return byId >= 0 ? byId : 0;
  }

  let current = initialIndex();

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeBtn) themeBtn.textContent = theme === 'light' ? '☾' : '☀';
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
  }

  try {
    const saved = localStorage.getItem(THEME_KEY);
    applyTheme(saved === 'dark' ? 'dark' : 'light');
  } catch {
    applyTheme('light');
  }

  function render() {
    slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
    counter.textContent = `${current + 1} / ${total}`;
    progressBar.style.width = `${((current + 1) / total) * 100}%`;
    const id = slides[current].id || String(current + 1);
    history.replaceState(null, '', `#${id}`);
  }

  function goTo(index) {
    current = Math.min(Math.max(index, 0), total - 1);
    render();
  }

  document.getElementById('prevBtn').addEventListener('click', () => goTo(current - 1));
  document.getElementById('nextBtn').addEventListener('click', () => goTo(current + 1));
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) {
      e.preventDefault();
      goTo(current + 1);
    } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
      e.preventDefault();
      goTo(current - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(total - 1);
    } else if (e.key.toLowerCase() === 't') {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
    } else if (e.key.toLowerCase() === 'f') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
    }
  });

  window.addEventListener('hashchange', () => {
    const idx = initialIndex();
    if (idx !== current) {
      current = idx;
      render();
    }
  });

  let touchStartX = null;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
    touchStartX = null;
  });

  render();
})();
