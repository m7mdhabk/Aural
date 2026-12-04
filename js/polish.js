// polish.js
// Extra touches that make the site feel alive:
//  1. Scroll progress bar (top of the page) and navbar style when scrolled
//  2. Cards tilt toward the mouse and glow
//  3. Cards appear one after another
//  4. Numbers count up (for example 16+ cars)
//  5. Ripple on buttons
// Everything except the scroll bar is switched off for people who prefer reduced motion.

var reducedMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- 1. Scroll progress bar + navbar ----------

var scrollBar = document.createElement("div");
scrollBar.className = "scroll-bar";

// Update the thin scroll progress bar and decide if the navbar gets its shadow.
function onScroll() {
  var page = document.documentElement;

  // How far we scrolled: 0 (top) to 1 (bottom)
  var maxScroll = page.scrollHeight - page.clientHeight;
  var progress = 0;
  if (maxScroll > 0) {
    progress = page.scrollTop / maxScroll;
  }
  scrollBar.style.transform = "scaleX(" + progress + ")";

  // The navbar gets the "scrolled" style after 30 px
  var navbar = document.querySelector(".nav");
  if (navbar) {
    navbar.classList.toggle("scrolled", page.scrollTop > 30);
  }
}

// When the page is ready: add the scroll bar to the page.
document.addEventListener("DOMContentLoaded", function () {
  document.body.appendChild(scrollBar);
  onScroll();
});
// Update the scroll bar every time the page is scrolled.
window.addEventListener("scroll", onScroll, { passive: true });

// ---------- 2. Card tilt and glow ----------

// Turn the card toward the mouse. We listen on the whole document,
// so cards that are added later work too.
function tiltCard(event) {
  if (event.pointerType === "touch") {
    return;
  }
  var card = event.target.closest && event.target.closest(".card");
  if (!card) {
    return;
  }

  // Mouse position inside the card: 0 (left/top) to 1 (right/bottom)
  var box = card.getBoundingClientRect();
  var x = (event.clientX - box.left) / box.width;
  var y = (event.clientY - box.top) / box.height;

  // The CSS reads these values
  card.style.setProperty("--ry", ((x - 0.5) * 8).toFixed(2) + "deg");
  card.style.setProperty("--rx", ((0.5 - y) * 6).toFixed(2) + "deg");
  card.style.setProperty("--mx", (x * 100).toFixed(0) + "%");
  card.style.setProperty("--my", (y * 100).toFixed(0) + "%");
}

// Put the card flat again when the mouse leaves it.
function resetCardTilt(event) {
  var card = event.target.closest && event.target.closest(".card");
  if (card && !card.contains(event.relatedTarget)) {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  }
}

// ---------- 3. Cards appear one after another ----------

var cardObserver = null;
if ("IntersectionObserver" in window) {
  cardObserver = new IntersectionObserver(
    function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          var card = entries[i].target;
          cardObserver.unobserve(card);
          card.classList.remove("before-reveal");
          card.classList.add("shown");
        }
      }
    },
    { threshold: 0.1 }
  );
}

// Prepare the cards: add the tilt and glow effect that follows the mouse.
function prepareCards() {
  var cards = document.querySelectorAll(".grid > .card, .grid > a");
  for (var i = 0; i < cards.length; i++) {
    if (cards[i].dataset.pl) {
      continue; // already prepared
    }
    cards[i].dataset.pl = 1;
    cards[i].style.setProperty("--d", (i % 6) * 90 + "ms"); // delay between neighbors
    cards[i].classList.add("before-reveal");
    cardObserver.observe(cards[i]);
  }
}

// ---------- 4. Numbers count up ----------

var COUNT_UP_TIME = 1400; // milliseconds

// Count from 0 to the number of the element (animation runs by itself).
function countUp(element) {
  var startTime = performance.now();

  function step(now) {
    var progress = Math.min(1, (now - startTime) / COUNT_UP_TIME);
    var slowDown = 1 - Math.pow(1 - progress, 3); // fast at the start, slow at the end
    element.textContent = Math.round(element.finalNumber * slowDown) + element.suffix;
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  step(startTime);
}

// Start counting when the number comes into view.
var counterObserver = null;
if ("IntersectionObserver" in window) {
  counterObserver = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        counterObserver.unobserve(entries[i].target);
        countUp(entries[i].target);
      }
    }
  });
}

// "16+" -> finalNumber 16, suffix "+".  Texts like "24/7" are left alone.
function prepareCounters() {
  var numbers = document.querySelectorAll(".stats b,.counts b,.stats-band b");
  for (var i = 0; i < numbers.length; i++) {
    var element = numbers[i];
    if (element.dataset.cnt) {
      continue;
    }
    element.dataset.cnt = 1;

    var text = element.textContent.trim();
    var parts = /^(\d+)(.*)$/.exec(text);
    if (!parts || /^\d+\//.test(element.textContent)) {
      continue;
    }

    element.finalNumber = +parts[1];
    element.suffix = parts[2];
    if (element.finalNumber < 1 || !counterObserver) {
      continue;
    }
    counterObserver.observe(element);
  }
}

// Look for cards and counters that were added to the page later and prepare them too.
function prepareNewElements() {
  if (!cardObserver) {
    return;
  }
  prepareCards();
  prepareCounters();
}

// ---------- 5. Button ripple ----------

// A small circle grows from the click point.
function addRipple(event) {
  var button = event.target.closest && event.target.closest(".btn");
  if (!button) {
    return;
  }

  var box = button.getBoundingClientRect();
  var ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = event.clientX - box.left + "px";
  ripple.style.top = event.clientY - box.top + "px";
  button.appendChild(ripple);

  setTimeout(function () {
    ripple.remove();
  }, 650);
}

// ---------- Start ----------

if (!reducedMotion) {
  document.addEventListener("pointermove", tiltCard, { passive: true });
  document.addEventListener("pointerout", resetCardTilt);
  document.addEventListener("pointerdown", addRipple);

  document.addEventListener("DOMContentLoaded", function () {
    prepareNewElements();
    // Cars are drawn a moment later, so we look again
    setTimeout(prepareNewElements, 300);
    setTimeout(prepareNewElements, 1000);
  });

  // Look again whenever something is added to the page.
  new MutationObserver(prepareNewElements).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
}
