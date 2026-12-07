'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const smallHeader = window.matchMedia('(max-width: 850px)');
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-navigation');

function toggleMenu(open) {
  mobileMenu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
}

menuButton.addEventListener('click', () => toggleMenu(mobileMenu.hidden));
mobileMenu.addEventListener('click', event => {
  if (event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('click', event => {
  if (!mobileMenu.hidden && !event.target.closest('.masthead')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileMenu.hidden) {
    toggleMenu(false);
    menuButton.focus();
  }
});
smallHeader.addEventListener('change', () => toggleMenu(false));

const roomTrack = document.querySelector('#room-track');
const roomPhotos = Array.from(roomTrack.children);
const roomCount = document.querySelector('.count');
const roomName = document.querySelector('.room-name');
let roomIndex = 0;
let scrollSettled;

function showCaption(index) {
  roomIndex = index;
  roomCount.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(roomPhotos.length).padStart(2, '0');
  roomName.textContent = roomPhotos[index].dataset.caption;
}

function turnRoom(direction) {
  const next = (roomIndex + direction + roomPhotos.length) % roomPhotos.length;
  const jump = reducedMotion.matches || Math.abs(next - roomIndex) > 1;
  showCaption(next);
  roomTrack.scrollTo({left: next * roomTrack.clientWidth, behavior: jump ? 'auto' : 'smooth'});
}

document.querySelectorAll('[data-slide]').forEach(button => {
  button.addEventListener('click', () => turnRoom(Number(button.dataset.slide)));
});
roomTrack.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    turnRoom(event.key === 'ArrowRight' ? 1 : -1);
  }
});
roomTrack.addEventListener('scroll', () => {
  window.clearTimeout(scrollSettled);
  scrollSettled = window.setTimeout(() => {
    const next = Math.max(0, Math.min(roomPhotos.length - 1, Math.round(roomTrack.scrollLeft / roomTrack.clientWidth)));
    if (next !== roomIndex) showCaption(next);
  }, 140);
}, {passive:true});

const film = document.querySelector('#beauty-video');
const filmButton = document.querySelector('.film-control');
const filmIcon = filmButton.querySelector('.film-icon');
const filmWord = filmButton.querySelector('.film-word');
let manualPause = false;
let filmIsVisible = false;

function syncFilmButton() {
  const playing = !film.paused;
  filmButton.setAttribute('aria-label', playing ? '映像を一時停止' : '映像を再生');
  filmIcon.textContent = playing ? 'Ⅱ' : '▷';
  filmWord.textContent = playing ? '一時停止' : '再生';
}

function startFilm() {
  const request = film.play();
  if (request) request.catch(syncFilmButton);
}

filmButton.addEventListener('click', () => {
  if (film.paused) {
    manualPause = false;
    startFilm();
  } else {
    manualPause = true;
    film.pause();
  }
});
film.addEventListener('play', syncFilmButton);
film.addEventListener('pause', syncFilmButton);
film.addEventListener('error', () => { filmButton.hidden = true; });

if ('IntersectionObserver' in window) {
  const viewFilm = new IntersectionObserver(entries => {
    filmIsVisible = entries[0].isIntersecting;
    if (!filmIsVisible) film.pause();
    else if (!reducedMotion.matches && !manualPause && !document.hidden) startFilm();
  }, {threshold:.32});
  viewFilm.observe(film);
  const enter = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (!reducedMotion.matches) entry.target.classList.add('arriving');
      enter.unobserve(entry.target);
    });
  }, {threshold:.23});
  document.querySelectorAll('.split-heading,.doctor-body,.room-head,.care-index,.visit-content').forEach(element => enter.observe(element));
}
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) film.pause();
  else if (filmIsVisible && !manualPause && !document.hidden) startFilm();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) film.pause();
  else if (filmIsVisible && !manualPause && !reducedMotion.matches) startFilm();
});
