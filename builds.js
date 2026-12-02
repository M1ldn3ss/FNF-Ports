// "Last updated · build" line on the home page cards and on each mod's page (data: builds.json).
(function () {
  var MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  function nice(d) { var p = d.split("-"); return (+p[2]) + " " + MONTHS[+p[1] - 1] + " " + p[0]; }
  function line(e) {
    if (!e) return "";
    var dates = [], parts = [];
    if (e.web) { dates.push(e.web.date); if (e.web.build) parts.push("WEB BUILD " + e.web.build); }
    if (e.android) { dates.push(e.android.date); if (e.android.build) parts.push("APK BUILD " + e.android.build); }
    if (!dates.length) return "";
    dates.sort();
    return "LAST UPDATED " + nice(dates[dates.length - 1]) + (parts.length ? " · " + parts.join(" · ") : "");
  }
  function key(href) { var m = /([a-z0-9-]+)\.html/.exec(href || ""); return m ? m[1] : null; }
  fetch("builds.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (data) {
    // home page cards
    document.querySelectorAll("a.port").forEach(function (card) {
      var text = line(data[key(card.getAttribute("href"))]);
      var body = card.querySelector(".body");
      if (!text || !body) return;
      var el = document.createElement("span");
      el.className = "buildinfo";
      el.textContent = text;
      body.insertBefore(el, body.querySelector(".go"));
    });
    // a mod's own page
    var hero = document.querySelector(".port-hero .pills");
    var text = line(data[key(location.pathname)]);
    if (hero && text) {
      var el = document.createElement("div");
      el.className = "buildinfo hero-build";
      el.textContent = text;
      hero.parentNode.insertBefore(el, hero.nextSibling);
    }
  }).catch(function () {});
})();
