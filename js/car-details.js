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
    specBox("Color", AUREL.esc(car.colorName)) +
    specBox("Year", car.year) +
    "</div>"
  );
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
  if (car.rent) {
    rentButton = '<a class="btn outline" href="rent.html?car=' + car.id + '">Rent This Car</a>';
  }

  return (
    '<div class="actions">' +
    '<button class="btn" id="bBuy"><i class="fa-solid fa-bag-shopping"></i> Buy Now</button>' +
    '<button class="btn outline" id="bFav"><i class="fa-' + heartStyle + ' fa-heart"></i> ' + favoriteText + "</button>" +
    '<button class="btn outline" id="bCmp"><i class="fa-solid fa-scale-balanced"></i> Add to Compare</button>' +
    rentButton +
    '<a class="btn outline" href="explore.html">Back to Explore</a>' +
    "</div>"
  );
}

// The right side: title, price, description, specs, features and buttons.
function infoHtml(car) {
  var rentText = "";
  if (car.rent) {
    rentText = "<small>or rent from " + AUREL.money(car.rent) + " / day</small>";
  }

  return (
    "<div>" +
    '<span class="gold car-type-label">' +
    AUREL.esc(car.type) + " / " + car.year + "</span>" +
    '<h1 class="car-title">' + AUREL.esc(car.brand + " " + car.model) + "</h1>" +
    '<div class="price car-price-big">' + priceHtml(car) + "</div>" +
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
  document.getElementById("bCmp").onclick = function () {
    Cmp.add(detailCar.id);
  };
  document.getElementById("bBuy").onclick = openBuyForm;
}

// ---------- Buy Now ----------

var buyForm; // the purchase form

// "Buy Now" was pressed: show the purchase form under the car and scroll to it.
function openBuyForm() {
  var panel = document.getElementById("buyPanel");
  panel.classList.add("open");
  document.getElementById("buyCar").textContent =
    detailCar.brand + " " + detailCar.model + " (" + AUREL.money(detailCar.price) + ")";
  renderColorPicker("buyColors", detailCar);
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
  var color = chosenColor(buyForm) || detailCar.colorName;

  var data = AUREL.data();
  data.orders.push({
    id: Date.now(),
    carId: detailCar.id,
    car: carName,
    price: detailCar.price,
    payment: buyForm.payment.value,
    color: color,
    status: "Confirmed"
  });
  AUREL.save(data);
  AUREL.log("Ordered " + carName);

  showMsg(
    "buyMsg",
    "ok",
    "Order placed: " + carName + " in " + color + ", " + AUREL.money(detailCar.price) +
      ". You can see it in Profile, My Orders."
  );
}

function onBuyFormSubmit(event) {
  event.preventDefault();

  if (!buyFormIsValid()) {
    showMsg("buyMsg", "bad", "Please fix the errors above.");
    return;
  }
  if (!AUREL.requireLogin("buy a car")) {
    return;
  }
  confirmPurchase();
}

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
  showCar();

  // The purchase form (hidden until "Buy Now" is pressed)
  buyForm = document.getElementById("buyForm");
  var user = AUREL.user();
  if (user) {
    buyForm.cname.value = user.name;
    buyForm.email.value = user.email;
  }
  buyForm.addEventListener("submit", onBuyFormSubmit);
  renderColorPicker("buyColors", detailCar);
});
