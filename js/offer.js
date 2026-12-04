// offer.js
// The limited-time offer: one car with 50% off and a countdown (days, hours, minutes, seconds).
// Load this file right after cars-data.js on every page: it lowers the price of the offer car,
// so the cards, the details page, Buy Now, compare and the orders all use the discounted price.
//
// Change the car, the discount or the length of the offer here:
var OFFER = {
  carId: "9",        // the car with the offer (id from cars-data.js): Aston Martin DB12
  percent: 50,       // discount in percent
  days: 7,           // how long one offer lasts
  storageKey: "aurel_offer_end" // LocalStorage key where the end time is saved
};

// The end time (in milliseconds) is saved in LocalStorage, so a reload does not reset the countdown.
// When the time is over, a new offer period starts.
function getOfferEnd() {
  var end = Number(localStorage.getItem(OFFER.storageKey));

  if (!end || end <= Date.now()) {
    end = Date.now() + OFFER.days * 24 * 60 * 60 * 1000;
    localStorage.setItem(OFFER.storageKey, String(end));
  }
  return end;
}

// Time left as { days, hours, minutes, seconds }.
function timeLeft() {
  var left = Math.max(0, getOfferEnd() - Date.now());
  var totalSeconds = Math.floor(left / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60
  };
}

// The offer car, or undefined
function offerCar() {
  for (var i = 0; i < CARS.length; i++) {
    if (CARS[i].id === OFFER.carId) {
      return CARS[i];
    }
  }
}

// Lower the price of the offer car. oldPrice keeps the original price (shown struck through).
function applyOffer() {
  var car = offerCar();
  if (car && !car.oldPrice) {
    car.oldPrice = car.price;
    car.price = Math.round(car.price * (100 - OFFER.percent) / 100);
    car.offerPercent = OFFER.percent;
  }
}

applyOffer();

// Price HTML: the new price, and the old price struck through when the car has an offer.
function priceHtml(car) {
  if (!car.oldPrice) {
    return AUREL.money(car.price);
  }
  return (
    AUREL.money(car.price) +
    ' <s class="old-price">' + AUREL.money(car.oldPrice) + "</s>" +
    ' <span class="sale-badge">-' + car.offerPercent + "%</span>"
  );
}

// ---------- The offer section on the home page ----------

// Write a number with two digits (5 becomes 05) for the countdown.
function twoDigits(number) {
  return number < 10 ? "0" + number : String(number);
}

// Show one number. When it changed, play the "flip" animation (CSS class .flip).
function setNumber(id, value) {
  var element = document.getElementById(id);
  var text = twoDigits(value);

  if (element.textContent !== text) {
    element.textContent = text;
    element.classList.remove("flip");
    void element.offsetWidth; // lets the browser restart the animation
    element.classList.add("flip");
  }
}

// Update the countdown numbers (hours, minutes, seconds) every second.
function showCountdown() {
  var left = timeLeft();
  setNumber("offerDays", left.days);
  setNumber("offerHours", left.hours);
  setNumber("offerMinutes", left.minutes);
  setNumber("offerSeconds", left.seconds);
}

// Draw the 50% offer box on the home page and start its countdown.
function showOffer(container) {
  var car = offerCar();
  if (!car) {
    return;
  }

  container.innerHTML =
    '<div class="offer-box">' +
    '<img class="offer-image" src="' + car.images[0] + '" alt="' + AUREL.esc(car.brand + " " + car.model) + '">' +
    '<div class="offer-text">' +
    '<span class="eyebrow">Limited-time offer</span>' +
    "<h2>" + OFFER.percent + "% off the " + AUREL.esc(car.brand + " " + car.model) + "</h2>" +
    '<p class="offer-price">' +
    '<s class="old-price">' + AUREL.money(car.oldPrice) + "</s> " +
    '<span class="new-price">' + AUREL.money(car.price) + "</span></p>" +
    '<div class="countdown">' +
    '<div><b id="offerDays">00</b>Days</div>' +
    '<div><b id="offerHours">00</b>Hours</div>' +
    '<div><b id="offerMinutes">00</b>Minutes</div>' +
    '<div><b id="offerSeconds">00</b>Seconds</div>' +
    "</div>" +
    '<a class="btn" href="car-details.html?id=' + car.id + '">View the offer</a>' +
    "</div>" +
    "</div>";

  showCountdown();
  // Update every second. When the offer ends, getOfferEnd starts a new one.
  setInterval(showCountdown, 1000);
}

// When the page is ready: draw the offer if the offer box exists.
document.addEventListener("DOMContentLoaded", function () {
  var container = document.getElementById("offer");
  if (container) {
    showOffer(container);
  }
});
