"use strict";

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const narrowMenu = window.matchMedia("(max-width: 900px)");
const mast = document.querySelector(".site-head");
const menu = document.querySelector("#layer-nav");
const menuTrigger = document.querySelector(".menu-key");

function setMenu(open) {
  menu.hidden = !open;
  menuTrigger.setAttribute("aria-expanded", String(open));
  menuTrigger.setAttribute(
    "aria-label",
    open ? "メニューを閉じる" : "メニューを開く",
  );
}
menuTrigger.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (e) => {
  if (!menu.hidden && !mast.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !menu.hidden) {
    setMenu(false);
    menuTrigger.focus();
  }
});
narrowMenu.addEventListener("change", () => setMenu(false));

const chooser = document.querySelector(".person-selector");
const choices = Array.from(chooser.querySelectorAll(".person-key"));
const profiles = Array.from(document.querySelectorAll(".person-panel"));

function pickDoctor(index, keyboard = false) {
  choices.forEach((key, i) => {
    const active = index === i;
    key.setAttribute("aria-selected", String(active));
    key.tabIndex = active ? 0 : -1;
    profiles[i].hidden = !active;
    profiles[i].classList.toggle("panel-enter", active);
  });
  if (keyboard) choices[index].focus();
}
chooser.setAttribute("role", "tablist");
choices.forEach((key, i) => {
  key.setAttribute("role", "tab");
  key.setAttribute("aria-controls", profiles[i].id);
  profiles[i].setAttribute("role", "tabpanel");
  profiles[i].setAttribute("aria-labelledby", key.id);
  key.addEventListener("click", (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    pickDoctor(i);
  });
  key.addEventListener("keydown", (e) => {
    let next;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      next = (i + choices.length - 1) % choices.length;
    if (e.key === "ArrowRight" || e.key === "ArrowDown")
      next = (i + 1) % choices.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = choices.length - 1;
    if (e.key === " ") next = i;
    if (next !== undefined) {
      e.preventDefault();
      pickDoctor(next, true);
    }
  });
});
function useAddressedProfile() {
  const i = profiles.findIndex((article) => "#" + article.id === location.hash);
  if (i >= 0) pickDoctor(i);
  return i;
}
if (useAddressedProfile() < 0) pickDoctor(0);
window.addEventListener("hashchange", useAddressedProfile);
document.documentElement.classList.add("enhanced");

const sceneList = document.querySelector("#exhibit");
const scenes = Array.from(sceneList.children);
const count = document.querySelector("#room-page");
const caption = document.querySelector("#room-title");
let showing = 0;
let stopTimer;

function describeScene(i) {
  showing = i;
  count.textContent = String(i + 1).padStart(2, "0");
  caption.textContent = scenes[i].querySelector("figcaption").textContent;
}
function turnScene(offset) {
  const next = (showing + offset + scenes.length) % scenes.length;
  const direct = Math.abs(next - showing) > 1 || motionPreference.matches;
  describeScene(next);
  sceneList.scrollTo({
    left: scenes[next].offsetLeft,
    behavior: direct ? "instant" : "smooth",
  });
}
document.querySelectorAll("[data-turn]").forEach((btn) => {
  btn.addEventListener("click", () => turnScene(Number(btn.dataset.turn)));
});
sceneList.addEventListener(
  "scroll",
  () => {
    clearTimeout(stopTimer);
    stopTimer = window.setTimeout(() => {
      const x = sceneList.scrollLeft;
      const near = scenes.reduce(
        (best, scene, i) =>
          Math.abs(scene.offsetLeft - x) < Math.abs(scenes[best].offsetLeft - x)
            ? i
            : best,
        0,
      );
      if (near !== showing) describeScene(near);
    }, 150);
  },
  { passive: true },
);
sceneList.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    turnScene(e.key === "ArrowLeft" ? -1 : 1);
  }
});

const film = document.querySelector("#clinic-movie");
const filmFrame = film.parentElement;
const filmKey = document.querySelector("#film-key");
let held = false;
let inView = false;
function filmLabel() {
  const running = !film.paused;
  filmKey.setAttribute(
    "aria-label",
    running ? "院内映像を一時停止" : "院内映像を再生",
  );
  filmKey.querySelector(".film-symbol").textContent = running ? "Ⅱ" : "▷";
  filmKey.querySelector(".film-action").textContent = running
    ? "一時停止"
    : "再生";
}
function start() {
  const task = film.play();
  if (task) task.catch(filmLabel);
}
function playWhenReady() {
  if (!inView || document.hidden || held || motionPreference.matches)
    film.pause();
  else start();
}
filmKey.addEventListener("click", () => {
  if (film.paused) {
    held = false;
    start();
  } else {
    held = true;
    film.pause();
  }
});
film.addEventListener("playing", () => {
  filmFrame.classList.add("has-frame");
  filmLabel();
});
film.addEventListener("pause", filmLabel);
film.addEventListener("error", () => {
  filmFrame.classList.remove("has-frame");
  filmKey.hidden = true;
});
motionPreference.addEventListener("change", playWhenReady);
document.addEventListener("visibilitychange", playWhenReady);
if ("IntersectionObserver" in window) {
  const filmVisibility = new IntersectionObserver(
    (records) => {
      inView = records[0].isIntersecting;
      playWhenReady();
    },
    { threshold: 0.3 },
  );
  filmVisibility.observe(filmFrame);
}

const surfaces = Array.from(document.querySelectorAll("[data-surface]"));
const handset = matchMedia("(max-width: 650px)");
const dock = document.querySelector(".phone-dock");
const finalChannels = Array.from(
  document.querySelectorAll("#visit-contact .contact-action"),
);

function syncDock() {
  const wasParked = dock.classList.contains("parked");
  const visibleBottom = window.visualViewport
    ? window.visualViewport.height
    : innerHeight;
  const usableBottom = visibleBottom - (wasParked ? 0 : dock.offsetHeight);
  const top = mast.offsetHeight;
  const bothInView =
    handset.matches &&
    finalChannels.every((action) => {
      const bounds = action.getBoundingClientRect();
      return bounds.top >= top && bounds.bottom <= usableBottom + 1;
    });
  if (wasParked !== bothInView) {
    dock.classList.toggle("parked", bothInView);
    dock.inert = bothInView;
    if (bothInView) dock.setAttribute("aria-hidden", "true");
    else dock.removeAttribute("aria-hidden");
  }
}
let requested = false;
function syncChrome() {
  requested = false;
  syncDock();
  const baseline = mast.offsetHeight + 20;
  const active = surfaces.find((el) => {
    const box = el.getBoundingClientRect();
    return box.top <= baseline && box.bottom > baseline;
  });
  const tone = active ? active.dataset.surface : "night";
  if (mast.dataset.tone !== tone) {
    mast.dataset.tone = tone;
    document.querySelector('meta[name="theme-color"]').content =
      tone === "night" ? "#111925" : "#f1f5f7";
  }
}
function requestSync() {
  if (!requested) {
    requested = true;
    window.requestAnimationFrame(syncChrome);
  }
}
window.addEventListener("scroll", requestSync, { passive: true });
window.addEventListener("resize", requestSync);
window.visualViewport?.addEventListener("resize", requestSync);
window.addEventListener("pageshow", requestSync);
syncChrome();
