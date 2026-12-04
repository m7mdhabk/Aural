// home-extra.js
// Extra sections on the home page: stats band, new arrivals, brands strip.
// (The testimonials are plain HTML in home.html.)

// Numbers: cars, brands, cars for rent. They are counted from CARS, so they stay right when cars are added.
function showStatsBand(container) {
  var allCars = Cars.all();
  var brands = uniqueBrands(allCars);
  var rentable = Cars.forRent().length;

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

// The brand logos strip: a slow moving row. Each brand is a round gold badge with its first letters and its name.
// The same row is written twice so it can move left forever without a gap (the CSS moves it by half of its width).
function brandItems(brands) {
  var html = "";
  for (var i = 0; i < brands.length; i++) {
    var name = brands[i];
    var letters = name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
    html +=
      '<a class="brand-logo" href="explore.html?q=' + encodeURIComponent(name) + '">' +
      '<span class="brand-badge">' + letters + "</span>" +
      '<span class="brand-name">' + AUREL.esc(name) + "</span></a>";
  }
  return html;
}

// Draw the brand logos strip on the home page.
function showBrandsStrip(container) {
  var brands = uniqueBrands(Cars.all());
  container.innerHTML = '<div class="brands-track">' + brandItems(brands) + brandItems(brands) + "</div>";
}

// The 3 newest cars (highest year first).
function showNewArrivals(container) {
  var sorted = Cars.forSale().slice().sort(function (a, b) {
    return b.year - a.year;
  });
  var html = "";
  for (var i = 0; i < 3; i++) {
    html += Cars.card(sorted[i], { actions: false });
  }
  container.innerHTML = html;
}

// When the page is ready: fill the stats band, the brands strip and the other home sections.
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
