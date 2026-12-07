(() => {
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cover = document.querySelector(".cover");
  const covers = Array.from(cover.querySelectorAll(".diptych"));
  const coverChoices = Array.from(cover.querySelectorAll("[data-choice]"));

  function chooseCover(index) {
    covers.forEach((panel, i) => {
      panel.hidden = i !== index;
      panel.classList.toggle("reveal", i === index);
      coverChoices[i].setAttribute("aria-pressed", String(i === index));
    });
    cover.dataset.pair = String(index);
  }
  coverChoices.forEach((button, index) => {
    button.addEventListener("click", () => chooseCover(index));
  });

  const profiles = document.querySelector("#profiles");
  const rail = profiles.querySelector(".folio-rail");
  const folios = Array.from(rail.querySelectorAll(".folio"));
  const tabs = Array.from(profiles.querySelectorAll("[data-person]"));
  const previous = profiles.querySelector('[data-step="-1"]');
  const next = profiles.querySelector('[data-step="1"]');
  let visibleIndex = 0;
  let readingFrame = 0;

  function positionOf(index) {
    return (
      folios[index].getBoundingClientRect().left -
      folios[0].getBoundingClientRect().left
    );
  }

  function reflectPage(index) {
    visibleIndex = index;
    tabs.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    previous.disabled = index === 0;
    next.disabled = index === folios.length - 1;
  }

  function readRail() {
    readingFrame = 0;
    const position = rail.scrollLeft;
    const nearest = folios.reduce(
      (closest, item, i) =>
        Math.abs(positionOf(i) - position) <
        Math.abs(positionOf(closest) - position)
          ? i
          : closest,
      0,
    );
    reflectPage(nearest);
  }

  function showFolio(index, animate = true) {
    if (index < 0 || index >= folios.length) return;
    reflectPage(index);
    rail.scrollTo({
      left: positionOf(index),
      behavior: animate && !motion.matches ? "smooth" : "instant",
    });
  }

  function openPerson(link, event) {
    const id = link.hash.slice(1);
    const index = folios.findIndex((article) => article.id === id);
    if (
      index < 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    const fromCover = link.closest(".cover");
    const movement = motion.matches ? "instant" : "smooth";
    if (fromCover) {
      profiles.scrollIntoView({ block: "start", behavior: movement });
    } else if (window.matchMedia("(max-width:650px)").matches) {
      const tabsBottom = profiles
        .querySelector(".people-tools")
        .getBoundingClientRect().bottom;
      const pageTop = rail.getBoundingClientRect().top;
      if (pageTop < tabsBottom - 5)
        window.scrollBy({ top: pageTop - tabsBottom - 5, behavior: movement });
    }
    showFolio(index, !fromCover);
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  }
  document.querySelectorAll('a[href^="#profile-"]').forEach((link) => {
    link.addEventListener("click", (event) => openPerson(link, event));
  });
  previous.addEventListener("click", () => showFolio(visibleIndex - 1));
  next.addEventListener("click", () => showFolio(visibleIndex + 1));
  rail.addEventListener(
    "scroll",
    () => {
      if (!readingFrame) readingFrame = requestAnimationFrame(readRail);
    },
    { passive: true },
  );
  rail.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    showFolio(visibleIndex + (event.key === "ArrowRight" ? 1 : -1));
  });

  function restorePerson() {
    const index = folios.findIndex(
      (article) => "#" + article.id === location.hash,
    );
    if (index > -1) {
      showFolio(index, false);
      profiles.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  window.addEventListener("popstate", restorePerson);
  reflectPage(0);
  if (location.hash.startsWith("#profile-"))
    requestAnimationFrame(restorePerson);

  const menu = document.querySelector(".mobile-menu");
  menu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      menu.open = false;
    }),
  );
  document.addEventListener("pointerdown", (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });

  const bookingInFooter = document.querySelector(".end-contact");
  const mobileBooking = document.querySelector(".hand-contact");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        const showFooterOnly = entry.intersectionRatio > 0.85;
        root.classList.toggle("has-end-contact", showFooterOnly);
        mobileBooking.inert = showFooterOnly;
      },
      { threshold: [0, 0.85, 1] },
    ).observe(bookingInFooter);
  }

  const editorialSections = Array.from(
    document.querySelectorAll("[data-tone]"),
  );
  const topLinks = Array.from(document.querySelectorAll(".top-links a"));
  let toneFrame = 0;
  function setTone() {
    toneFrame = 0;
    const line = Math.min(window.innerHeight * 0.36, 320);
    const section =
      editorialSections.find((node) => {
        const bounds = node.getBoundingClientRect();
        return bounds.top <= line && bounds.bottom > line;
      }) || editorialSections[0];
    root.dataset.at = section.dataset.tone;
    topLinks.forEach((link) => {
      if (section.id && link.hash === "#" + section.id)
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function queueTone() {
    if (!toneFrame) toneFrame = requestAnimationFrame(setTone);
  }
  window.addEventListener("scroll", queueTone, { passive: true });
  window.addEventListener("resize", queueTone, { passive: true });
  setTone();

  const film = document.getElementById("clinic-film");
  const play = document.querySelector("[data-play]");
  const smallScreen = window.matchMedia("(max-width:650px)");
  let filmInView = false;
  let readerPaused = false;

  function setPoster() {
    film.poster =
      "../media/clinic-film" + (smallScreen.matches ? "-mobile" : "") + ".webp";
  }
  function labelFilm() {
    const on = !film.paused;
    play.dataset.state = on ? "on" : "off";
    play.lastElementChild.textContent = on ? "映像を一時停止" : "映像を再生";
    play.setAttribute(
      "aria-label",
      on ? "院内映像を一時停止" : "院内映像を再生",
    );
  }
  function startFilm() {
    const promise = film.play();
    if (promise) promise.catch(labelFilm);
  }
  function updateFilm() {
    if (!filmInView || document.hidden) film.pause();
    else if (
      !readerPaused &&
      !motion.matches &&
      !navigator.connection?.saveData
    )
      startFilm();
  }
  setPoster();
  film.controls = false;
  play.hidden = false;
  play.setAttribute("aria-controls", film.id);
  play.addEventListener("click", () => {
    readerPaused = !film.paused;
    if (readerPaused) film.pause();
    else startFilm();
  });
  ["play", "pause", "loadedmetadata"].forEach((event) =>
    film.addEventListener(event, labelFilm),
  );
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        filmInView = entry.isIntersecting;
        updateFilm();
      },
      { threshold: 0.18 },
    ).observe(film);
  }
  document.addEventListener("visibilitychange", updateFilm);
  motion.addEventListener("change", () => {
    if (motion.matches) film.pause();
    else updateFilm();
  });
  smallScreen.addEventListener("change", () => {
    setPoster();
    film.load();
    updateFilm();
  });
  labelFilm();
})();
