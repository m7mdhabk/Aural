// particles.js
// Drifting gold dots. One canvas sits behind every page (except login).
// Any element with the attribute data-dots gets its own canvas too (used in the intro).
// Change PARTICLE_COUNT or SPEED to tune the effect.

var PARTICLE_COUNT = 46;
var SPEED = 1;

// Create one new dot. At the start dots are everywhere on screen,
// later ones are born just under the bottom edge.
function createDot(width, height, startAnywhere) {
  var startY = height + 10;
  if (startAnywhere) {
    startY = Math.random() * height;
  }
  return {
    x: Math.random() * width,
    y: startY,
    radius: 0.8 + Math.random() * 2.2,
    speedY: -(0.12 + Math.random() * 0.4), // negative = moves up
    speedX: (Math.random() - 0.5) * 0.25,
    wobble: Math.random() * 6.28,          // makes the dot sway left and right
    brightness: 0.25 + Math.random() * 0.6
  };
}

// Move one dot a little. Returns a new dot if it left the screen.
function moveDot(dot, width, height) {
  dot.wobble += 0.03;
  dot.x += (dot.speedX + Math.sin(dot.wobble) * 0.25) * SPEED;
  dot.y += dot.speedY * SPEED;

  var leftScreen = dot.y < -10 || dot.x < -10 || dot.x > width + 10;
  if (leftScreen) {
    return createDot(width, height, false);
  }
  return dot;
}

// Draw one dot as a soft glowing circle.
function drawDot(context, dot, color) {
  var twinkle = 0.55 + 0.45 * Math.sin(dot.wobble * 1.7);
  var alpha = dot.brightness * twinkle;
  var glow = context.createRadialGradient(dot.x, dot.y, 0, dot.x, dot.y, dot.radius * 4);

  glow.addColorStop(0, "rgba(" + color + "," + alpha.toFixed(2) + ")");
  glow.addColorStop(0.35, "rgba(" + color + "," + (alpha * 0.35).toFixed(2) + ")");
  glow.addColorStop(1, "rgba(" + color + ",0)");

  context.fillStyle = glow;
  context.beginPath();
  context.arc(dot.x, dot.y, dot.radius * 4, 0, 6.283);
  context.fill();
}

// Put a canvas inside "host" and keep animating dots on it.
// "fixed" = the canvas covers the whole window and stays in place.
function startParticles(host, fixed) {
  var canvas = document.createElement("canvas");
  canvas.className = "dots-canvas";
  if (fixed) {
    canvas.className += " fixed";
  }
  host.insertBefore(canvas, host.firstChild);

  var context = canvas.getContext("2d");
  var pixelRatio = Math.min(2, window.devicePixelRatio || 1); // sharp on phone screens
  var width = 0;
  var height = 0;
  var dots = [];

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
  }

  resize();
  window.addEventListener("resize", resize);
  for (var i = 0; i < PARTICLE_COUNT; i++) {
    dots.push(createDot(width, height, true));
  }

  var lastFrameTime = 0;

  function animate(time) {
    requestAnimationFrame(animate);

    // Draw about 33 times per second (not more) to save battery
    if (time - lastFrameTime < 30) {
      return;
    }
    lastFrameTime = time;

    // Light mode uses a darker gold (but not inside the dark intro scene)
    var lightMode = document.documentElement.getAttribute("data-theme") === "light";
    var insideIntro = canvas.closest(".scene");
    var color = "226,190,110";
    if (lightMode && !insideIntro) {
      color = "168,118,28";
    }

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    for (var j = 0; j < dots.length; j++) {
      dots[j] = moveDot(dots[j], width, height);
      drawDot(context, dots[j], color);
    }
  }

  animate(0);
}

// When the page is ready: start the floating gold dots (skipped for people who turned animations off in their system).
document.addEventListener("DOMContentLoaded", function () {
  // People who turned off animations in their system do not get the dots
  var reducedMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    return;
  }

  // The whole page gets dots (the login page has its own video background)
  if (!document.body.classList.contains("auth-body")) {
    startParticles(document.body, true);
  }

  // Elements with data-dots get their own dots
  var hosts = document.querySelectorAll("[data-dots]");
  for (var i = 0; i < hosts.length; i++) {
    startParticles(hosts[i], false);
  }
});
