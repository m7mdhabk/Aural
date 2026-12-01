// home-extra.js
// Extra sections on the home page: stats band, new arrivals, brands strip.
// (The testimonials are plain HTML in home.html.)

// Numbers: cars, brands, cars for rent. They are counted from CARS, so they stay right when cars are added.
function showStatsBand(container) {
  var allCars = Cars.all();
  var brands = uniqueBrands(allCars);
  var rentable = 0;

  for (var i = 0; i < allCars.length; i++) {
    if (allCars[i].rent) {
      rentable++;
    }
  }

  var stats = [
    [allCars.length, "Cars in the collection"],
    [brands.length, "Luxury brands"],
    [rentable, "Cars you can rent"],
    ["24/7", "Browse and compare"]
  ];

  var items = "";
  var copy = "";
  for (var j = 0; j < stats.length; j++) {
    items += "<div><b>" + stats[j][0] + "</b>" + stats[j][1] + "</div>";
    // data-cnt="1" tells polish.js not to count this copy, only the first one counts up
    copy += '<div><b data-cnt="1">' + stats[j][0] + "</b>" + stats[j][1] + "</div>";
  }

  // The same items are written twice, so the strip can move right to left and start again without a gap.
  // The CSS moves the track by half of its width (see .stats-track in style.css).
  container.innerHTML = '<div class="stats-track">' + items + copy + "</div>";
}

// A list of the brand names without repeats, sorted A to Z.
function uniqueBrands(allCars) {
  var brands = [];
  for (var i = 0; i < allCars.length; i++) {
    if (brands.indexOf(allCars[i].brand) === -1) {
      brands.push(allCars[i].brand);
    }
  }
  return brands.sort();
}

function showBrandsStrip(container) {
  var brands = uniqueBrands(Cars.all());
  var html = "";
  for (var i = 0; i < brands.length; i++) {
    html += '<a href="explore.html?q=' + encodeURIComponent(brands[i]) + '">' + AUREL.esc(brands[i]) + "</a>";
  }
  container.innerHTML = html;
}

// The 3 newest cars (highest year first).
function showNewArrivals(container) {
  var sorted = Cars.all().slice().sort(function (a, b) {
    return b.year - a.year;
  });
  var html = "";
  for (var i = 0; i < 3; i++) {
    html += Cars.card(sorted[i], { actions: false });
  }
  container.innerHTML = html;
}

document.addEventListener("DOMContentLoaded", function () {
  var statsBand = document.getElementById("statsBand");
  if (statsBand) {
    showStatsBand(statsBand);
  }
  var brands = document.getElementById("brandsStrip");
  if (brands) {
    showBrandsStrip(brands);
  }
  var arrivals = document.getElementById("arrivals");
  if (arrivals) {
    showNewArrivals(arrivals);
  }
});
