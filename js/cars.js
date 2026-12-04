// cars.js
// Helpers for finding cars, the car card used on many pages,
// and the featured cars + categories on the home page.

var Cars = {};

// Cars that users listed on the Sell page (for sale, for rent, or both). The data layer is store.js.
Cars.listings = function () {
  return Store.getListings();
};

// Is this car for sale? Built-in cars and listings with mode "sale" or "both" are.
Cars.isForSale = function (car) {
  return car.mode !== "rent";
};

// Can this car be rented? It needs a price per day, and a listing must not be "sale" only.
Cars.isForRent = function (car) {
  return car.rent > 0 && car.mode !== "sale";
};

// Cars shown on Explore (for sale) and on Rent (for rent). Listings from the Sell page appear on both.
Cars.forSale = function () {
  return Cars.all().filter(Cars.isForSale);
};

// Cars that can be rented (they have a price per day).
Cars.forRent = function () {
  return Cars.all().filter(Cars.isForRent);
};

// Every car: the built-in cars (CARS) plus the users' listings.
Cars.all = function () {
  return CARS.concat(Cars.listings());
};

// Find one car by its id (or undefined if there is no such car).
Cars.find = function (carId) {
  var allCars = Cars.all();
  for (var i = 0; i < allCars.length; i++) {
    if (allCars[i].id === String(carId)) {
      return allCars[i];
    }
  }
  return undefined;
};

// ---------- Car card ----------

// The image part of the card, with the "% match" label and the type tag.
function cardImage(car, options) {
  var matchLabel = "";
  if (options.match !== undefined && options.match !== null) {
    matchLabel = '<span class="match">' + options.match + "% match</span>";
  }

  var tagText = AUREL.esc(car.type);
  if (car.owner) {
    tagText = "Listed for sale";
    if (car.mode === "rent") {
      tagText = "Listed for rent";
    } else if (car.mode === "both") {
      tagText = "Sale or rent";
    }
  }

  return (
    '<div class="img">' +
    '<img src="' + car.images[0] + '" alt="' + AUREL.esc(car.brand + " " + car.model) + '" loading="lazy">' +
    matchLabel +
    '<span class="tag">' + tagText + "</span>" +
    "</div>"
  );
}

// The small row with year, horsepower, gearbox and fuel.
function cardSpecs(car) {
  var horsepower = "N/A";
  if (car.hp) {
    horsepower = car.hp + " hp";
  }

  // "8-Speed Automatic" is shortened to "Automatic"
  var gearbox = car.trans;
  var lastWord = car.trans.split(" ").slice(-1)[0];
  if (lastWord === "Automatic") {
    gearbox = "Automatic";
  }

  return (
    '<div class="specs">' +
    '<span><i class="fa-solid fa-calendar"></i>' + car.year + "</span>" +
    '<span><i class="fa-solid fa-bolt"></i>' + horsepower + "</span>" +
    '<span><i class="fa-solid fa-gears"></i>' + AUREL.esc(gearbox) + "</span>" +
    '<span><i class="fa-solid fa-gas-pump"></i>' + AUREL.esc(car.fuel) + "</span>" +
    "</div>"
  );
}

// The heart (favorite) and scale (compare) buttons.
function cardIconButtons(car) {
  var favClass = "";
  var heartStyle = "regular";
  if (Fav.has(car.id)) {
    favClass = "on";
    heartStyle = "solid";
  }

  var compareClass = "";
  var compareTitle = "Add to Compare";
  if (Cmp.has(car.id)) {
    compareClass = "on";
    compareTitle = "Remove from Compare";
  }

  return (
    '<button class="icon-btn fav ' + favClass + '" data-fav="' + car.id + '" title="Add to Favorites">' +
    '<i class="fa-' + heartStyle + ' fa-heart"></i></button>' +
    '<button class="icon-btn ' + compareClass + '" data-cmp="' + car.id + '" title="' + compareTitle + '">' +
    '<i class="fa-solid fa-scale-balanced"></i></button>'
  );
}

// The price on a card. A car that is only for rent shows its price per day.
function cardPrice(car) {
  if (car.mode === "rent") {
    return AUREL.money(car.rent) + ' <small class="per-day">/ day</small>';
  }
  return priceHtml(car);
}

// Builds the HTML of one car card.
// options: match (number), reason (text), basic (show specs), actions (show heart + compare buttons)
Cars.card = function (car, options) {
  options = options || {};

  var reasonHtml = "";
  if (options.reason) {
    reasonHtml = '<div class="reason">' + AUREL.esc(options.reason) + "</div>";
  }

  var specsHtml = "";
  if (options.basic) {
    specsHtml = cardSpecs(car);
  }

  var buttonsHtml = "";
  if (options.actions) {
    buttonsHtml = cardIconButtons(car);
  }

  return (
    '<article class="card">' +
    cardImage(car, options) +
    '<div class="body">' +
    "<h3>" + AUREL.esc(car.brand + " " + car.model) + "</h3>" +
    '<div class="price">' + cardPrice(car) + "</div>" +
    reasonHtml +
    specsHtml +
    '<div class="actions">' +
    '<a class="btn sm" href="car-details.html?id=' + car.id + '">View Details</a>' +
    buttonsHtml +
    "</div>" +
    "</div>" +
    "</article>"
  );
};

// One click listener on a container handles all heart / compare buttons inside it.
// "rerender" is called afterwards so the cards show the new state.
Cars.bind = function (container, rerender) {
  container.addEventListener("click", function (event) {
    var favButton = event.target.closest("[data-fav]");
    var compareButton = event.target.closest("[data-cmp]");

    if (favButton) {
      var changed = Fav.toggle(favButton.dataset.fav);
      if (changed && rerender) {
        rerender();
      }
    }
    if (compareButton) {
      Cmp.toggle(compareButton.dataset.cmp);
      if (rerender) {
        rerender();
      }
    }
  });
};

// ---------- Home page: featured cars and categories ----------

// The six cars shown under "Featured" (by id).
var FEATURED_IDS = ["2", "3", "8", "11", "4", "1"];

// Draw the featured cars (the first cars of the collection) on the home page.
function showFeaturedCars(container) {
  var html = "";
  for (var i = 0; i < CARS.length; i++) {
    if (FEATURED_IDS.indexOf(CARS[i].id) > -1) {
      html += Cars.card(CARS[i], { actions: false });
    }
  }
  container.innerHTML = html;
}

// Draw the category tiles (SUV, Sports, Sedan...) on the home page.
function showCategories(container) {
  var categories = ["SUV", "Sedan", "Coupe", "Sports"];
  var icons = {
    SUV: "fa-truck-monster",
    Sedan: "fa-car-side",
    Coupe: "fa-car-rear",
    Sports: "fa-flag-checkered"
  };
  var allCars = Cars.forSale();
  var html = "";

  for (var i = 0; i < categories.length; i++) {
    var type = categories[i];

    // Count the cars of this type
    var count = 0;
    for (var j = 0; j < allCars.length; j++) {
      if (allCars[j].type === type) {
        count++;
      }
    }

    html +=
      '<a class="cat" href="explore.html?type=' + type + '">' +
      '<i class="fa-solid ' + icons[type] + '"></i>' +
      "<h3>" + type + "</h3>" +
      "<small>" + count + " cars</small>" +
      "</a>";
  }
  container.innerHTML = html;
}

// When the page is ready: fill the featured cars and the categories if their boxes exist on this page.
document.addEventListener("DOMContentLoaded", function () {
  var featured = document.getElementById("featured");
  if (featured) {
    showFeaturedCars(featured);
  }

  var categories = document.getElementById("cats");
  if (categories) {
    showCategories(categories);
  }

  var heroImage = document.getElementById("heroImg");
  if (heroImage) {
    heroImage.src = "assets/cars/aston-martin-db12-1.jpg";
  }

  var aboutImage = document.getElementById("aboutImg");
  if (aboutImage) {
    aboutImage.src = "assets/cars/maserati-granturismo-1.jpg";
  }
});
