// Indie Cross menu music for the site.
// Browsers block sound until the visitor clicks or taps, so it starts on the first interaction.
// The on/off choice is remembered, and the song carries on from the same spot between pages.
(function () {
  if (document.documentElement.classList.contains("embed")) return; // shown inside the game page: the game has its own music
  var KEY_OFF = "fnfports-music-off";
  var KEY_TIME = "fnfports-music-time";
  var VOLUME = 0.35;

  var audio = new Audio("audio/menu.mp3");
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0;

  var off = localStorage.getItem(KEY_OFF) === "1";
  var started = false;

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "music-btn";
  btn.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="txt"></span>';
  var header = document.querySelector(".topbar .wrap");
  if (header) header.appendChild(btn);

  function render() {
    var playing = started && !audio.paused;
    btn.classList.toggle("on", playing);
    btn.querySelector(".txt").textContent = off ? "MUSIC OFF" : (playing ? "MUSIC ON" : "TAP FOR MUSIC");
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    btn.title = off ? "Turn the menu music on" : "Turn the menu music off";
  }

  function fadeTo(target, done) {
    var steps = 0;
    var step = function () {
      // iPhone Safari ignores volume changes, so give up after a short while instead of looping forever
      if (++steps > 60) { if (done) done(); return; }
      var v = audio.volume + (target > audio.volume ? 0.03 : -0.05);
      if ((target > audio.volume && v >= target) || (target <= audio.volume && v <= target)) {
        audio.volume = Math.max(0, Math.min(1, target));
        if (done) done();
        return;
      }
      audio.volume = Math.max(0, Math.min(1, v));
      requestAnimationFrame(step);
    };
    step();
  }

  function play() {
    if (off) return;
    var t = parseFloat(sessionStorage.getItem(KEY_TIME) || "0");
    if (!started && t > 0) { try { audio.currentTime = t; } catch (e) {} }
    var p = audio.play();
    if (p && p.then) {
      p.then(function () { started = true; fadeTo(VOLUME); render(); }).catch(render);
    } else { started = true; fadeTo(VOLUME); render(); }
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

  // start on the visitor's first click / tap / key press anywhere on the page
  function firstTouch(e) {
    if (e && e.target && btn.contains(e.target)) return; // the button handles its own clicks
    document.removeEventListener("pointerdown", firstTouch, true);
    document.removeEventListener("keydown", firstTouch, true);
    if (!started) play();
  }
  document.addEventListener("pointerdown", firstTouch, true);
  document.addEventListener("keydown", firstTouch, true);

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
