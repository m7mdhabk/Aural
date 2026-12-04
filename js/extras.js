// extras.js
// Small extras that make the site feel finished. Everything here is plain JavaScript, no library.
//  1. Back to top button: appears after you scroll down
//  2. Recently viewed: the cars you looked at last (on Home and Explore), and the row slides
//     by itself when there are more cars than fit on the screen
// (The scroll progress bar and the card tilt are in polish.js, the page transition is in fx.js and extras.css.)

// ---------- 1. Back to top ----------

// The 'back to top' button: it appears after scrolling down and scrolls up when clicked.
function startBackToTop() {
  var button = document.createElement("button");
  button.className = "back-top";
  button.setAttribute("aria-label", "Back to top");
  button.innerHTML = '<i class="fa-solid fa-chevron-up"></i>';
  document.body.appendChild(button);

  window.addEventListener(
    "scroll",
    function () {
      button.classList.toggle("show", window.scrollY > 600);
    },
    { passive: true }
  );

  button.onclick = function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
}

// ---------- 2. Recently viewed ----------

// A small section above the footer with the cars you opened last (saved by car-details.js).
function showRecentlyViewed() {
  var footer = document.getElementById("foot");
  var page = document.body.dataset.page || location.pathname.split("/").pop();
  if (!footer || (page !== "home.html" && page !== "explore.html")) {
    return;
  }

  var cars = Store.getRecent().map(Cars.find).filter(Boolean);
  if (cars.length === 0) {
    return;
  }

  var html = "";
  for (var i = 0; i < cars.length; i++) {
    html +=
      '<a class="recent-item" href="car-details.html?id=' + cars[i].id + '">' +
      '<img src="' + cars[i].images[0] + '" alt="">' +
      "<span>" + AUREL.esc(cars[i].brand + " " + cars[i].model) + "</span></a>";
  }

  var section = document.createElement("section");
  section.className = "section recent-section";
  section.innerHTML =
    '<div class="container"><div class="section-title"><span class="eyebrow">Pick up where you left</span>' +
    "<h2>Recently Viewed</h2></div>" +
    '<div class="recent-row">' + html + "</div></div>";
  footer.parentNode.insertBefore(section, footer);

  startRecentSlide(section.querySelector(".recent-row"));
}

// The Recently Viewed row moves sideways by itself when the cars are wider than the screen.
// It slides slowly to the end, then back, and it stops while the mouse or a finger is on it
// (so a visitor can always open a car). Visitors who prefer reduced motion get a still row.
function startRecentSlide(row) {
  if (!row || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var direction = 1; // 1 = to the right, -1 = back to the left
  var hovering = false;
  var pausedUntil = 0; // when a finger or the wheel moved the row, wait a moment before sliding again

  function frame() {
    var limit = row.scrollWidth - row.clientWidth;
    if (limit > 4 && !hovering && Date.now() > pausedUntil) {
      row.scrollLeft += direction * 0.9;
      if (row.scrollLeft >= limit - 1) {
        direction = -1;
      } else if (row.scrollLeft <= 1) {
        direction = 1;
      }
    }
  }

  row.addEventListener("mouseenter", function () {
    hovering = true;
  });
  row.addEventListener("mouseleave", function () {
    hovering = false;
  });
  row.addEventListener("touchstart", function () {
    pausedUntil = Date.now() + 4000;
  }, { passive: true });
  row.addEventListener("wheel", function () {
    pausedUntil = Date.now() + 4000;
  }, { passive: true });

  // A plain timer instead of requestAnimationFrame, so the row keeps sliding when the browser
  // slows frames down (background tab, screen recording).
  setInterval(frame, 33);
}

// ---------- Start ----------

// When the page is ready: start the back to top button and the recently viewed cars.
document.addEventListener("DOMContentLoaded", function () {
  startBackToTop();
  showRecentlyViewed();
});
