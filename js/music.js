// music.js
// Calm background music for the whole site.
// It is one looping <audio>. The position and the on/off choice are saved in
// LocalStorage, so the music continues when you open another page.
// Browsers only allow sound after a click, so it starts from the first click or key press.

var MUSIC_KEY = "aurel_music";
var NORMAL_VOLUME = 0.3;

// The site music: the full "Arab Nights" by Arulo (about 1:45), played in a loop.
// Source and licence are in the README.
// To use another song, put an mp3 in assets/audio/ and change this one line.
var MUSIC_FILE = "assets/audio/arab-nights.mp3";

var musicState = loadMusicState();     // { on: true/false, t: seconds, at: time saved }
var audio = new Audio(MUSIC_FILE);
var targetVolume = NORMAL_VOLUME;      // the volume we fade to (changes when the intro lowers it)
var waitingForClick = false;
var fadeTimer = null;

audio.loop = true;
audio.preload = "auto";
audio.volume = 0;

// ---------- Saved state ----------

// Read the saved music choice (on/off and position) from LocalStorage.
function loadMusicState() {
  try {
    return JSON.parse(localStorage.getItem(MUSIC_KEY)) || {};
  } catch (error) {
    return {};
  }
}

// Remember where the song is, so the next page can continue from there.
function saveMusicState() {
  musicState.t = audio.currentTime || musicState.t || 0;
  musicState.at = Date.now();
  try {
    localStorage.setItem(MUSIC_KEY, JSON.stringify(musicState));
  } catch (error) {
    // LocalStorage is blocked, we just skip saving
  }
}

// Is the music muted by the user? Gives true or false.
function isMuted() {
  return musicState.on === false;
}

// ---------- Volume and playing ----------

// Change the volume slowly (a fade) instead of a sudden jump.
function fadeTo(volume, milliseconds) {
  clearInterval(fadeTimer);
  var startVolume = audio.volume;
  var startTime = Date.now();
  milliseconds = milliseconds || 800;

  fadeTimer = setInterval(function () {
    var progress = Math.min(1, (Date.now() - startTime) / milliseconds);
    var newVolume = startVolume + (volume - startVolume) * progress;
    audio.volume = Math.max(0, Math.min(1, newVolume));
    if (progress >= 1) {
      clearInterval(fadeTimer);
    }
  }, 40);
}

// Jump to the place where the previous page stopped
// (plus the seconds that passed while the new page was loading, max 3).
function continueFromSavedPosition() {
  if (musicState.t === undefined || musicState.t === null || !audio.duration) {
    return;
  }
  var secondsPassed = 0;
  if (musicState.at) {
    secondsPassed = Math.min(3, (Date.now() - musicState.at) / 1000);
  }
  try {
    audio.currentTime = (musicState.t + secondsPassed) % audio.duration;
  } catch (error) {
    // the browser is not ready, we start from the beginning
  }
}

// Try to play. Browsers refuse until the user clicked something,
// so if it fails we wait for the first click.
function tryToPlay() {
  var promise = audio.play();
  if (!promise || !promise.then) {
    return;
  }
  promise
    .then(function () {
      waitingForClick = false;
      if (!isMuted()) {
        fadeTo(targetVolume, 1500);
      }
      updateMusicButton();
    })
    .catch(waitForFirstClick);
}

// Wait for the first click, key press or touch, then try to play the music again.
function waitForFirstClick() {
  if (waitingForClick) {
    return;
  }
  waitingForClick = true;

  var events = ["pointerdown", "keydown", "touchstart"];

  function onFirstAction() {
    for (var i = 0; i < events.length; i++) {
      document.removeEventListener(events[i], onFirstAction, true);
    }
    waitingForClick = false;
    if (musicState.on) {
      tryToPlay();
    }
  }

  for (var i = 0; i < events.length; i++) {
    document.addEventListener(events[i], onFirstAction, true);
  }
}

// ---------- The public Music object (the intro and the pages use it) ----------

var Music = {};

// Is the music on? Gives true or false.
Music.isOn = function () {
  return musicState.on === true;
};

// Turn the music on or off (with a fade).
Music.setOn = function (turnOn) {
  musicState.on = !!turnOn;
  saveMusicState();
  updateMusicButton();

  if (turnOn) {
    if (audio.paused) {
      tryToPlay();
    } else {
      fadeTo(targetVolume, 600);
    }
  } else {
    fadeTo(0, 400);
    setTimeout(function () {
      if (!musicState.on) {
        audio.pause();
      }
    }, 450);
  }
};

// Switch the music on if it is off, and off if it is on.
Music.toggle = function () {
  Music.setOn(!musicState.on);
};

// The first time the visitor does something, the music turns on
// (only if they never chose before).
Music.start = function () {
  if (musicState.on === undefined || musicState.on === null) {
    musicState.on = true;
  }
  if (musicState.on && audio.paused) {
    tryToPlay();
  }
  updateMusicButton();
  saveMusicState();
};

// Make the music quieter (used while the intro engine sound plays).
Music.duck = function (volume, milliseconds) {
  targetVolume = volume;
  if (musicState.on && !audio.paused) {
    fadeTo(volume, milliseconds || 600);
  }
};

// Bring the music back to the normal volume.
Music.unduck = function (milliseconds) {
  Music.duck(NORMAL_VOLUME, milliseconds || 1500);
};

// ---------- The music button in the navbar ----------

// Update the navbar music button (icon and tooltip) to match on or off.
function updateMusicButton() {
  var button = document.getElementById("musicBtn");
  if (!button) {
    return;
  }

  var isOn = musicState.on === true;
  if (isOn) {
    button.innerHTML = '<i class="fa-solid fa-music"></i>';
    button.title = "Music on (click to mute)";
  } else {
    button.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
    button.title = "Music off (click to play)";
  }
  button.classList.toggle("off", !isOn);
}

// Add the music button to the navbar if it is not there yet.
function addMusicButton() {
  var navList = document.querySelector(".nav-links");
  if (!navList || document.getElementById("musicBtn")) {
    return;
  }

  var item = document.createElement("li");
  item.innerHTML = '<button type="button" class="music-btn" id="musicBtn" aria-label="Toggle music"></button>';
  navList.appendChild(item);
  item.firstChild.onclick = Music.toggle;
  updateMusicButton();
}

// ---------- Start ----------

// When the file is loaded: jump to where the last page stopped and play if the music is on.
audio.addEventListener("loadedmetadata", function () {
  continueFromSavedPosition();
  if (musicState.on) {
    tryToPlay();
  }
});

// When the page is ready: add the music button to the navbar.
document.addEventListener("DOMContentLoaded", function () {
  addMusicButton();
  updateMusicButton();
});

// Save the position twice a second and when the page closes.
setInterval(function () {
  if (!audio.paused) {
    saveMusicState();
  }
}, 500);
// When the page closes, save the music position.
window.addEventListener("pagehide", saveMusicState);

if (audio.readyState >= 1) {
  continueFromSavedPosition();
}
if (musicState.on) {
  tryToPlay();
}
