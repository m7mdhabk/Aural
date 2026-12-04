// first-edition.js
// The Home "First Edition" section: one car (the fastest in the collection) shown as a limited
// edition of 50 cars. A large speedometer sits on one side and the car panel on the other;
// the stage stays on screen while the page scrolls and the needle climbs to the car's top speed.
// Scrolling the section sweeps the needle up to the car's top speed, and a short engine rev plays
// once, quietly, with the background song fading down and back up (never when the music is muted).
// Switched off for visitors who prefer reduced motion: they see the section with the needle already up.

(function () {
  "use strict";

  var car = null; // the car in the section
  var edition = { number: 1, of: 50 }; // "No. 001 / 050"

  var startAngle = -115;
  var endAngle = 115;
  var maxSpeed = 400; // the gauge goes to 400 km/h
  var cx = 160;
  var cy = 170;
  var radius = 130;

  var needle, arc, number;

  // The fastest car in the collection is the First Edition car.
  function findCar() {
    if (typeof CARS === "undefined" || !CARS.length) {
      return null;
    }
    var fastest = CARS[0];
    for (var i = 1; i < CARS.length; i++) {
      if (CARS[i].top > fastest.top) {
        fastest = CARS[i];
      }
    }
    return fastest;
  }

  // "1" -> "001"
  function pad3(value) {
    var text = String(value);
    while (text.length < 3) {
      text = "0" + text;
    }
    return text;
  }

  function point(angleDeg, r) {
    var rad = (angleDeg * Math.PI) / 180;
    return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
  }

  function arcPath(fromAngle, toAngle, r) {
    var a = point(fromAngle, r);
    var b = point(toAngle, r);
    var large = toAngle - fromAngle > 180 ? 1 : 0;
    return "M " + a.x + " " + a.y + " A " + r + " " + r + " 0 " + large + " 1 " + b.x + " " + b.y;
  }

  // ---------- The gauge ----------

  function drawGauge(box) {
    var svg = box.querySelector("svg");
    var parts =
      '<path d="' + arcPath(startAngle, endAngle, radius) + '" fill="none" stroke="#33353a" stroke-width="10" stroke-linecap="round"/>' +
      '<path class="fe-arc" d="' + arcPath(startAngle, startAngle, radius) + '" fill="none" stroke="#c6a15b" stroke-width="10" stroke-linecap="round"/>';

    for (var speed = 0; speed <= maxSpeed; speed += 20) {
      var angle = startAngle + ((endAngle - startAngle) * speed) / maxSpeed;
      var outer = point(angle, radius - 16);
      var inner = point(angle, radius - (speed % 100 === 0 ? 30 : 24));
      parts += '<line x1="' + inner.x + '" y1="' + inner.y + '" x2="' + outer.x + '" y2="' + outer.y + '" stroke="#6b6e75" stroke-width="2"/>';
      if (speed % 100 === 0) {
        var label = point(angle, radius - 46);
        parts += '<text x="' + label.x + '" y="' + label.y + '" fill="#bfc3c8" font-size="13" text-anchor="middle" dominant-baseline="middle">' + speed + "</text>";
      }
    }
    parts +=
      '<g class="fe-needle" transform="rotate(' + startAngle + " " + cx + " " + cy + ')">' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - radius + 26) + '" stroke="#c6a15b" stroke-width="4" stroke-linecap="round"/>' +
      "</g>" +
      '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#c6a15b"/>';
    svg.innerHTML = parts;

    needle = svg.querySelector(".fe-needle");
    arc = svg.querySelector(".fe-arc");
    number = box.querySelector(".speedo-num");
  }

  // Move the needle to one speed (0 .. maxSpeed).
  function setNeedle(speed) {
    var angle = startAngle + ((endAngle - startAngle) * speed) / maxSpeed;
    needle.setAttribute("transform", "rotate(" + angle.toFixed(2) + " " + cx + " " + cy + ")");
    arc.setAttribute("d", arcPath(startAngle, angle, radius));
    number.textContent = Math.round(speed);
  }

  // ---------- The section ----------

  function build() {
    car = findCar();
    if (!car || document.getElementById("firstEdition")) {
      return;
    }
    var statsBand = document.querySelector(".stats-band");
    if (!statsBand) {
      return;
    }

    var section = document.createElement("section");
    section.className = "section fe-section";
    section.id = "firstEdition";
    section.innerHTML =
      '<div class="fe-sticky"><div class="container">' +
      '<div class="section-title"><span class="eyebrow">Scroll to rev</span>' +
      '<h2>First <span class="gold">Edition</span></h2></div>' +
      '<div class="fe-stage">' +
      '<div class="fe-gauge-box">' +
      '<span class="fe-badge"><i class="fa-solid fa-crown"></i> First Edition</span>' +
      '<span class="fe-number">No. ' + pad3(edition.number) + " <em>/ " + pad3(edition.of) + "</em></span>" +
      '<svg class="speedo-gauge" viewBox="0 0 320 228" aria-hidden="true"></svg>' +
      '<div class="speedo-num">0</div><div class="speedo-unit">km / h</div>' +
      "</div>" +
      '<div class="fe-panel">' +
      '<img class="fe-photo" src="' + car.images[0] + '" alt="' + AUREL.esc(car.brand + " " + car.model) + '">' +
      '<h3 class="fe-name">' + AUREL.esc(car.brand) + ' <span class="gold">' + AUREL.esc(car.model.split(" ")[0]) + "</span> " +
      AUREL.esc(car.model.split(" ").slice(1).join(" ")) + "</h3>" +
      '<p class="fe-line">Fifty cars, one silhouette. The last Countach ever built, kept exactly as the legend left it.</p>' +
      '<div class="fe-specs">' +
      "<div><b>" + car.top + "</b><small>km/h top speed</small></div>" +
      "<div><b>" + car.acc + "s</b><small>0-100 km/h</small></div>" +
      "<div><b>" + car.hp + "</b><small>hp</small></div>" +
      "</div>" +
      '<a class="btn fe-btn" href="car-details.html?id=' + car.id + '">Explore this car <i class="fa-solid fa-arrow-right"></i></a>' +
      "</div></div></div></div>";
    statsBand.parentNode.insertBefore(section, statsBand.nextSibling);

    drawGauge(section.querySelector(".fe-gauge-box"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setNeedle(car.top); // no animation: the needle is already at the top speed
      return;
    }

    wireScroll(section);
    wireRev(section);
  }

  // Scrolling the section sweeps the needle from 0 to the car's top speed.
  function wireScroll(section) {
    var shown = 0;

    function progress() {
      var total = section.offsetHeight - window.innerHeight;
      if (total <= 0) {
        return 1;
      }
      var passed = Math.min(Math.max(-section.getBoundingClientRect().top, 0), total);
      return passed / total;
    }

    function frame() {
      var target = car.top * Math.min(1, progress() / 0.8);
      shown += (target - shown) * 0.12;
      setNeedle(shown);
    }

    // A plain timer instead of requestAnimationFrame, so the needle keeps moving when the
    // browser slows frames down (background tab, screen recording, an older phone).
    setInterval(frame, 33);
    frame();
  }

  // ---------- The engine rev ----------

  // One short quiet rev when the section first comes on screen. The song fades down under it and
  // comes back up after. A visitor who muted the music from the navbar gets no rev at all.
  function wireRev(section) {
    var played = false;
    var rev = new Audio("assets/audio/speedo-rev.mp3");
    rev.volume = 0.35;

    function maybePlay() {
      if (played) {
        return;
      }
      var rect = section.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.6) {
        return; // the section is still below the screen
      }
      if (typeof Music !== "undefined" && Music.isOn && !Music.isOn()) {
        played = true; // music is muted: stay quiet
        return;
      }
      played = true;
      var bringMusicBack = function () {
        if (typeof Music !== "undefined" && Music.unduck) {
          Music.unduck(1200); // the song fades back up
        }
      };
      if (typeof Music !== "undefined" && Music.duck) {
        Music.duck(0, 200); // the song goes silent so the rev is heard on its own
      }
      rev.onended = bringMusicBack;
      rev.onerror = bringMusicBack;
      // Start the rev once the song is down, so the two never sound together.
      setTimeout(function () {
        rev.play().catch(function () {
          // No interaction from the visitor yet: the browser blocks sound.
          bringMusicBack();
        });
      }, 220);
    }

    // Sound needs one interaction first, so listen for a scroll, a tap or a key press.
    window.addEventListener("scroll", maybePlay, { passive: true });
    window.addEventListener("pointerdown", maybePlay);
    window.addEventListener("keydown", maybePlay);
  }

  // ---------- Start ----------

  function start() {
    build();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
