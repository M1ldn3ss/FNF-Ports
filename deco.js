// Decorations shared by every page.
// FNF arrow notes (left, down, up, right in their note colours) drift up behind the big header.
(function () {
  if (document.documentElement.classList.contains("embed")) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var hero = document.querySelector(".menu-hero, .port-hero, .page-head");
  if (!hero) return;

  // one arrow shape (pointing left); the other directions are rotations of it
  var ARROW = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 50 L52 10 L52 32 L92 32 L92 68 L52 68 L52 90 Z" ' +
    'fill="currentColor" stroke="#0b0718" stroke-width="7" stroke-linejoin="round"/></svg>';
  var NOTES = [
    { cls: "n-left", turn: 0 },
    { cls: "n-down", turn: -90 },
    { cls: "n-up", turn: 90 },
    { cls: "n-right", turn: 180 }
  ];

  var layer = document.createElement("div");
  layer.className = "float-notes";
  layer.setAttribute("aria-hidden", "true");
  var count = window.innerWidth < 700 ? 8 : 16;
  for (var i = 0; i < count; i++) {
    var n = NOTES[i % 4];
    var el = document.createElement("span");
    el.className = "fnote " + n.cls;
    var size = 30 + Math.round(Math.random() * 46);
    el.style.left = (Math.random() * 96).toFixed(1) + "%";
    el.style.width = el.style.height = size + "px";
    el.style.setProperty("--turn", n.turn + "deg");
    el.style.setProperty("--sway", (Math.random() * 60 - 30).toFixed(0) + "px");
    el.style.animationDuration = (11 + Math.random() * 12).toFixed(1) + "s";
    el.style.animationDelay = (-Math.random() * 20).toFixed(1) + "s";
    el.style.opacity = (0.35 + Math.random() * 0.35).toFixed(2);
    el.innerHTML = ARROW;
    layer.appendChild(el);
  }
  hero.insertBefore(layer, hero.firstChild.nextSibling);
})();
