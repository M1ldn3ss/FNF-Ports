// Indie Cross menu music for the site.
// Browsers block sound until the visitor clicks or taps, so it starts on the first interaction.
// The on/off choice and the volume are remembered, and the song carries on from the same spot between pages.
(function () {
  if (document.documentElement.classList.contains("embed")) return; // shown inside the game page: the game has its own music
  var KEY_OFF = "fnfports-music-off";
  var KEY_TIME = "fnfports-music-time";
  var KEY_VOL = "fnfports-music-volume";

  var volume = parseFloat(localStorage.getItem(KEY_VOL));
  if (isNaN(volume)) volume = 0.35;

  var audio = new Audio("audio/menu.mp3");
  audio.loop = true;
  audio.preload = "auto";

  // iPhones / iPads ignore audio.volume, so only there the volume goes through Web Audio.
  // Everywhere else the plain volume is used (the mixer can stay muted on some browsers).
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var ctx = null, gain = null;
  function setupMixer() {
    if (ctx || !IOS) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(audio).connect(gain);
      gain.connect(ctx.destination);
    } catch (e) { ctx = null; gain = null; }
  }
  function getLevel() { return gain ? gain.gain.value : audio.volume; }
  function setLevel(v) {
    v = Math.max(0, Math.min(1, v));
    if (gain) gain.gain.value = v; else audio.volume = v;
  }
  if (!gain) audio.volume = 0;

  var off = localStorage.getItem(KEY_OFF) === "1";
  var started = false;

  var box = document.createElement("div");
  box.className = "music-box";
  box.innerHTML =
    '<button type="button" class="music-btn"><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="txt"></span></button>' +
    '<input type="range" class="music-vol" min="0" max="100" step="1" aria-label="Music volume" title="Music volume">';
  var btn = box.querySelector(".music-btn");
  var slider = box.querySelector(".music-vol");
  slider.value = Math.round(volume * 100);
  var header = document.querySelector(".topbar .wrap");
  if (header) header.appendChild(box);

  function render() {
    var playing = started && !audio.paused;
    btn.classList.toggle("on", playing);
    box.classList.toggle("on", playing);
    btn.querySelector(".txt").textContent = off ? "MUSIC OFF" : (playing ? "MUSIC ON" : "TAP FOR MUSIC");
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    btn.title = off ? "Turn the menu music on" : "Turn the menu music off";
    slider.style.setProperty("--fill", slider.value + "%");
  }

  var fading = 0;
  function fadeTo(target, done) {
    var id = ++fading, steps = 0;
    var step = function () {
      if (id !== fading) return; // a newer fade took over
      var cur = getLevel();
      if (++steps > 90 || Math.abs(cur - target) < 0.02) { setLevel(target); if (done) done(); return; }
      setLevel(cur + (target - cur) * 0.12);
      requestAnimationFrame(step);
    };
    step();
  }

  function play() {
    if (off) return;
    setupMixer();
    if (ctx && ctx.state === "suspended") ctx.resume();
    var t = parseFloat(sessionStorage.getItem(KEY_TIME) || "0");
    if (!started && t > 0) { try { audio.currentTime = t; } catch (e) {} }
    var p = audio.play();
    var ok = function () { started = true; fadeTo(volume); render(); };
    if (p && p.then) p.then(ok).catch(render); else ok();
  }

  function stop() {
    fadeTo(0, function () { audio.pause(); render(); });
  }

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (!off && started && !audio.paused) {
      off = true; localStorage.setItem(KEY_OFF, "1"); stop();
    } else {
      off = false; localStorage.removeItem(KEY_OFF); play();
    }
    render();
  });

  slider.addEventListener("input", function () {
    volume = slider.value / 100;
    localStorage.setItem(KEY_VOL, String(volume));
    fading++; // stop any fade so the slider wins straight away
    if (started && !audio.paused) setLevel(volume);
    render();
  });
  // moving the slider shouldn't count as the "first tap" that starts the music when it is off
  slider.addEventListener("pointerdown", function (e) { e.stopPropagation(); });

  // start on the visitor's first click / tap / key press anywhere on the page
  function firstTouch(e) {
    if (e && e.target && box.contains(e.target)) return; // the button and slider handle themselves
    document.removeEventListener("pointerdown", firstTouch, true);
    document.removeEventListener("keydown", firstTouch, true);
    // the mixer can only make sound after a tap: wake it up if the song already started on its own
    if (ctx && ctx.state === "suspended") ctx.resume();
    if (!started) play();
  }
  document.addEventListener("pointerdown", firstTouch, true);
  document.addEventListener("keydown", firstTouch, true);
  // iPhone only unlocks sound on some kinds of tap: keep waking the mixer on every tap / click until it runs
  ["touchend", "click", "pointerup", "keydown"].forEach(function (type) {
    document.addEventListener(type, function () {
      if (ctx && ctx.state !== "running") ctx.resume();
      if (!started && !off) play();
    }, true);
  });

  // keep the position so the next page carries on where this one left off
  function saveTime() { if (started) sessionStorage.setItem(KEY_TIME, String(audio.currentTime)); }
  window.addEventListener("pagehide", saveTime);
  setInterval(saveTime, 1000);

  audio.addEventListener("play", render);
  audio.addEventListener("pause", render);

  // pages already visited this session can try to carry on straight away (allowed when the browser permits it)
  if (!off && sessionStorage.getItem(KEY_TIME)) play();
  render();
})();

// The little Bendy in the corner: hovering over him has a 1 in 10 chance of his cutout sound from the mod.
// Clicking him just opens the report page. Phones can't hover: the first tap is the "hover", a second tap opens it.
(function () {
  var peek = document.querySelector(".peek");
  if (!peek) return;
  var sound = new Audio("audio/cutout.mp3");
  sound.preload = "auto";
  var touchArmed = false;

  function maybeBoo() {
    if (Math.random() >= 0.1) return;
    peek.classList.add("boo");
    try { sound.currentTime = 0; } catch (err) {}
    var p = sound.play(); // browsers only allow it after the visitor has tapped / clicked the page once
    if (p && p.catch) p.catch(function () {});
    setTimeout(function () { peek.classList.remove("boo"); }, 1400);
  }

  peek.addEventListener("mouseenter", maybeBoo);
  peek.addEventListener("touchstart", function (e) {
    if (touchArmed) return; // second tap: let it open the page
    touchArmed = true;
    e.preventDefault();
    peek.classList.add("peeked");
    maybeBoo();
    setTimeout(function () { touchArmed = false; peek.classList.remove("peeked"); }, 4000);
  }, { passive: false });
})();

// "New port!" announcements: the newest one the visitor hasn't closed slides in at the top of every page.
// To announce a new mod, add a line at the top of the list.
(function () {
  var NEWS = [
    { id: "doki-web-2026-11-30", text: "NEW: Doki Doki Takeover BAD ENDING is now playable in your browser!", link: "doki-takeover.html", button: "PLAY" },
    { id: "three-ports-2026-11-30", text: "NEW PORTS: Vs Afton, Doki Doki Takeover and Mario's Madness are out for Android (experimental)!", link: "index.html#ports", button: "SEE THEM" },
    { id: "ourple-guy-2026-11-30", text: "NEW PORT: Vs Ourple Guy is out for Android (experimental)!", link: "ourple-guy.html", button: "SEE IT" }
  ];
  if (document.documentElement.classList.contains("embed")) return;
  var KEY = "fnfports-news-seen";
  var seen = {};
  try { seen = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  var item = null;
  for (var i = 0; i < NEWS.length; i++) if (!seen[NEWS[i].id]) { item = NEWS[i]; break; }
  if (!item) return;
  // already on that page: count it as seen
  if (location.pathname.split("/").pop() === item.link) { seen[item.id] = 1; localStorage.setItem(KEY, JSON.stringify(seen)); return; }

  var bar = document.createElement("div");
  bar.className = "news";
  bar.setAttribute("role", "status");
  bar.innerHTML = '<span class="news-tag">NEW</span><span class="news-text"></span>' +
    '<a class="news-go"></a><button type="button" class="news-x" aria-label="Close">✕</button>';
  bar.querySelector(".news-text").textContent = item.text.replace(/^NEW PORT:\s*/, "");
  var go = bar.querySelector(".news-go");
  go.textContent = item.button || "SEE IT";
  go.href = item.link;
  function done() { seen[item.id] = 1; localStorage.setItem(KEY, JSON.stringify(seen)); }
  go.addEventListener("click", done);
  bar.querySelector(".news-x").addEventListener("click", function () {
    done(); bar.classList.remove("show"); setTimeout(function () { bar.remove(); }, 400);
  });
  document.body.appendChild(bar);
  setTimeout(function () { bar.classList.add("show"); }, 600);
})();
