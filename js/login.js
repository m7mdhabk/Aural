// login.js
// Extra code for the login page: the Login / Sign up tabs and the background video.

// The two tab buttons switch between the login form and the sign up form.
function setupTabs() {
  var tabButtons = document.querySelectorAll(".auth-tabs button");
  var panes = document.querySelectorAll(".pane");

  for (var i = 0; i < tabButtons.length; i++) {
    tabButtons[i].onclick = function () {
      // Turn everything off, then turn on the clicked tab and its form
      for (var j = 0; j < tabButtons.length; j++) {
        tabButtons[j].classList.remove("on");
      }
      for (var k = 0; k < panes.length; k++) {
        panes[k].classList.remove("on");
      }
      this.classList.add("on");
      document.getElementById(this.dataset.t).classList.add("on");
    };
  }
}

// The background: a video. If the video cannot play we show a photo instead.
function setupBackground() {
  document.getElementById("bgcar").src = "assets/videos/login-poster.jpg";

  var video = document.getElementById("bgVideo");
  video.muted = true;

  function showFallbackCar() {
    video.style.display = "none";
    document.querySelector(".bg-fallback").classList.add("on");
  }

  function showVideo() {
    video.classList.add("ok");
  }

  video.addEventListener("error", showFallbackCar);
  video.querySelector("source").addEventListener("error", showFallbackCar);

  var videoEvents = ["playing", "loadeddata", "canplay"];
  for (var i = 0; i < videoEvents.length; i++) {
    video.addEventListener(videoEvents[i], showVideo);
  }
  if (video.readyState >= 2) {
    showVideo();
  }

  // Some browsers refuse to autoplay, that is fine
  var playPromise = video.play();
  if (playPromise && playPromise.catch) {
    playPromise.catch(function () {});
  }
}

setupTabs();
setupBackground();
