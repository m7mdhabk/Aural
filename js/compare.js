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

// Is this car already in the compare list? Gives true or false.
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

// The Compare button works like a switch: click once to add the car, click again to remove it.
// Returns true when the car is in the list after the click.
Cmp.toggle = function (carId) {
  if (Cmp.has(carId)) {
    Cmp.remove(carId);
    AUREL.toast("Removed from compare");
    return false;
  }
  Cmp.add(carId);
  return Cmp.has(carId);
};

// Take one car out of the compare list.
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
// A car without a number for the row (a listing without 0-100 time, for example) is left out of the comparison.
var COMPARE_ROWS = [
  { label: "Brand & Model", show: function (car) { return car.brand + " " + car.model; } },
  { label: "Year", show: function (car) { return car.year; }, field: "year", best: "max" },
  { label: "Price", show: function (car) { return AUREL.money(car.price); }, field: "price", best: "min" },
  { label: "Engine", show: function (car) { return car.engine; } },
  { label: "Horsepower", show: function (car) { return car.hp ? car.hp + " hp" : "N/A"; }, field: "hp", best: "max" },
  { label: "Transmission", show: function (car) { return car.trans; } },
  { label: "Fuel Type", show: function (car) { return car.fuel; } },
  { label: "Top Speed", show: function (car) { return car.top ? car.top + " km/h" : "N/A"; }, field: "top", best: "max" },
  { label: "0-100 km/h", show: function (car) { return car.acc ? car.acc + " s" : "N/A"; }, field: "acc", best: "min" },
  { label: "Fuel Consumption", show: function (car) { return car.cons ? car.cons + " L/100km" : "N/A"; }, field: "cons", best: "min" },
  { label: "Performance rating", show: function (car) { return stars(car, "performance"); }, rating: "performance" },
  { label: "Luxury rating", show: function (car) { return stars(car, "luxury"); }, rating: "luxury" },
  { label: "Comfort rating", show: function (car) { return stars(car, "comfort"); }, rating: "comfort" },
  { label: "Economy rating", show: function (car) { return stars(car, "economy"); }, rating: "economy" },
  { label: "Main Features", show: mainFeatures }
];

// "4/5" for a rating (listings have no ratings)
function stars(car, name) {
  if (!car.tags || !car.tags[name]) {
    return "N/A";
  }
  return car.tags[name] + " / 5";
}

// The number of a row for one car, or 0 when the car has none.
function rowNumber(car, row) {
  if (row.rating) {
    return (car.tags && car.tags[row.rating]) || 0;
  }
  return Number(car[row.field]) || 0;
}

// The first 2 interior and first 2 exterior features, joined with commas.
function mainFeatures(car) {
  var features = (car.interior || []).slice(0, 2).concat((car.exterior || []).slice(0, 2));
  if (features.length === 0) {
    return "N/A";
  }
  return features.join(", ");
}

// Returns the best value in a row (or null if there is nothing to compare: fewer than 2 numbers, or all the same).
function bestValue(cars, row) {
  var values = [];
  for (var i = 0; i < cars.length; i++) {
    var number = rowNumber(cars[i], row);
    if (number > 0) {
      values.push(number);
    }
  }
  if (values.length < 2) {
    return null;
  }

  var allSame = values.every(function (value) {
    return value === values[0];
  });
  if (allSame) {
    return null;
  }

  // Ratings and the other "max" rows: the highest wins. "min" rows: the lowest wins.
  if (row.best === "min") {
    return Math.min.apply(null, values);
  }
  return Math.max.apply(null, values);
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

// A row has a rating when the "rating" key is set. Its best value is the highest rating.
function rowBest(cars, row) {
  if (row.rating) {
    row.best = "max";
    return bestValue(cars, row);
  }
  if (row.field) {
    return bestValue(cars, row);
  }
  return null;
}

// The table body: one row per COMPARE_ROWS item. The best cell gets the "best" class and a star.
function tableBody(cars) {
  var html = "<tbody>";
  for (var i = 0; i < COMPARE_ROWS.length; i++) {
    var row = COMPARE_ROWS[i];
    var best = rowBest(cars, row);

    html += "<tr><td>" + row.label + "</td>";
    for (var j = 0; j < cars.length; j++) {
      var cellClass = "";
      var star = "";
      if (best !== null && rowNumber(cars[j], row) === best) {
        cellClass = "best";
        star = ' <span class="best-star">&#9733;</span>';
      }
      html += '<td class="' + cellClass + '">' + AUREL.esc(row.show(cars[j])) + star + "</td>";
    }
    html += "</tr>";
  }
  return html + "</tbody>";
}

// ---------- The bar charts ----------

// The charts: one group of bars per measurement.
//   better = "high" (a longer bar is better) or "low" (a shorter number is better: the bar is drawn the other way round)
var COMPARE_BARS = [
  { label: "Power", field: "hp", better: "high", show: function (car) { return car.hp + " hp"; } },
  { label: "Top speed", field: "top", better: "high", show: function (car) { return car.top + " km/h"; } },
  { label: "Acceleration 0-100 (shorter is better)", field: "acc", better: "low", show: function (car) { return car.acc + " s"; } },
  { label: "Fuel use (lower is better)", field: "cons", better: "low", show: function (car) { return car.cons + " L/100km"; } },
  { label: "Price (lower is better)", field: "price", better: "low", show: function (car) { return AUREL.money(car.price); } }
];

// How long is the bar (10 to 100 percent) for this car?
function barPercent(cars, bar, car) {
  var values = cars.map(function (item) { return Number(item[bar.field]) || 0; }).filter(Boolean);
  var value = Number(car[bar.field]) || 0;
  if (value === 0) {
    return 0;
  }
  if (bar.better === "high") {
    return Math.max(10, Math.round((value / Math.max.apply(null, values)) * 100));
  }
  return Math.max(10, Math.round((Math.min.apply(null, values) / value) * 100));
}

// Build the bar charts (power, speed, price...) for the compared cars.
function barsHtml(cars) {
  var html = '<div class="bars-grid">';
  for (var i = 0; i < COMPARE_BARS.length; i++) {
    var bar = COMPARE_BARS[i];
    var best = bestValue(cars, { field: bar.field, best: bar.better === "high" ? "max" : "min" });

    html += '<div class="panel bar-group"><h4>' + bar.label + "</h4>";
    for (var j = 0; j < cars.length; j++) {
      var car = cars[j];
      var percent = barPercent(cars, bar, car);
      var winnerClass = "";
      if (best !== null && Number(car[bar.field]) === best) {
        winnerClass = " winner";
      }
      var valueText = percent === 0 ? "N/A" : bar.show(car);
      html +=
        '<div class="bar-row">' +
        '<span class="bar-name">' + AUREL.esc(car.brand + " " + car.model) + "</span>" +
        '<div class="bar-track"><div class="bar-fill' + winnerClass + '" data-width="' + percent + '"></div></div>' +
        '<span class="bar-value">' + AUREL.esc(valueText) + "</span>" +
        "</div>";
    }
    html += "</div>";
  }
  return html + "</div>";
}

// Bars grow from 0 to their width a moment after they are drawn (the CSS animates the width).
function growBars(wrapper) {
  var fills = wrapper.querySelectorAll(".bar-fill");
  setTimeout(function () {
    for (var i = 0; i < fills.length; i++) {
      fills[i].style.width = fills[i].dataset.width + "%";
    }
  }, 60);
}

// ---------- The verdict ----------

// What each win means, in words.
var WIN_TEXT = {
  price: "Lowest price",
  hp: "Most powerful",
  top: "Highest top speed",
  acc: "Fastest 0-100",
  cons: "Most economical",
  year: "Newest",
  performance: "Best performance rating",
  luxury: "Most luxurious",
  comfort: "Most comfortable",
  economy: "Best economy rating"
};

// Count the wins of each car. Returns [{ car, wins: ["Lowest price", ...], valueScore }]
function scoreCars(cars) {
  var scores = cars.map(function (car) {
    var perThousand = 0;
    if (car.hp && car.price) {
      perThousand = car.hp / (car.price / 1000);
    }
    return { car: car, wins: [], valueScore: perThousand };
  });

  for (var i = 0; i < COMPARE_ROWS.length; i++) {
    var row = COMPARE_ROWS[i];
    var key = row.rating || row.field;
    if (!key || key === "year") {
      continue; // the year is shown in the table but does not decide the verdict
    }
    var best = rowBest(cars, row);
    if (best === null) {
      continue;
    }
    for (var j = 0; j < cars.length; j++) {
      if (rowNumber(cars[j], row) === best) {
        scores[j].wins.push(WIN_TEXT[key]);
      }
    }
  }
  return scores;
}

// Build the final 'which car wins' summary under the compare table.
function verdictHtml(cars) {
  var scores = scoreCars(cars);
  var sorted = scores.slice().sort(function (a, b) {
    return b.wins.length - a.wins.length;
  });
  var top = sorted[0];
  var isTie = sorted[1].wins.length === top.wins.length;

  // Best value for money = most horsepower for each $1,000
  var bestValueCar = scores.slice().sort(function (a, b) {
    return b.valueScore - a.valueScore;
  })[0];

  var title = "The winner: " + top.car.brand + " " + top.car.model;
  var intro = "It wins " + top.wins.length + " of the comparisons.";
  if (isTie) {
    title = "It is a close call";
    intro = "The top cars win the same number of comparisons (" + top.wins.length + "). Read the strengths below to decide.";
  }

  var html =
    '<div class="panel verdict">' +
    '<span class="eyebrow">The verdict</span>' +
    "<h3>" + AUREL.esc(title) + "</h3>" +
    "<p>" + intro + "</p>" +
    '<div class="verdict-cars">';

  for (var i = 0; i < scores.length; i++) {
    var item = scores[i];
    var crown = "";
    if (!isTie && item === top) {
      crown = ' <i class="fa-solid fa-crown gold"></i>';
    }
    var strengths = "<li>No clear win in the numbers</li>";
    if (item.wins.length > 0) {
      strengths = item.wins.map(function (text) { return "<li>" + text + "</li>"; }).join("");
    }
    html +=
      '<div class="verdict-car">' +
      "<h4>" + AUREL.esc(item.car.brand + " " + item.car.model) + crown + "</h4>" +
      "<small>" + item.wins.length + " win" + (item.wins.length === 1 ? "" : "s") + "</small>" +
      "<ul>" + strengths + "</ul>" +
      "</div>";
  }
  html += "</div>";

  if (bestValueCar.valueScore > 0) {
    html +=
      '<p class="verdict-value"><i class="fa-solid fa-coins gold"></i> Best value for money: <b>' +
      AUREL.esc(bestValueCar.car.brand + " " + bestValueCar.car.model) + "</b> (" +
      bestValueCar.valueScore.toFixed(1) + " hp for every $1,000)</p>";
  }
  return html + "</div>";
}

var CmpPage = {};

// Start the compare page: read the list and draw it.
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
  document.getElementById("shareCmp").onclick = CmpPage.share;
  document.getElementById("printCmp").onclick = function () {
    window.print();
  };
  document.getElementById("clearCmp").onclick = function () {
    AUREL.write("aurel_compare", []);
    Cmp.refresh();
    CmpPage.render();
  };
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

// Draw the compare table again with the current cars.
CmpPage.render = function () {
  var cars = Cmp.get().map(Cars.find).filter(Boolean);
  CmpPage.renderDropdown(cars.length);

  var wrapper = document.getElementById("cmpTable");
  var toolButtons = ["saveCmp", "shareCmp", "printCmp", "clearCmp"];

  // Need at least 2 cars to compare
  if (cars.length < 2) {
    wrapper.innerHTML =
      '<div class="empty cmp-empty"><i class="fa-solid fa-scale-balanced cmp-empty-icon"></i>' +
      "<h3>Select at least 2 cars</h3>" +
      '<p class="empty-text">You have ' + cars.length + ' in your list. ' +
      'Use the scale button on any car, or pick one from the list above.</p>' +
      '<a class="btn" href="explore.html">Browse Cars</a></div>';
    toolButtons.forEach(function (id) {
      document.getElementById(id).style.display = "none";
    });
    return;
  }
  toolButtons.forEach(function (id) {
    document.getElementById(id).style.display = "";
  });

  wrapper.innerHTML =
    verdictHtml(cars) +
    '<div class="table-wrap"><table>' + tableHead(cars) + tableBody(cars) + "</table></div>" +
    '<p class="compare-note"><span class="gold">&#9733;</span> marks the best value in that row ' +
    "(lowest price, highest power and speed, fastest acceleration, lowest consumption, highest rating).</p>" +
    '<h3 class="compare-subtitle">Power, speed and price at a glance</h3>' +
    barsHtml(cars);
  growBars(wrapper);

  // The "Remove" buttons
  var removeButtons = wrapper.querySelectorAll("[data-rm]");
  for (var i = 0; i < removeButtons.length; i++) {
    removeButtons[i].onclick = onRemoveClick;
  }
};

// Runs when the remove button of a compared car is clicked.
function onRemoveClick() {
  Cmp.remove(this.dataset.rm);
  CmpPage.render();
}

// Copy a link that opens this same comparison.
CmpPage.share = function () {
  var link = location.origin + location.pathname + "?ids=" + Cmp.get().join(",");
  if (location.protocol === "file:") {
    link = location.href.split("?")[0] + "?ids=" + Cmp.get().join(",");
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(link).then(function () {
      AUREL.toast("Link copied. Send it to a friend.");
    }, function () {
      window.prompt("Copy this link:", link);
    });
  } else {
    window.prompt("Copy this link:", link);
  }
};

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

// When the page is ready: update the compare bar, and draw the table if this is the compare page.
document.addEventListener("DOMContentLoaded", function () {
  Cmp.refresh();
  if (document.getElementById("cmpTable")) {
    CmpPage.init();
  }
});
