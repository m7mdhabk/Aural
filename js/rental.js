// rental.js
// The Rent page: choose a car, pick dates, see the total, confirm the booking.

var MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

var rentForm;            // the booking form
var rentCars = [];       // cars that can be rented
var selectedCar = null;  // the car the user chose
var today = "";          // today's date as text, e.g. "2026-11-29"

// One card of the "cars for rent" grid.
function rentCard(car) {
  var buttonClass = "";
  var buttonText = "Rent Now";
  if (selectedCar && selectedCar.id === car.id) {
    buttonClass = "on";
    buttonText = "Selected";
  }

  return (
    '<article class="card">' +
    '<div class="img"><img src="' + car.images[0] + '" alt=""><span class="tag">' + car.type + "</span></div>" +
    '<div class="body">' +
    "<h3>" + AUREL.esc(car.brand + " " + car.model) + "</h3>" +
    '<div class="price">' + AUREL.money(car.rent) + ' <small class="per-day">/ day</small></div>' +
    '<div class="specs">' +
    '<span><i class="fa-solid fa-bolt"></i>' + car.hp + " hp</span>" +
    '<span><i class="fa-solid fa-gauge-high"></i>' + car.top + " km/h</span>" +
    '<span><i class="fa-solid fa-gas-pump"></i>' + car.fuel + "</span>" +
    "</div>" +
    '<div class="actions">' +
    '<button class="btn sm ' + buttonClass + '" data-rent="' + car.id + '">' + buttonText + "</button>" +
    '<a class="btn sm outline" href="car-details.html?id=' + car.id + '">Details</a>' +
    "</div>" +
    "</div>" +
    "</article>"
  );
}

function showRentCars() {
  var html = "";
  for (var i = 0; i < rentCars.length; i++) {
    html += rentCard(rentCars[i]);
  }
  document.getElementById("rentGrid").innerHTML = html;
}

// Number of rental days.
//   0  = a date is missing
//   -1 = the return date is before the pick-up date
//   a same-day rental counts as 1 day
function countDays() {
  if (!rentForm.pickup.value || !rentForm.ret.value) {
    return 0;
  }
  var difference = new Date(rentForm.ret.value) - new Date(rentForm.pickup.value);
  var days = Math.round(difference / MILLISECONDS_PER_DAY);
  if (days < 0) {
    return -1;
  }
  return Math.max(days, 1);
}

// Update the "Days / Total" box.
function showTotal() {
  var days = countDays();
  var total = "$0";
  if (selectedCar && days > 0) {
    total = AUREL.money(selectedCar.rent * days);
  }
  document.getElementById("days").textContent = days > 0 ? days : 0;
  document.getElementById("total").textContent = total;
}

// The user pressed "Rent Now" on a car.
function chooseCar(carId) {
  var found = null;
  for (var i = 0; i < rentCars.length; i++) {
    if (rentCars[i].id === carId) {
      found = rentCars[i];
    }
  }
  if (!found) {
    return;
  }

  selectedCar = found;
  document.getElementById("selCar").textContent =
    selectedCar.brand + " " + selectedCar.model + " (" + AUREL.money(selectedCar.rent) + "/day)";
  showRentCars();
  showTotal();
  renderColorPicker("rentColors", selectedCar);
  document.getElementById("book").scrollIntoView({ behavior: "smooth" });
}

// Check every field of the form. Returns true when all are fine.
function rentFormIsValid(days) {
  var form = rentForm;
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

  var pickupError = "";
  if (!form.pickup.value) {
    pickupError = "Choose a pick-up date.";
  } else if (form.pickup.value < today) {
    pickupError = "Pick-up cannot be in the past.";
  }
  if (!fieldErr(form.pickup, pickupError)) {
    allGood = false;
  }

  var returnError = "";
  if (!form.ret.value) {
    returnError = "Choose a return date.";
  } else if (days < 0) {
    returnError = "Return date cannot be before pick-up.";
  }
  if (!fieldErr(form.ret, returnError)) {
    allGood = false;
  }
  if (!fieldErr(form.agree, form.agree.checked ? "" : "Please agree to the rental rules.")) {
    allGood = false;
  }

  return allGood;
}

// Save the booking in the user's profile and show the confirmation.
function confirmBooking(days) {
  var form = rentForm;
  var carName = selectedCar.brand + " " + selectedCar.model;
  var total = selectedCar.rent * days;
  var color = chosenColor(form) || selectedCar.colorName;

  var data = AUREL.data();
  data.rentals.push({
    id: Date.now(),
    carId: selectedCar.id,
    car: carName,
    pickup: form.pickup.value,
    ret: form.ret.value,
    days: days,
    color: color,
    total: total,
    status: "Confirmed"
  });
  AUREL.save(data);
  AUREL.log("Booked " + carName + " for " + days + " day(s)");

  showMsg(
    "rentMsg",
    "ok",
    "Booking confirmed: " + carName + " in " + color + ", " + days + " day(s), total " + AUREL.money(total) +
      ". You can see it in Profile, My Rentals."
  );
}

function onRentFormSubmit(event) {
  event.preventDefault();

  var days = countDays();
  var formIsValid = rentFormIsValid(days);

  if (!selectedCar) {
    showMsg("rentMsg", "bad", "Please choose a car first by pressing Rent Now.");
    return;
  }
  if (!formIsValid) {
    showMsg("rentMsg", "bad", "Please fix the errors above.");
    return;
  }
  if (!AUREL.requireLogin("confirm a rental")) {
    return;
  }
  confirmBooking(days);
}

document.addEventListener("DOMContentLoaded", function () {
  var grid = document.getElementById("rentGrid");
  if (!grid) {
    return;
  }

  rentForm = document.getElementById("rentForm");
  today = new Date().toISOString().slice(0, 10);

  // Only cars with a daily rent price can be rented
  rentCars = CARS.filter(function (car) {
    return car.rent > 0;
  });

  // Dates in the past cannot be chosen
  rentForm.pickup.min = today;
  rentForm.ret.min = today;

  // Pre-fill name and email for a logged in user
  var user = AUREL.user();
  if (user) {
    rentForm.cname.value = user.name;
    rentForm.email.value = user.email;
  }

  // Click on "Rent Now" (one listener for the whole grid)
  grid.addEventListener("click", function (event) {
    var button = event.target.closest("[data-rent]");
    if (button) {
      chooseCar(button.dataset.rent);
    }
  });

  rentForm.pickup.addEventListener("change", showTotal);
  rentForm.ret.addEventListener("change", showTotal);
  rentForm.addEventListener("submit", onRentFormSubmit);

  showRentCars();

  // rent.html?car=5 selects that car straight away
  if (AUREL.param("car")) {
    chooseCar(AUREL.param("car"));
  }
});
