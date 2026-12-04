// sell.js
// The Sell page: a form to list your own car for sale (saved in LocalStorage).

var sellForm;
var previews;        // the box that shows the chosen photos
var images = [];     // the chosen photos as text (data URLs), the first one is the main photo

var MAX_IMAGE_WIDTH = 900;
var MAX_PHOTOS = 4;

// Read one file, shrink it (so LocalStorage does not get full) and give the result to "done".
function shrinkImage(file, done) {
  var reader = new FileReader();

  reader.onload = function () {
    var picture = new Image();

    picture.onload = function () {
      var width = Math.min(MAX_IMAGE_WIDTH, picture.width);
      var height = (picture.height * width) / picture.width;

      var canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(picture, 0, 0, width, height);

      done(canvas.toDataURL("image/jpeg", 0.8));
    };

    picture.src = reader.result;
  };

  reader.readAsDataURL(file);
}

// Show the chosen photos under the input. The first one gets the label "Main".
function showPreviews() {
  var html = "";
  for (var i = 0; i < images.length; i++) {
    var label = i === 0 ? "<em>Main</em>" : "";
    html += '<div class="preview-box"><img src="' + images[i] + '" alt="Photo ' + (i + 1) + '">' + label + "</div>";
  }
  previews.innerHTML = html;
}

// The user chose files in the photo input.
function onImageChosen() {
  var files = Array.prototype.slice.call(sellForm.image.files, 0, MAX_PHOTOS);
  images = [];
  previews.innerHTML = "";
  if (files.length === 0) {
    return;
  }

  // Only image files are allowed
  for (var i = 0; i < files.length; i++) {
    if (!/^image\//.test(files[i].type)) {
      fieldErr(sellForm.image, "Please choose image files only.");
      sellForm.image.value = "";
      return;
    }
  }

  fieldErr(sellForm.image, "");

  // The photos load one by one; "ready" counts them. The order of the list stays the order of the files.
  var results = [];
  var ready = 0;
  files.forEach(function (file, index) {
    shrinkImage(file, function (data) {
      results[index] = data;
      ready++;
      if (ready === files.length) {
        images = results;
        showPreviews();
      }
    });
  });
}

// "sale", "rent" or "both" (the choice at the top of the form)
function chosenMode() {
  return sellForm.mode.value;
}

// Show the price fields that fit the choice: sale price for "sale" and "both", rent fields for "rent" and "both".
function showFieldsForMode() {
  var mode = chosenMode();
  var saleFields = sellForm.querySelectorAll(".sale-field");
  var rentFields = sellForm.querySelectorAll(".rent-field");
  for (var i = 0; i < saleFields.length; i++) {
    saleFields[i].style.display = mode === "rent" ? "none" : "";
  }
  for (var j = 0; j < rentFields.length; j++) {
    rentFields[j].style.display = mode === "sale" ? "none" : "";
  }
}

// Show what the seller receives after the 1% AUREL fee, under the selling price.
function updateFeeHint() {
  var hint = document.getElementById("sellFeeHint");
  if (!hint) {
    return;
  }
  var price = +sellForm.price.value;
  if (chosenMode() === "rent") {
    hint.innerHTML = "Renting through AUREL has no fee.";
    return;
  }
  if (!(price > 0)) {
    hint.innerHTML = "";
    return;
  }
  hint.innerHTML = "You receive <b>" + AUREL.money(AUREL.sellerNet(price)) + "</b> after the 1% AUREL fee (" +
    AUREL.money(AUREL.feeOn(price)) + ").";
}

// Check every field. Returns true when all are fine.
function sellFormIsValid() {
  var form = sellForm;
  var year = +form.year.value;
  var allGood = true;

  // Shows the error under the input when "isBad" is true
  function check(input, isBad, message) {
    if (!fieldErr(input, isBad ? message : "")) {
      allGood = false;
    }
  }

  check(form.brand, !form.brand.value.trim(), "Brand is required.");
  check(form.model, !form.model.value.trim(), "Model is required.");
  check(form.year, !(year >= 1990 && year <= new Date().getFullYear() + 1), "Enter a valid year.");
  check(form.category, !form.category.value, "Choose a category.");
  check(form.mileage, form.mileage.value === "" || +form.mileage.value < 0, "Enter the mileage in km.");
  check(form.trans, !form.trans.value, "Choose a transmission.");
  check(form.fuel, !form.fuel.value, "Choose a fuel type.");
  var mode = chosenMode();
  check(form.price, mode !== "rent" && !(+form.price.value > 0), "Enter a price above 0.");
  check(form.rentPrice, mode !== "sale" && !(+form.rentPrice.value > 0), "Enter the price per day.");
  var datesAreWrong = form.availFrom.value && form.availTo.value && form.availTo.value < form.availFrom.value;
  check(form.availTo, mode !== "sale" && datesAreWrong, "The end date cannot be before the start date.");
  check(form.desc, form.desc.value.trim().length < 15, "Write at least 15 characters.");
  check(form.seller, form.seller.value.trim().length < 3, "Enter your name.");
  check(form.email, !EMAIL_PATTERN.test(form.email.value), "Enter a valid email.");
  check(form.phone, !PHONE_PATTERN.test(form.phone.value.trim()), "Enter a valid phone number.");
  check(form.condition, !form.condition.value, "Choose the condition.");
  check(form.city, form.city.value.trim().length < 2, "Enter the city.");
  check(form.hp, form.hp.value !== "" && +form.hp.value < 0, "Horsepower cannot be negative.");
  check(form.image, images.length === 0, "Upload at least one car photo.");
  check(form.agree, !form.agree.checked, "Please agree to the seller rules.");

  return allGood;
}

// Build the car object from the form (same shape as the cars in cars-data.js).
function buildListing() {
  var form = sellForm;
  var mileage = +form.mileage.value;

  // Key features: "A, B, C" becomes a list of lines
  var features = form.features.value.split(",").map(function (item) {
    return item.trim();
  }).filter(Boolean);

  return {
    id: "L" + Date.now(),
    owner: AUREL.user().email,
    brand: form.brand.value.trim(),
    model: form.model.value.trim(),
    year: +form.year.value,
    type: form.category.value,
    mode: chosenMode(),
    price: chosenMode() === "rent" ? 0 : +form.price.value,
    rent: chosenMode() === "sale" ? 0 : +form.rentPrice.value,
    availFrom: chosenMode() === "sale" ? "" : form.availFrom.value,
    availTo: chosenMode() === "sale" ? "" : form.availTo.value,
    mileage: mileage,
    engine: form.engine.value.trim() || "N/A",
    hp: +form.hp.value || 0,
    trans: form.trans.value,
    fuel: form.fuel.value,
    top: 0,
    acc: 0,
    cons: 0,
    usage: [],
    desc: form.desc.value.trim(),
    interior: ["Seller: " + form.seller.value.trim(), "Mileage: " + mileage.toLocaleString() + " km"]
      .concat(form.owners.value !== "" ? ["Previous owners: " + form.owners.value] : [])
      .concat(form.service.value ? [form.service.value] : [])
      .concat(features),
    exterior: [
      "Condition: " + form.condition.value,
      "Location: " + form.city.value.trim(),
      form.accident.value || "Accident history not given",
      "Contact: " + form.phone.value.trim()
    ],
    images: images
  };
}

// Runs when the Sell form is sent: check the fields and save the listing.
function onSellFormSubmit(event) {
  event.preventDefault();

  if (!sellFormIsValid()) {
    showMsg("sellMsg", "bad", "Please fix the errors above.");
    return;
  }
  if (!AUREL.requireLogin("list your car")) {
    return;
  }

  var listing = buildListing();

  // Saving can fail if the browser storage is full (big photo)
  if (!Store.addListing(listing)) {
    showMsg("sellMsg", "bad", "Storage is full. Try a smaller image.");
    return;
  }

  var words = { sale: "for sale", rent: "for rent", both: "for sale and for rent" };
  AUREL.log("Listed " + listing.brand + " " + listing.model + " " + words[listing.mode]);

  var where = { sale: "Explore", rent: "Rent", both: "Explore and Rent" };
  showMsg("sellMsg", "ok", "Your listing was added. It now appears on " + where[listing.mode] + " and in your profile.");

  // Clear the form for the next car
  sellForm.reset();
  previews.innerHTML = "";
  images = [];
  showFieldsForMode();
}

// When the page is ready: connect the sell form and the photo preview (only on the sell page).
document.addEventListener("DOMContentLoaded", function () {
  sellForm = document.getElementById("sellForm");
  if (!sellForm) {
    return;
  }
  previews = document.getElementById("previews");

  // Pre-fill name and email for a logged in user
  var user = AUREL.user();
  if (user) {
    sellForm.seller.value = user.name;
    sellForm.email.value = user.email;
  }

  // Dates in the past cannot be offered for rent
  var todayText = new Date().toISOString().slice(0, 10);
  sellForm.availFrom.min = todayText;
  sellForm.availTo.min = todayText;

  document.getElementById("modeChoice").addEventListener("change", showFieldsForMode);
  document.getElementById("modeChoice").addEventListener("change", updateFeeHint);
  sellForm.price.addEventListener("input", updateFeeHint);
  showFieldsForMode();
  updateFeeHint();

  sellForm.image.addEventListener("change", onImageChosen);
  sellForm.addEventListener("submit", onSellFormSubmit);
});
