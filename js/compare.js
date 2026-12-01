// compare.js
// The compare list (up to 3 cars) and the compare page.
//
// Part 1: Cmp     = the list of chosen car ids (saved in LocalStorage)
// Part 2: CmpPage = the compare table on compare.html

var MAX_COMPARE = 3;

// ---------- Part 1: the compare list ----------

var Cmp = {};

// The ids of the cars in the compare list.
Cmp.get = function () {
  return AUREL.read("aurel_compare", []);
};

Cmp.has = function (carId) {
  return Cmp.get().indexOf(String(carId)) > -1;
};

// Add a car to the list (max 3, no duplicates).
Cmp.add = function (carId) {
  var list = Cmp.get();
  carId = String(carId);

  if (list.indexOf(carId) > -1) {
    AUREL.toast("Already in compare list");
    return;
  }
  if (list.length >= MAX_COMPARE) {
    AUREL.toast("You can compare up to 3 cars. Remove one first.");
    return;
  }

  list.push(carId);
  AUREL.write("aurel_compare", list);
  Cmp.refresh();

  var car = Cars.find(carId);
  AUREL.toast(
    AUREL.esc(car.brand + " " + car.model) +
    ' added to compare. <a class="gold" href="compare.html">Open</a>'
  );
};

Cmp.remove = function (carId) {
  var newList = [];
  var list = Cmp.get();
  for (var i = 0; i < list.length; i++) {
    if (list[i] !== String(carId)) {
      newList.push(list[i]);
    }
  }
  AUREL.write("aurel_compare", newList);
  Cmp.refresh();
};

// Update the number badge in the navbar and the bar at the bottom of the page.
Cmp.refresh = function () {
  var count = Cmp.get().length;

  var badges = document.querySelectorAll("[data-cmp-count]");
  for (var i = 0; i < badges.length; i++) {
    badges[i].textContent = count;
    if (count > 0) {
      badges[i].style.display = "";
    } else {
      badges[i].style.display = "none";
    }
  }

  var bar = document.getElementById("cmpBar");
  if (bar) {
    bar.classList.toggle("show", count > 0);
    bar.querySelector("span").textContent = count + " of 3 selected";
  }
};

// ---------- Part 2: the compare page ----------

// One row of the table:
//   label  = text in the first column
//   show   = function that returns the text to display for a car
//   field  = the number we compare to find the best car (optional)
//   best   = "min" (lowest wins) or "max" (highest wins)
var COMPARE_ROWS = [
  { label: "Brand & Model", show: function (car) { return car.brand + " " + car.model; } },
  { label: "Price", show: function (car) { return AUREL.money(car.price); }, field: "price", best: "min" },
  { label: "Engine", show: function (car) { return car.engine; } },
  { label: "Horsepower", show: function (car) { return car.hp + " hp"; }, field: "hp", best: "max" },
  { label: "Transmission", show: function (car) { return car.trans; } },
  { label: "Fuel Type", show: function (car) { return car.fuel; } },
  { label: "Top Speed", show: function (car) { return car.top + " km/h"; }, field: "top", best: "max" },
  { label: "0-100 km/h", show: function (car) { return car.acc + " s"; }, field: "acc", best: "min" },
  { label: "Fuel Consumption", show: function (car) { return car.cons + " L/100km"; }, field: "cons", best: "min" },
  { label: "Main Features", show: mainFeatures }
];

// The first 2 interior and first 2 exterior features, joined with commas.
function mainFeatures(car) {
  var features = (car.interior || []).slice(0, 2).concat((car.exterior || []).slice(0, 2));
  if (features.length === 0) {
    return "N/A";
  }
  return features.join(", ");
}

// Returns the best value in a row (or null if all cars have the same value).
function bestValue(cars, row) {
  var values = [];
  for (var i = 0; i < cars.length; i++) {
    values.push(cars[i][row.field]);
  }

  var allSame = values.every(function (value) {
    return value === values[0];
  });
  if (allSame) {
    return null;
  }

  if (row.best === "max") {
    return Math.max.apply(null, values);
  }
  return Math.min.apply(null, values);
}

// The table head: one column per car with its picture and buttons.
function tableHead(cars) {
  var html = "<thead><tr><th></th>";
  for (var i = 0; i < cars.length; i++) {
    var car = cars[i];
    html +=
      '<th class="compare-cell">' +
      '<img src="' + car.images[0] + '" alt="">' +
      "<div>" + AUREL.esc(car.brand + " " + car.model) + "</div>" +
      '<div class="compare-card-buttons">' +
      '<a class="btn sm outline" href="car-details.html?id=' + car.id + '">Details</a>' +
      '<button class="btn sm danger" data-rm="' + car.id + '">Remove</button>' +
      "</div>" +
      "</th>";
  }
  return html + "</tr></thead>";
}

// The table body: one row per COMPARE_ROWS item. The best cell gets the "best" class.
function tableBody(cars) {
  var html = "<tbody>";
  for (var i = 0; i < COMPARE_ROWS.length; i++) {
    var row = COMPARE_ROWS[i];
    var best = null;
    if (row.field) {
      best = bestValue(cars, row);
    }

    html += "<tr><td>" + row.label + "</td>";
    for (var j = 0; j < cars.length; j++) {
      var cellClass = "";
      if (best !== null && cars[j][row.field] === best) {
        cellClass = "best";
      }
      html += '<td class="' + cellClass + '">' + AUREL.esc(row.show(cars[j])) + "</td>";
    }
    html += "</tr>";
  }
  return html + "</tbody>";
}

var CmpPage = {};

CmpPage.init = function () {
  // compare.html?ids=1,2,3 fills the list from the address
  var idsFromAddress = AUREL.param("ids");
  if (idsFromAddress) {
    var validIds = idsFromAddress.split(",").filter(function (id) {
      return Cars.find(id);
    });
    AUREL.write("aurel_compare", validIds.slice(0, MAX_COMPARE));
    Cmp.refresh();
  }

  CmpPage.render();

  document.getElementById("saveCmp").onclick = CmpPage.save;
  document.getElementById("addSel").onchange = function () {
    if (this.value) {
      Cmp.add(this.value);
      CmpPage.render();
    }
  };
};

// The "+ Add another car..." dropdown only lists cars that are not chosen yet.
CmpPage.renderDropdown = function (chosenCount) {
  var dropdown = document.getElementById("addSel");
  var html = '<option value="">+ Add another car...</option>';

  var allCars = Cars.all();
  for (var i = 0; i < allCars.length; i++) {
    if (!Cmp.has(allCars[i].id)) {
      html += '<option value="' + allCars[i].id + '">' + AUREL.esc(allCars[i].brand + " " + allCars[i].model) + "</option>";
    }
  }
  dropdown.innerHTML = html;

  // Hide the dropdown when the list is full
  if (chosenCount >= MAX_COMPARE) {
    dropdown.style.display = "none";
  } else {
    dropdown.style.display = "";
  }
};

CmpPage.render = function () {
  var cars = Cmp.get().map(Cars.find).filter(Boolean);
  CmpPage.renderDropdown(cars.length);

  var wrapper = document.getElementById("cmpTable");
  var saveButton = document.getElementById("saveCmp");

  // Need at least 2 cars to compare
  if (cars.length < 2) {
    wrapper.innerHTML =
      '<div class="empty"><h3>Select at least 2 cars</h3>' +
      '<p class="empty-text">You have ' + cars.length + ' in your list. ' +
      'Use "Add to Compare" on Explore, or pick one from the list above.</p>' +
      '<a class="btn" href="explore.html">Browse Cars</a></div>';
    saveButton.style.display = "none";
    return;
  }
  saveButton.style.display = "";

  wrapper.innerHTML =
    '<div class="table-wrap"><table>' + tableHead(cars) + tableBody(cars) + "</table></div>" +
    '<p class="compare-note"><span class="gold">★</span> marks the best value in that row ' +
    "(lowest price, highest power and speed, fastest acceleration, lowest consumption).</p>";

  // The "Remove" buttons
  var removeButtons = wrapper.querySelectorAll("[data-rm]");
  for (var i = 0; i < removeButtons.length; i++) {
    removeButtons[i].onclick = onRemoveClick;
  }
};

function onRemoveClick() {
  Cmp.remove(this.dataset.rm);
  CmpPage.render();
}

// Save the current comparison to the user's profile.
CmpPage.save = function () {
  if (!AUREL.requireLogin("save comparisons")) {
    return;
  }

  var ids = Cmp.get();
  var names = ids.map(function (id) {
    var car = Cars.find(id);
    return car.brand + " " + car.model;
  });

  var data = AUREL.data();
  data.comparisons.push({ id: Date.now(), ids: ids, names: names, at: new Date().toISOString() });
  AUREL.save(data);

  AUREL.log("Saved comparison: " + names.join(" vs "));
  AUREL.toast('Comparison saved to your <a class="gold" href="profile.html">profile</a>.');
};

// ---------- Start ----------

document.addEventListener("DOMContentLoaded", function () {
  Cmp.refresh();
  if (document.getElementById("cmpTable")) {
    CmpPage.init();
  }
});
