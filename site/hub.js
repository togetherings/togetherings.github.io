// The hub's filters: themes, a search box, and "Surprise me". Without JavaScript every game is still listed,
// by subject; these tools only show once this script runs.
(function () {
  "use strict";
  var tools = document.querySelector(".tools");
  if (!tools) return;
  tools.hidden = false;

  var theme = "";
  var find = document.getElementById("find");
  var nothing = document.getElementById("nothing");
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".themes button"));
  var shelves = Array.prototype.slice.call(document.querySelectorAll(".shelf:not(.kits)"));

  // Lower case without accents, as the build writes data-search.
  function plain(text) {
    return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function update() {
    var words = plain(find.value).split(/\s+/).filter(Boolean);
    var shown = 0;
    shelves.forEach(function (shelf) {
      var inShelf = 0;
      shelf.querySelectorAll(".card").forEach(function (card) {
        var themes = (card.getAttribute("data-themes") || "").split(" ");
        var text = card.getAttribute("data-search") || "";
        var ok = (!theme || themes.indexOf(theme) >= 0) &&
                 words.every(function (w) { return text.indexOf(w) >= 0; });
        card.hidden = !ok;
        if (ok) inShelf++;
      });
      shelf.hidden = inShelf === 0;
      shown += inShelf;
    });
    nothing.hidden = shown > 0;
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      theme = button.getAttribute("data-theme");
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      update();
    });
  });
  find.addEventListener("input", update);

  document.getElementById("surprise").addEventListener("click", function () {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".shelf:not(.kits) .card"))
      .filter(function (c) { return !c.hidden && !c.closest(".shelf").hidden; });
    if (!cards.length) return;
    var pick = cards[Math.floor(Math.random() * cards.length)];
    document.querySelectorAll(".card.flash").forEach(function (c) { c.classList.remove("flash"); });
    pick.classList.add("flash");
    pick.scrollIntoView({ block: "center" });
    pick.querySelector("h3 a").focus({ preventScroll: true });
  });

  // "Try next" links: if the game is hidden by a filter, clear the filters first.
  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest('a[href^="#g-"]');
    if (!link) return;
    var target = document.getElementById(link.getAttribute("href").slice(1));
    if (target && (target.hidden || target.closest(".shelf").hidden)) {
      theme = "";
      find.value = "";
      buttons.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === 0)); });
      update();
    }
    if (target) {
      document.querySelectorAll(".card.flash").forEach(function (c) { c.classList.remove("flash"); });
      target.classList.add("flash");
    }
  });
})();
