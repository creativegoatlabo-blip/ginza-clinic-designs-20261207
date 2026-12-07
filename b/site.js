(() => {
  const gallery = document.querySelector('[data-gallery]');
  const stage = gallery.querySelector('.stage');
  const slides = Array.from(gallery.querySelectorAll('.scene'));
  const count = gallery.querySelector('.album-count b');
  const caption = gallery.querySelector('.scene-jp');
  const announcement = gallery.querySelector('[data-announcement]');
  let current = 0;

  function display(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const selected = i === current;
      slide.classList.toggle('selected', selected);
      slide.setAttribute('aria-hidden', String(!selected));
    });
    const title = slides[current].dataset.caption;
    count.textContent = String(current + 1).padStart(2, '0');
    caption.textContent = title;
    announcement.textContent = (current + 1) + '枚目、' + title;
  }

  gallery.querySelectorAll('[data-direction]').forEach((button) => {
    button.addEventListener('click', () => display(current + Number(button.dataset.direction)));
  });
  gallery.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    display(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  let start = null;
  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  stage.addEventListener('pointercancel', () => { start = null; });
  stage.addEventListener('pointerup', (event) => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      display(current + (dx < 0 ? 1 : -1));
    }
  });

  const menu = document.querySelector('.mobile-nav');
  const toggle = document.querySelector('.menu-toggle');
  function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'メニューを開く');
  }
  toggle.addEventListener('click', () => {
    if (!menu.hidden) {
      closeMenu();
      return;
    }
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'メニューを閉じる');
  });
  menu.addEventListener('click', closeMenu);
  document.querySelector('.mob-doctors').addEventListener('click', closeMenu);
  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && !event.target.closest('.mast')) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      closeMenu();
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 851px)').addEventListener('change', (event) => {
    if (event.matches) closeMenu();
  });

  const film = document.querySelector('#beauty-film');
  const filmButton = document.querySelector('.film-toggle');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let userPaused = false;
  function syncFilmLabel() {
    const playing = !film.paused;
    filmButton.classList.toggle('playing', playing);
    filmButton.lastElementChild.textContent = playing ? '一時停止' : '再生';
    filmButton.setAttribute('aria-label', playing ? '美容イメージ映像を一時停止' : '美容イメージ映像を再生');
  }
  function playFilm() {
    const attempt = film.play();
    if (attempt) attempt.catch(syncFilmLabel);
  }
  function trackVisibility() {
    if (!visible || document.hidden) {
      film.pause();
    } else if (!userPaused && !reduce.matches && !navigator.connection?.saveData) {
      playFilm();
    }
  }
  film.addEventListener('play', syncFilmLabel);
  film.addEventListener('pause', syncFilmLabel);
  filmButton.addEventListener('click', () => {
    userPaused = !film.paused;
    if (userPaused) film.pause();
    else playFilm();
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) film.pause();
    else trackVisibility();
  });
  document.addEventListener('visibilitychange', trackVisibility);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      trackVisibility();
    }, { threshold: 0.12 }).observe(film);
  }
  syncFilmLabel();
})();
