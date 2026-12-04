// rental.js
// The Rent page: choose a car, pick dates, see the total, confirm the booking.

var MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

var rentForm;            // the booking form
var rentCars = [];       // cars that can be rented
var selectedCar = null;  // the car the user chose
var today = "";          // today's date as text, e.g. "2026-11-29"

// Small line under the specs for cars that users listed: when the car can be rented.
function availabilityHtml(car) {
  if (!car.owner) {
    return "";
  }
  var text = "Listed by an owner. Available ";
  if (car.availFrom && car.availTo) {
    text += car.availFrom + " to " + car.availTo;
  } else if (car.availFrom) {
    text += "from " + car.availFrom;
  } else if (car.availTo) {
    text += "until " + car.availTo;
  } else {
    text += "any day";
  }
  return '<div class="reason">' + AUREL.esc(text) + "</div>";
}

// The first and last day a car can be picked up / returned (empty text = no limit).
function firstDayFor(car) {
  if (car.availFrom && car.availFrom > today) {
    return car.availFrom;
  }
  return today;
}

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
    '<span><i class="fa-solid fa-bolt"></i>' + (car.hp ? car.hp + " hp" : "N/A") + "</span>" +
    '<span><i class="fa-solid fa-gauge-high"></i>' + (car.top ? car.top + " km/h" : "N/A") + "</span>" +
    '<span><i class="fa-solid fa-gas-pump"></i>' + AUREL.esc(car.fuel) + "</span>" +
    "</div>" +
    availabilityHtml(car) +
    '<div class="actions">' +
    '<button class="btn sm ' + buttonClass + '" data-rent="' + car.id + '">' + buttonText + "</button>" +
    '<a class="btn sm outline" href="car-details.html?id=' + car.id + '">Details</a>' +
    "</div>" +
    "</div>" +
    "</article>"
  );
}

// Draw the cars that can be rented.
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

  // The dates must be inside the days the owner offers the car
  rentForm.pickup.min = firstDayFor(found);
  rentForm.ret.min = firstDayFor(found);
  rentForm.pickup.max = found.availTo || "";
  rentForm.ret.max = found.availTo || "";
  document.getElementById("selCar").textContent =
    selectedCar.brand + " " + selectedCar.model + " (" + AUREL.money(selectedCar.rent) + "/day)";
  showRentCars();
  showTotal();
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
  } else if (selectedCar && selectedCar.availFrom && form.pickup.value < selectedCar.availFrom) {
    pickupError = "This car is available from " + selectedCar.availFrom + ".";
  }
  if (!fieldErr(form.pickup, pickupError)) {
    allGood = false;
  }

  var returnError = "";
  if (!form.ret.value) {
    returnError = "Choose a return date.";
  } else if (days < 0) {
    returnError = "Return date cannot be before pick-up.";
  } else if (selectedCar && selectedCar.availTo && form.ret.value > selectedCar.availTo) {
    returnError = "This car is available until " + selectedCar.availTo + ".";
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

  // A car listed by another user is not booked at once: the owner gets a request and answers it.
  var request = null;
  if (selectedCar.owner) {
    request = Store.addRequest({
      type: "rent",
      carId: selectedCar.id,
      carName: carName,
      ownerEmail: selectedCar.owner,
      fromEmail: AUREL.user().email,
      fromName: form.cname.value.trim(),
      phone: form.phone.value.trim(),
      pickup: form.pickup.value,
      ret: form.ret.value,
      days: days,
      total: total,
      note: ""
    });
  }

  var data = AUREL.data();
  data.rentals.push({
    id: Date.now(),
    carId: selectedCar.id,
    car: carName,
    pickup: form.pickup.value,
    ret: form.ret.value,
    days: days,
    total: total,
    requestId: request ? request.id : "",
    status: request ? "Pending" : "Confirmed"
  });
  AUREL.save(data);
  AUREL.log((request ? "Sent a rent request for " : "Booked ") + carName + " for " + days + " day(s)");

  if (request) {
    showMsg(
      "rentMsg",
      "ok",
      "Request sent to the owner of the " + carName + ": " + days + " day(s), total " + AUREL.money(total) +
        ". Follow its status in Profile, Requests."
    );
    return;
  }

  showMsg(
    "rentMsg",
    "ok",
    "Booking confirmed: " + carName + ", " + days + " day(s), total " + AUREL.money(total) +
      ". You can see it in Profile, My Rentals."
  );
}

// Runs when the Rent form is sent: check the dates and save the rental.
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
  if (selectedCar.owner === AUREL.user().email) {
    showMsg("rentMsg", "bad", "This is your own car. You cannot rent it.");
    return;
  }
  confirmBooking(days);
}

// When the page is ready: draw the rent cars and connect the form (only on the rent page).
document.addEventListener("DOMContentLoaded", function () {
  var grid = document.getElementById("rentGrid");
  if (!grid) {
    return;
  }

  rentForm = document.getElementById("rentForm");
  today = new Date().toISOString().slice(0, 10);

  // Only cars with a daily rent price can be rented
  // (the built-in cars and the cars users listed for rent on the Sell page)
  rentCars = Cars.forRent();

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
