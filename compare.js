"use strict";
const bar = document.querySelector(".tools");
const options = {
  device: window.matchMedia("(max-width: 690px)").matches ? "sp" : "pc",
  area: "hero",
};
const cards = [...document.querySelectorAll("[data-plan]")];
const revision =
  new URLSearchParams(window.location.search).get("v") === "2" ? "?v=2" : "";
function update() {
  document.body.dataset.device = options.device;
  const isProfile = options.area === "doctors";
  for (const button of bar.querySelectorAll("button")) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.value === options[button.dataset.type]),
    );
  }
  for (const card of cards) {
    const id = card.dataset.plan;
    const link = card.querySelector(".visit");
    const image = link.querySelector("img");
    const src =
      "views/" + id + "-" + options.device + "-" + options.area + ".webp";
    link.querySelector("source").removeAttribute("srcset");
    image.src = src;
    image.alt =
      id.toUpperCase() +
      "案の" +
      (options.device === "pc" ? "PC" : "スマートフォン") +
      "で見た" +
      (isProfile ? "医師プロフィール" : "最初の画面");
    link.href = id + "/" + revision + (isProfile ? "#profiles" : "");
    card.querySelector(".open").firstChild.nodeValue =
      id.toUpperCase() + "案" + (isProfile ? "の医師を見る " : "を開く ");
  }
}
bar.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-type]");
  if (!button) return;
  options[button.dataset.type] = button.dataset.value;
  update();
});
update();
bar.hidden = false;
