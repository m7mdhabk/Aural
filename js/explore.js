// explore.js
// The Explore page: search box, filters, sorting and the grid of cars.

var filters = {};

// Fill the "All brands" and "All years" dropdowns from the car list.
function fillDropdown(dropdown, firstLabel, values) {
  var html = '<option value="">' + firstLabel + "</option>";
  for (var i = 0; i < values.length; i++) {
    html += "<option>" + AUREL.esc(values[i]) + "</option>";
  }
  dropdown.innerHTML = html;
}

// A list of the different values in an array, without repeats.
function uniqueValues(list) {
  var result = [];
  for (var i = 0; i < list.length; i++) {
    if (result.indexOf(list[i]) === -1) {
      result.push(list[i]);
    }
  }
  return result;
}

// Does this car pass all the filters the user chose?
function carMatchesFilters(car) {
  var search = filters.search.value.trim().toLowerCase();
  var maxPrice = +filters.price.value || Infinity;

  var name = (car.brand + " " + car.model).toLowerCase();
  if (search && name.indexOf(search) === -1) {
    return false;
  }
  if (filters.brand.value && car.brand !== filters.brand.value) {
    return false;
  }
  if (filters.type.value && car.type !== filters.type.value) {
    return false;
  }
  if (car.price > maxPrice) {
    return false;
  }
  if (filters.year.value && String(car.year) !== filters.year.value) {
    return false;
  }
  return true;
}

// Sort the cars by the chosen option: low price, high price, or name (default).
function sortCars(cars) {
  var sortBy = filters.sort.value;
  cars.sort(function (a, b) {
    if (sortBy === "low") {
      return a.price - b.price;
    }
    if (sortBy === "high") {
      return b.price - a.price;
    }
    return (a.brand + a.model).localeCompare(b.brand + b.model);
  });
}

// Draw the cars on the page.
function showCars() {
  var cars = Cars.forSale().filter(carMatchesFilters);
  sortCars(cars);

  // "5 cars found"
  var plural = "s";
  if (cars.length === 1) {
    plural = "";
  }
  document.getElementById("count").textContent = cars.length + " car" + plural + " found";

  var grid = document.getElementById("carGrid");
  if (cars.length === 0) {
    grid.innerHTML = '<div class="empty empty-wide">No cars match your filters. Try clearing some.</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < cars.length; i++) {
    html += Cars.card(cars[i], { actions: true, basic: true });
  }
  grid.innerHTML = html;
}

// The "Reset" button: clear every filter.
function resetFilters() {
  filters.search.value = "";
  filters.brand.value = "";
  filters.type.value = "";
  filters.price.value = "";
  filters.year.value = "";
  filters.sort.value = "name";
  showCars();
}

// When the page is ready: show all cars and connect the search box, filters and sorting.
document.addEventListener("DOMContentLoaded", function () {
  var grid = document.getElementById("carGrid");
  if (!grid) {
    return;
  }

  // The form controls (the search box has the id "q")
  filters.search = document.getElementById("q");
  filters.brand = document.getElementById("brand");
  filters.type = document.getElementById("type");
  filters.price = document.getElementById("price");
  filters.year = document.getElementById("year");
  filters.sort = document.getElementById("sort");

  // Fill the brand and year dropdowns
  var allCars = Cars.all();
  var brands = uniqueValues(allCars.map(function (car) { return car.brand; })).sort();
  var years = uniqueValues(allCars.map(function (car) { return car.year; })).sort().reverse();
  fillDropdown(filters.brand, "All brands", brands);
  fillDropdown(filters.year, "All years", years);

  // explore.html?type=SUV&q=bmw starts with those filters
  if (AUREL.param("type")) {
    filters.type.value = AUREL.param("type");
  }
  if (AUREL.param("q")) {
    filters.search.value = AUREL.param("q");
  }

  // Draw again every time a filter changes (typing in the search box counts too)
  filters.search.addEventListener("input", showCars);
  filters.brand.addEventListener("change", showCars);
  filters.type.addEventListener("change", showCars);
  filters.price.addEventListener("change", showCars);
  filters.year.addEventListener("change", showCars);
  filters.sort.addEventListener("change", showCars);
  document.getElementById("reset").onclick = resetFilters;

  Cars.bind(grid, showCars);
  showCars();
});
