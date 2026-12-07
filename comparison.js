(() => {
  const picker = document.querySelector(".chooser");
  const plans = document.querySelector("#plans");
  let device = window.matchMedia("(max-width: 600px)").matches ? "sp" : "pc";
  let area = "hero";
  function show() {
    plans.dataset.device = device;
    for (const btn of picker.querySelectorAll("button")) {
      const state = btn.dataset.type === "device" ? device : area;
      btn.setAttribute("aria-pressed", String(btn.dataset.value === state));
    }
    for (const card of plans.querySelectorAll("[data-plan]")) {
      const id = card.dataset.plan;
      const path = "previews/" + id + "-" + device + "-" + area + ".webp";
      card.querySelector("source").srcset = path;
      const img = card.querySelector("img");
      img.src = path;
      img.alt =
        id.toUpperCase() +
        "案の" +
        (device === "pc" ? "PC" : "スマートフォン") +
        "版、" +
        (area === "hero" ? "最初の画面" : "医師紹介");
      for (const a of card.querySelectorAll("a"))
        a.href = id + "/" + (area === "doctors" ? "#doctors" : "");
    }
  }
  picker.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    if (btn.dataset.type === "device") device = btn.dataset.value;
    else area = btn.dataset.value;
    show();
  });
  picker.hidden = false;
  show();
})();
