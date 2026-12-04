// fx.js
// Page animations:
//  1. Scroll reveal: elements fade in (and slide or zoom) the first time they come into view, on every page.
//  2. Page leave: the page fades out before opening another page.

// Everything that should fade in when scrolled into view.
var REVEAL_SELECTOR =
  ".section-title,.car-card,.cat,.panel,.feat>*,.stats>*,.about>*," +
  ".hero .container>*,.details>*,.spec-table,.toolbar,table," +
  ".perk,.step,.quote,.faq-item,.offer-box,.rules,.stats-band,.brands-strip a,.about-image,.about-note," +
  ".compare-toolbar,.details-form,.tabs,.activity-heading,.list li,.footer .container,#foot .container";

// Watches the elements and adds the class "in" when they appear on screen.
// (Very old browsers have no IntersectionObserver, they just show everything.)
var revealObserver = null;
if ("IntersectionObserver" in window) {
  revealObserver = new IntersectionObserver(
    function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("in");
          revealObserver.unobserve(entries[i].target);
        }
      }
    },
    { threshold: 0.08 }
  );
}

// Find new elements (cars are added to the page later by JavaScript) and prepare them.
function prepareRevealElements() {
  var elements = document.querySelectorAll(REVEAL_SELECTOR);

  for (var i = 0; i < elements.length; i++) {
    var element = elements[i];

    // Already prepared
    if (element.dataset.fx) {
      continue;
    }
    element.dataset.fx = 1;

    // The login card does not animate
    if (element.closest(".auth-card")) {
      continue;
    }

    element.classList.add("reveal");

    // Variety: some elements slide in from the side, some zoom in, the rest rise up
    if (element.matches(".quote,.step")) {
      element.classList.add(i % 2 === 0 ? "from-left" : "from-right");
    } else if (element.matches(".offer-box,.stats-band,.rules,.about-image")) {
      element.classList.add("zoom");
    }
    element.style.transitionDelay = (i % 6) * 70 + "ms"; // small delay between neighbors

    if (revealObserver) {
      revealObserver.observe(element);
    } else {
      element.classList.add("in");
    }
  }
}

// Is this link one that opens another page of the site?
function opensAnotherPage(link) {
  var address = link.getAttribute("href");
  if (!address) {
    return false;
  }
  if (address[0] === "#") {
    return false; // jump inside the same page
  }
  if (/^(http|mailto|javascript)/.test(address)) {
    return false; // outside link
  }
  if (link.target) {
    return false; // opens in a new tab
  }
  return true;
}

// When the page is ready: find the elements that fade in on scroll. Cars are drawn a little later, so we look again twice.
document.addEventListener("DOMContentLoaded", function () {
  prepareRevealElements();
  // Cars are drawn a moment later, so we look again
  setTimeout(prepareRevealElements, 300);
  setTimeout(prepareRevealElements, 1000);
});

// Look again whenever something is added to the page.
new MutationObserver(prepareRevealElements).observe(document.documentElement, {
  childList: true,
  subtree: true
});

// Fade the page out (0.4 s) before opening the clicked link.
document.addEventListener("click", function (event) {
  var link = event.target.closest && event.target.closest("a[href]");
  if (!link || !opensAnotherPage(link)) {
    return;
  }

  event.preventDefault();
  // The page fades out (css/extras.css), then the next page opens
  document.body.classList.add("leaving");
  document.documentElement.classList.add("leaving");
  setTimeout(function () {
    location.href = link.getAttribute("href");
  }, 380);
});

// Coming back with the browser's Back button: the page can still be in the "leaving" state, so open it again.
window.addEventListener("pageshow", function () {
  document.body.classList.remove("leaving");
  document.documentElement.classList.remove("leaving");
});
