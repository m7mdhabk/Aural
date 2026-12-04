// intro.js
// The landing intro of index.html (the Lovable template style, written in plain JavaScript).
// The look and the animation are in css/intro.css. This file does three things:
//   1. waits for the first mouse move (or click, key press, touch), then starts the intro
//   2. adds the classes step-1 ... step-4 to the stage one after another (each one starts a step)
//   3. plays the engine sound (assets/audio/engine.mp3) and lets the site music take over after it

var stage = document.getElementById("stage");
var skipButton = document.getElementById("skipBtn");

// The engine sound is an audio file (13 seconds, it fades out by itself).
// To use another sound, replace this file.
var ENGINE_FILE = "assets/audio/engine.mp3";
var engineSound = new Audio(ENGINE_FILE);
engineSound.preload = "auto";

// When each step starts (milliseconds after the intro started)
// The whole intro is as long as the engine sound (13 seconds). It starts from black:
//   step 1: the left headlight turns on     step 2: the right headlight turns on
//   step 3: the thin rim light draws the car
//   step 4: the last big rev: the car launches and drives out of the picture (js below moves the camera)
//   step 5: the letters A U R E L appear one by one
//   step 6: the label, the gold line and the tagline     step 7: Explore Now
var STEP_TIMES = [1950, 3050, 4800, 10750, 12100, 14000, 15100];
var LAST_STEP = 7;
var LAUNCH_TIME = 1700;   // how long the car needs to drive out of the picture (milliseconds)
var launchStart = 0;      // when the launch began (0 = not yet)
var launchDone = false;   // true when the car is already gone (also after Skip Intro)
var stepTimers = [];

var introStarted = false;
var soundMuted = false;
var soundWaiting = false;

// ---------- The steps ----------

// Turn on steps 1 to "number". Example: showSteps(2) adds step-1 and step-2.
function showSteps(number) {
  for (var step = 1; step <= number; step++) {
    stage.classList.add("step-" + step);
  }
  // Step 4 starts the launch: the car drives off
  if (number >= 4 && launchStart === 0) {
    launchStart = performance.now();
    restartAnimation("surgeSmoke");
    setTimeout(function () {
      restartAnimation("surgeSmoke");
    }, 450);
  }
  // At the last step the intro is over: the music can come back
  if (number >= LAST_STEP) {
    musicComesBack();
  }
}

// Plan every step.
function planStep(number, time) {
  var timer = setTimeout(function () {
    showSteps(number);
  }, time);
  stepTimers.push(timer);
}

// "Skip Intro": cancel the waiting steps and show everything now.
// The Skip Intro button and the Esc key both do this.
function skipIntro() {
  for (var j = 0; j < stepTimers.length; j++) {
    clearTimeout(stepTimers[j]);
  }
  // the car is gone at once
  launchDone = true;
  stage.style.setProperty("--car-opacity", "0");
  showSteps(STEP_TIMES.length);
}

skipButton.addEventListener("click", skipIntro);

// Pressing Esc skips the intro.
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    skipIntro();
  }
});

// ---------- Site music ----------

// The music is silent while the engine plays. It comes back smoothly when the engine is finished.
function musicComesBack() {
  if (!window.Music) {
    return;
  }
  if (engineSound.paused || engineSound.ended) {
    Music.unduck(2500);
  } else {
    engineSound.onended = function () {
      Music.unduck(2500);
    };
  }
}

// ---------- Engine sound ----------

// A small message at the bottom of the screen
function showSoundPrompt(text) {
  var box = document.getElementById("soundPrompt");
  box.textContent = text;
  box.classList.add("show");
}

// Hide the 'Click anywhere for the engine sound' message.
function hideSoundPrompt() {
  document.getElementById("soundPrompt").classList.remove("show");
}

// Play the engine sound from the start.
// Browsers refuse sound until the visitor clicks, presses a key or touches the screen
// (a mouse move is not enough). If that happens we show a small message and
// try again on every click, key press and touch until the sound plays.
function startEngineSound() {
  engineSound.currentTime = 0;
  var promise = engineSound.play();
  if (promise && promise.catch) {
    promise.catch(waitForGesture);
  }
}

// Wait for the first click, key press or touch (browsers block sound before that), then start the engine sound.
function waitForGesture() {
  if (soundWaiting || soundMuted) {
    return;
  }
  soundWaiting = true;
  showSoundPrompt("Click anywhere for the engine sound");

  var events = ["pointerdown", "mousedown", "click", "touchend", "keydown"];

  function tryAgain() {
    if (soundMuted) {
      return;
    }
    var promise = engineSound.play();
    if (!promise || !promise.then) {
      return;
    }
    promise
      .then(function () {
        // it plays now, stop listening
        for (var i = 0; i < events.length; i++) {
          document.removeEventListener(events[i], tryAgain, true);
        }
        soundWaiting = false;
        hideSoundPrompt();
      })
      .catch(function () {
        // still blocked, we try again on the next click
      });
  }

  for (var i = 0; i < events.length; i++) {
    document.addEventListener(events[i], tryAgain, true);
  }
}

// If the sound file cannot be loaded (wrong path, file not found), say so.
engineSound.addEventListener("error", function () {
  showSoundPrompt("Engine sound file not found: " + ENGINE_FILE);
});

engineSound.addEventListener("ended", hideSoundPrompt);

// ---------- The sound button (mute / unmute everything) ----------

var soundButton = document.getElementById("soundBtn");
var soundText = document.getElementById("soundTxt");
var iconOn = document.getElementById("iconOn");
var iconOff = document.getElementById("iconOff");

soundButton.addEventListener("click", function () {
  soundMuted = !soundMuted;

  engineSound.muted = soundMuted;
  if (window.Music) {
    Music.setOn(!soundMuted);
  }
  if (soundMuted) {
    hideSoundPrompt();
  }

  iconOn.style.display = soundMuted ? "none" : "";
  iconOff.style.display = soundMuted ? "" : "none";
  soundText.textContent = soundMuted ? "Sound off" : "Sound on";
  soundButton.setAttribute("aria-label", soundMuted ? "Turn sound on" : "Mute sound");
});

// ---------- Effects that follow the engine ----------

var canvas = document.getElementById("sparks");
var pen = canvas.getContext("2d");
var sparks = [];

var startTime = 0;     // when the intro started (milliseconds)
var rev = 0;           // smooth engine loudness, 0 to 1
var fx = 1;            // 1 = full effects, lower near the end so the text stays clear
var mouseX = 0;        // mouse position from -1 to 1 (for the parallax)
var mouseY = 0;
var smoothX = 0;
var smoothY = 0;
var nextRev = 0;       // the next entry of ENGINE_REVS
var lastSoundTime = 0;
var revPower = 0;       // how hard the last rev was (0 to 1)
var revStartedAt = 0;   // when the last rev happened (milliseconds)

// Make the spark canvas the same size as the window.
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

// Resize the canvas again when the window size changes.
window.addEventListener("resize", resizeCanvas);

// Remember where the mouse is, so the camera can follow it a little (parallax).
document.addEventListener(
  "mousemove",
  function (event) {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = (event.clientY / window.innerHeight) * 2 - 1;
  },
  { passive: true }
);

// Play a CSS animation again from the start.
function restartAnimation(id) {
  var element = document.getElementById(id);
  element.classList.remove("fire");
  void element.offsetWidth; // makes the browser notice the change
  element.classList.add("fire");
}

// A few embers rise slowly from the bottom all the time.
function addEmber() {
  if (sparks.length >= 260) {
    return;
  }
  sparks.push({
    x: Math.random() * canvas.width,
    y: canvas.height + 5,
    vx: (Math.random() - 0.5) * 0.6,
    vy: -0.8 - Math.random() * 1.4,
    size: 1 + Math.random() * 1.5,
    life: 1
  });
}

// Draw one frame of the flying sparks and move them.
function drawSparks() {
  pen.clearRect(0, 0, canvas.width, canvas.height);
  for (var i = sparks.length - 1; i >= 0; i--) {
    var spark = sparks[i];
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.06;      // gravity
    spark.vx *= 0.99;
    spark.life -= 0.012;
    if (spark.life <= 0) {
      sparks.splice(i, 1);
      continue;
    }
    pen.globalAlpha = spark.life;
    pen.fillStyle = spark.life > 0.6 ? "#fff1c9" : "#c7a25c";
    pen.fillRect(spark.x, spark.y, spark.size, spark.size);
  }
  pen.globalAlpha = 1;
}

// The engine revs up: the fog rushes a little. (No light bars or streaks cross the screen anymore.)
function fireRev(revTime) {
  restartAnimation("surgeSmoke");

  // How hard is this rev? Look at the loudest moment in the next 0.4 seconds of the sound (0 to 1).
  var loudest = 0;
  for (var t = revTime; t < revTime + 0.4; t += 0.05) {
    loudest = Math.max(loudest, levelAt(t));
  }
  revPower = Math.max(0.35, loudest);   // even a small rev shakes a little
  revStartedAt = performance.now();
}

// The shake and the surge of the last rev, as numbers for this moment.
// shake: a small side to side tremble that dies out in about half a second.
// surge: the car leans toward the viewer (grows a little, tilts), then settles back by itself.
function revMotion(now) {
  var seconds = (now - revStartedAt) / 1000;
  if (revStartedAt === 0 || seconds > 2) {
    return { shakeX: 0, shakeY: 0, surge: 0 };
  }
  var power = revPower * revPower;                       // hard revs count much more than small ones
  var shakeSize = 6 * power * Math.exp(-seconds / 0.28) * fx;
  var surgeRise = (seconds / 0.22) * Math.exp(1 - seconds / 0.22); // 0 -> 1 at 0.22 s -> slowly back to 0
  return {
    shakeX: Math.sin(seconds * 75) * shakeSize,
    shakeY: Math.sin(seconds * 58 + 1) * shakeSize * 0.6,
    surge: surgeRise * power * fx
  };
}

// How loud the sound is at this second (0 to 1).
function levelAt(seconds) {
  var index = Math.floor(seconds / 0.05);
  if (index < 0 || index >= ENGINE_LEVELS.length) {
    return 0;
  }
  return ENGINE_LEVELS[index] / 99;
}

// Runs about 60 times per second while the intro plays.
function frame(now) {
  var wall = (now - startTime) / 1000;

  // When the sound plays, follow the sound. If it is blocked, follow the clock.
  var playing = !engineSound.paused && !engineSound.ended;
  var soundTime = playing ? engineSound.currentTime : wall;

  // The sound started late (it jumped back to 0): find the next rev again
  if (soundTime < lastSoundTime - 0.5) {
    nextRev = 0;
    while (nextRev < ENGINE_REVS.length && ENGINE_REVS[nextRev] < soundTime) {
      nextRev++;
    }
  }
  lastSoundTime = soundTime;

  while (nextRev < ENGINE_REVS.length && soundTime >= ENGINE_REVS[nextRev]) {
    fireRev(ENGINE_REVS[nextRev]);
    nextRev++;
  }

  // Smooth values
  rev += (levelAt(soundTime) - rev) * 0.3;
  var targetFx = stage.classList.contains("step-4") ? 0.3 : 1; // fewer effects after the launch
  fx += (targetFx - fx) * 0.05;
  smoothX += (mouseX - smoothX) * 0.06;
  smoothY += (mouseY - smoothY) * 0.06;

  // Camera push-in: very slowly from 1.0 to 1.3 during the 13 seconds, a tiny bit more on loud moments
  var progress = Math.min(wall / 13, 1);
  var motion = revMotion(performance.now());
  var zoom = 1.0 + progress * 0.3 + rev * 0.01 * fx + motion.surge * 0.05;

  // The car shakes with every rev, leans toward the viewer on a hard rev, and moves a little against the mouse
  var shake = rev * rev * 1.2 * fx;                    // a very light constant tremble while the engine is loud
  var shakeX = (Math.random() - 0.5) * shake + motion.shakeX;
  var shakeY = (Math.random() - 0.5) * shake + motion.shakeY;

  // The launch: the car speeds up toward the viewer, gets blurry and drives out of the picture.
  var carY = 0;
  if (launchStart > 0 && !launchDone) {
    var launch = Math.min((performance.now() - launchStart) / LAUNCH_TIME, 1);
    var speedUp = launch * launch * launch;           // slow at first, then faster and faster
    zoom += speedUp * 4.5;
    carY = speedUp * 260;
    stage.style.setProperty("--car-blur", (speedUp * 16).toFixed(1) + "px");
    stage.style.setProperty("--car-opacity", (1 - Math.max(0, (launch - 0.72) / 0.28)).toFixed(3));
    if (launch >= 1) {
      launchDone = true;
    }
  }

  stage.style.setProperty("--rev", rev.toFixed(3));
  stage.style.setProperty("--fx", fx.toFixed(3));
  stage.style.setProperty("--zoom", zoom.toFixed(3));
  stage.style.setProperty("--tilt", (motion.surge * 1.6).toFixed(2) + "deg");
  stage.style.setProperty("--tx", (shakeX - smoothX * 18).toFixed(1) + "px");
  stage.style.setProperty("--ty", (shakeY - smoothY * 10 + carY).toFixed(1) + "px");
  stage.style.setProperty("--cx", (smoothX * 8).toFixed(1) + "px");
  stage.style.setProperty("--cy", (smoothY * 5).toFixed(1) + "px");

  if ((wall < 14 || playing) && Math.random() < 0.25 * fx) {
    addEmber();
  }
  drawSparks();

  // Stop when the intro is over: the steps are done and the sound has ended
  var finished = wall > 17 && !playing && sparks.length === 0;
  if (!finished) {
    requestAnimationFrame(frame);
  }
}

// ---------- Start ----------

// The visitor moved the mouse (or clicked, pressed a key, or touched the screen).
function startIntro() {
  if (introStarted) {
    return;
  }
  introStarted = true;

  stage.classList.add("started");

  resizeCanvas();
  startTime = performance.now();
  requestAnimationFrame(frame);

  if (window.Music) {
    Music.start();
    Music.duck(0, 400); // music fully silent so the engine sound is heard on its own
  }
  try {
    startEngineSound();
  } catch (error) {
    // no sound in this browser, the intro still works
  }

  for (var i = 0; i < STEP_TIMES.length; i++) {
    planStep(i + 1, STEP_TIMES[i]);
  }
}

var startEvents = ["mousemove", "pointerdown", "keydown", "touchstart"];
for (var j = 0; j < startEvents.length; j++) {
  document.addEventListener(startEvents[j], startIntro, { passive: true });
}

// Stop the engine sound when the page is closed.
window.addEventListener("pagehide", function () {
  engineSound.pause();
});


// Explore Now goes to the login page (it has "Continue as guest").
// If the visitor is already logged in, skip the login page and go to home.
var exploreButton = document.getElementById("exploreBtn");
if (sessionStorage.getItem("aurel_session") || localStorage.getItem("aurel_session")) {
  exploreButton.href = "home.html";
}
