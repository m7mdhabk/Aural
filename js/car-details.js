// car-details.js
// The car details page (car-details.html?id=...): photos, specs, features and buttons.

var detailCar;     // the car we are showing
var detailBox;     // the page area where we draw the car

// Shows "N/A" when a number is missing (0), otherwise the number plus its unit.
function valueOrNA(value, unit) {
  if (!value) {
    return "N/A";
  }
  return value + (unit || "");
}

// One box of the specs table, for example "Engine" -> "4.0L V8"
function specBox(label, value) {
  return "<div><small>" + label + "</small><b>" + value + "</b></div>";
}

// A list of features (interior or exterior)
function featureList(title, items) {
  var html = "<div><h4>" + title + "</h4><ul>";
  for (var i = 0; i < items.length; i++) {
    html += "<li>" + AUREL.esc(items[i]) + "</li>";
  }
  return html + "</ul></div>";
}

// The big photo with an arrow on each side, and the small photos under it (thumbnails).
function galleryHtml(car) {
  var thumbnails = "";
  var arrows = "";
  if (car.images.length > 1) {
    for (var i = 0; i < car.images.length; i++) {
      var activeClass = "";
      if (i === 0) {
        activeClass = "on";
      }
      thumbnails += '<img src="' + car.images[i] + '" class="' + activeClass + '" alt="">';
    }
    arrows =
      '<button class="arrow arrow-left" id="prevImg" type="button" aria-label="Previous photo"><i class="fa-solid fa-chevron-left"></i></button>' +
      '<button class="arrow arrow-right" id="nextImg" type="button" aria-label="Next photo"><i class="fa-solid fa-chevron-right"></i></button>' +
      '<span class="photo-count" id="photoCount">1 / ' + car.images.length + "</span>";
  }

  return (
    '<div class="gallery">' +
    '<div class="main"><img id="mainImg" src="' + car.images[0] + '" alt="">' + arrows + "</div>" +
    '<div class="thumbs">' + thumbnails + "</div>" +
    "</div>"
  );
}

// The table with all the numbers of the car.
function specsHtml(car) {
  return (
    '<div class="spec-table">' +
    specBox("Engine", AUREL.esc(car.engine)) +
    specBox("Horsepower", valueOrNA(car.hp, " hp")) +
    specBox("Transmission", AUREL.esc(car.trans)) +
    specBox("Fuel Type", AUREL.esc(car.fuel)) +
    specBox("Top Speed", valueOrNA(car.top, " km/h")) +
    specBox("0-100 km/h", valueOrNA(car.acc, " s")) +
    specBox("Fuel Consumption", valueOrNA(car.cons, " L/100km")) +
    specBox("Year", car.year) +
    "</div>"
  );
}

// Buy Now is not shown for a car that is only for rent.
function buyButton(car) {
  if (car.mode === "rent") {
    return "";
  }
  return '<button class="btn" id="bBuy"><i class="fa-solid fa-bag-shopping"></i> Buy Now</button>';
}

// The buttons: buy, favorite, compare, rent (only if the car can be rented), back.
function buttonsHtml(car) {
  var heartStyle = "regular";
  var favoriteText = "Add to Favorites";
  if (Fav.has(car.id)) {
    heartStyle = "solid";
    favoriteText = "In Favorites";
  }

  var rentButton = "";
  if (Cars.isForRent(car)) {
    rentButton = '<a class="btn outline" href="rent.html?car=' + car.id + '">Rent This Car</a>';
  }

  return (
    '<div class="actions">' +
    buyButton(car) +
    '<button class="btn outline" id="bFav"><i class="fa-' + heartStyle + ' fa-heart"></i> ' + favoriteText + "</button>" +
    '<button class="btn outline' + (Cmp.has(car.id) ? " on" : "") + '" id="bCmp"><i class="fa-solid fa-scale-balanced"></i> ' + (Cmp.has(car.id) ? "In Compare (click to remove)" : "Add to Compare") + "</button>" +
    rentButton +
    '<a class="btn outline" href="explore.html">Back to Explore</a>' +
    "</div>"
  );
}

// The right side: title, price, description, specs, features and buttons.
function infoHtml(car) {
  var rentText = "";
  if (Cars.isForRent(car)) {
    rentText = "<small>" + (car.mode === "rent" ? "Rent from " : "or rent from ") + AUREL.money(car.rent) + " / day</small>";
  }

  return (
    "<div>" +
    '<span class="gold car-type-label">' +
    AUREL.esc(car.type) + " / " + car.year + "</span>" +
    '<h1 class="car-title">' + AUREL.esc(car.brand + " " + car.model) + "</h1>" +
    '<div class="price car-price-big">' + (car.mode === "rent" ? "For rent" : priceHtml(car)) + "</div>" +
    rentText +
    '<p class="car-description">' + AUREL.esc(car.desc) + "</p>" +
    specsHtml(car) +
    '<div class="feat">' +
    featureList("Interior", car.interior) +
    featureList("Exterior", car.exterior) +
    "</div>" +
    buttonsHtml(car) +
    "</div>"
  );
}

var photoIndex = 0; // which photo of the car is shown big

// Show photo number "index" as the big photo (the arrows go round: after the last one comes the first).
function showPhoto(index) {
  var total = detailCar.images.length;
  photoIndex = (index + total) % total;

  var bigPhoto = document.getElementById("mainImg");
  bigPhoto.classList.remove("swap");
  void bigPhoto.offsetWidth; // lets the browser restart the fade
  bigPhoto.src = detailCar.images[photoIndex];
  bigPhoto.classList.add("swap");

  var thumbnails = detailBox.querySelectorAll(".thumbs img");
  for (var i = 0; i < thumbnails.length; i++) {
    thumbnails[i].classList.toggle("on", i === photoIndex);
  }
  var counter = document.getElementById("photoCount");
  if (counter) {
    counter.textContent = photoIndex + 1 + " / " + total;
  }
}

// Small photos, the two arrows and the left / right keys all change the big photo.
function setupThumbnails() {
  photoIndex = 0;
  var thumbnails = detailBox.querySelectorAll(".thumbs img");

  for (var i = 0; i < thumbnails.length; i++) {
    thumbnails[i].dataset.index = i;
    thumbnails[i].onclick = function () {
      showPhoto(Number(this.dataset.index));
    };
  }

  var previous = document.getElementById("prevImg");
  var next = document.getElementById("nextImg");
  if (previous && next) {
    previous.onclick = function () {
      showPhoto(photoIndex - 1);
    };
    next.onclick = function () {
      showPhoto(photoIndex + 1);
    };
  }
}

// Left and right arrow keys (only when the user is not typing in a form)
document.addEventListener("keydown", function (event) {
  var typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
  if (typing || !detailCar || detailCar.images.length < 2) {
    return;
  }
  if (event.key === "ArrowLeft") {
    showPhoto(photoIndex - 1);
  } else if (event.key === "ArrowRight") {
    showPhoto(photoIndex + 1);
  }
});

// Draw the whole page content.
function showCar() {
  detailBox.innerHTML = '<div class="details">' + galleryHtml(detailCar) + infoHtml(detailCar) + "</div>";

  setupThumbnails();

  document.getElementById("bFav").onclick = function () {
    // toggle returns false when the user is not logged in
    if (Fav.toggle(detailCar.id)) {
      showCar();
    }
  };
  // The Compare button is a switch: add the car, click again to remove it
  document.getElementById("bCmp").onclick = function () {
    Cmp.toggle(detailCar.id);
    showCar();
  };
  if (document.getElementById("bBuy")) {
    document.getElementById("bBuy").onclick = openBuyForm;
  }
}

// ---------- The 1% fee on the Buy Now panel ----------

// The price breakdown under "Selected car": car price, the 1% fee, and what the buyer pays.
function renderBuyFee(car) {
  var box = document.getElementById("buyFee");
  if (!box) {
    return;
  }
  if (car.mode === "rent") {
    box.innerHTML = "";
    return;
  }
  var fee = AUREL.feeOn(car.price);
  var html =
    '<div class="fee-line"><span>Car price</span><b>' + AUREL.money(car.price) + "</b></div>" +
    '<div class="fee-line"><span>AUREL service fee (1%)</span><b>' + AUREL.money(fee) + "</b></div>" +
    '<div class="fee-line fee-total"><span>You pay</span><b>' + AUREL.money(AUREL.buyerTotal(car.price)) + "</b></div>";
  if (car.owner) {
    html += '<div class="fee-line fee-owner"><span>The seller receives after the 1% fee</span><b>' +
      AUREL.money(AUREL.sellerNet(car.price)) + "</b></div>";
  }
  box.innerHTML = html;
}

// ---------- Yearly ownership cost ----------

// The assumptions behind the estimate. They are written on the page so nothing looks invented.
var OWN_KM_PER_YEAR = 15000; // km driven in a year
var OWN_FUEL_PRICE = 1.15;   // dollars per litre
var OWN_INSURANCE = 0.012;   // insurance per year, as a share of the car price
var OWN_MAINTENANCE = 0.008; // service and upkeep per year, as a share of the car price

// One box of the ownership cost panel.
function costBoxHtml(icon, label, value, note) {
  return (
    '<div class="cost-box"><i class="fa-solid ' + icon + '"></i>' +
    "<small>" + label + "</small><b>" + value + "</b><em>" + note + "</em></div>"
  );
}

// The "Yearly Ownership Cost" section: fuel, insurance, maintenance and the total for one year.
function showCost(car) {
  var box = document.getElementById("costBox");
  if (!box) {
    return;
  }
  var section = box.closest ? box.closest("section") : null;

  // A car that is only for rent has no price to work from.
  if (!car.price || car.price <= 0) {
    if (section) {
      section.style.display = "none";
    }
    return;
  }

  var fuel = car.cons ? Math.round((car.cons / 100) * OWN_KM_PER_YEAR * OWN_FUEL_PRICE) : 0;
  var insurance = Math.round(car.price * OWN_INSURANCE);
  var maintenance = Math.round(car.price * OWN_MAINTENANCE);
  var total = fuel + insurance + maintenance;

  box.innerHTML =
    costBoxHtml("fa-gas-pump", "Fuel", fuel ? AUREL.money(fuel) : "Not given",
      fuel ? Math.round(OWN_KM_PER_YEAR / 100 * car.cons) + " L at $" + OWN_FUEL_PRICE + " / L" : "fuel use not listed") +
    costBoxHtml("fa-shield-halved", "Insurance", AUREL.money(insurance), "1.2% of the car price") +
    costBoxHtml("fa-screwdriver-wrench", "Service and upkeep", AUREL.money(maintenance), "0.8% of the car price") +
    costBoxHtml("fa-coins", "Total per year", AUREL.money(total), "about " + AUREL.money(Math.round(total / 12)) + " a month");
}

// ---------- Buy Now ----------

var buyForm; // the purchase form

// "Buy Now" was pressed: show the purchase form under the car and scroll to it.
function openBuyForm() {
  var panel = document.getElementById("buyPanel");
  panel.classList.add("open");
  document.getElementById("buyCar").textContent =
    detailCar.brand + " " + detailCar.model + " (" + AUREL.money(detailCar.price) + ")";
  renderBuyFee(detailCar);
  panel.scrollIntoView({ behavior: "smooth" });
}

// Check every field of the purchase form. Returns true when all are fine.
function buyFormIsValid() {
  var form = buyForm;
  var allGood = true;

  if (!fieldErr(form.cname, form.cname.value.trim().length >= 3 ? "" : "Enter your full name.")) {
    allGood = false;
  }
  if (!fieldErr(form.email, EMAIL_PATTERN.test(form.email.value) ? "" : "Enter a valid email.")) {
    allGood = false;
  }
  if (!fieldErr(form.phone, PHONE_PATTERN.test(form.phone.value.trim()) ? "" : "Enter a valid phone number.")) {
    allGood = false;
  }
  if (!fieldErr(form.payment, form.payment.value ? "" : "Choose a payment method.")) {
    allGood = false;
  }
  if (!fieldErr(form.agree, form.agree.checked ? "" : "Please agree to the buying rules.")) {
    allGood = false;
  }

  return allGood;
}

// Save the order in the user's profile (tab "My Orders") and show the confirmation.
function confirmPurchase() {
  var carName = detailCar.brand + " " + detailCar.model;
  var fee = AUREL.feeOn(detailCar.price);
  var total = AUREL.buyerTotal(detailCar.price);

  // A car listed by another user is not bought at once: the owner gets a request and answers it.
  var request = null;
  if (detailCar.owner) {
    request = Store.addRequest({
      type: "buy",
      carId: detailCar.id,
      carName: carName,
      ownerEmail: detailCar.owner,
      fromEmail: AUREL.user().email,
      fromName: buyForm.cname.value.trim(),
      phone: buyForm.phone.value.trim(),
      price: detailCar.price,
      fee: fee,
      total: total,
      payment: buyForm.payment.value,
      note: ""
    });
  }

  var data = AUREL.data();
  data.orders.push({
    id: Date.now(),
    carId: detailCar.id,
    car: carName,
    price: detailCar.price,
    fee: fee,
    total: total,
    payment: buyForm.payment.value,
    requestId: request ? request.id : "",
    status: request ? "Pending" : "Confirmed"
  });
  AUREL.save(data);
  AUREL.log((request ? "Sent a buy request for " : "Ordered ") + carName);

  if (request) {
    showMsg(
      "buyMsg",
      "ok",
      "Request sent to the owner of the " + carName + " (" + AUREL.money(total) +
        " including the 1% AUREL fee). Follow its status in Profile, Requests."
    );
    return;
  }

  showMsg(
    "buyMsg",
    "ok",
    "Order placed: " + carName + ", " + AUREL.money(total) + " including the 1% AUREL fee (" +
      AUREL.money(fee) + "). You can see it in Profile, My Orders."
  );
}

// Runs when the Buy Now form is sent: check the fields and save the order.
function onBuyFormSubmit(event) {
  event.preventDefault();

  if (!buyFormIsValid()) {
    showMsg("buyMsg", "bad", "Please fix the errors above.");
    return;
  }
  if (!AUREL.requireLogin("buy a car")) {
    return;
  }
  if (detailCar.owner === AUREL.user().email) {
    showMsg("buyMsg", "bad", "This is your own car. You cannot buy it.");
    return;
  }
  confirmPurchase();
}

// When the page is ready: find the car from the ?id= in the address and draw the details page.
document.addEventListener("DOMContentLoaded", function () {
  detailBox = document.getElementById("detail");
  detailCar = Cars.find(AUREL.param("id"));

  // Wrong or missing id
  if (!detailCar) {
    detailBox.innerHTML =
      '<div class="empty empty-not-found"><h3>Car not found</h3>' +
      '<a class="btn back-button" href="explore.html">Back to Explore</a></div>';
    return;
  }

  document.title = detailCar.brand + " " + detailCar.model + " | AUREL";
  Store.addRecent(detailCar.id); // for the "Recently viewed" widget
  showCar();

  // The purchase form (hidden until "Buy Now" is pressed)
  buyForm = document.getElementById("buyForm");
  var user = AUREL.user();
  if (user) {
    buyForm.cname.value = user.name;
    buyForm.email.value = user.email;
  }
  buyForm.addEventListener("submit", onBuyFormSubmit);
  renderBuyFee(detailCar);
  showCost(detailCar);
});
