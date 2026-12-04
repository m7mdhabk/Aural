// smart-finder.js
// "Find Your Perfect Car" on the home page.
// It is not real AI: every car gets points (max 100) from simple rules.

var Finder = {};

// Points for one car, and a short sentence that explains why.
// answers = { budget, type, priority, usage, brand }
Finder.score = function (car, answers) {
  var points = 0;
  var reasons = [];

  // Budget (up to 35 points)
  if (car.price <= answers.budget) {
    points += 35;
    reasons.push("fits your budget of " + AUREL.money(answers.budget));
  } else {
    // Over budget: lose points the more expensive it is
    var overBy = (car.price - answers.budget) / answers.budget;
    points += Math.max(0, 35 - overBy * 70);
  }

  // Type (up to 20 points)
  if (answers.type === "any" || car.type === answers.type) {
    points += 20;
    if (answers.type !== "any") {
      reasons.push("is a " + car.type);
    }
  } else {
    points += 4;
  }

  // Priority, for example "comfort" or "speed" (up to 20 points)
  var rating = car.tags[answers.priority] || 3;
  points += rating * 4;
  if (rating >= 5) {
    reasons.push("is top-rated for " + answers.priority);
  }

  // Usage, for example "city" or "family" (15 points)
  if (car.usage.indexOf(answers.usage) > -1) {
    points += 15;
    reasons.push("suits " + answers.usage + " use");
  }

  // Brand (10 points, or 5 if the user has no favorite brand)
  if (answers.brand) {
    if (car.brand === answers.brand) {
      points += 10;
      reasons.push("is the " + answers.brand + " you asked for");
    }
  } else {
    points += 5;
  }

  var sentence = "A balanced all-round choice.";
  if (reasons.length > 0) {
    sentence = "This car " + reasons.slice(0, 3).join(", ") + ".";
  }
  return { score: Math.min(100, Math.round(points)), reason: sentence };
};

// The 3 best cars for these answers.
Finder.run = function (answers) {
  var results = [];
  var allCars = Cars.forSale();

  for (var i = 0; i < allCars.length; i++) {
    // Cars without ratings (user listings) are skipped
    if (allCars[i].tags) {
      var result = Finder.score(allCars[i], answers);
      results.push({ car: allCars[i], score: result.score, reason: result.reason });
    }
  }

  // Highest score first
  results.sort(function (a, b) {
    return b.score - a.score;
  });
  return results.slice(0, 3);
};

// When the page is ready: connect the 'Find Your Perfect Car' form (only on the home page).
document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("finderForm");
  if (!form) {
    return;
  }
  var output = document.getElementById("finderOut");

  // Fill the brand dropdown with the different brands (A to Z)
  var brands = [];
  for (var i = 0; i < CARS.length; i++) {
    if (brands.indexOf(CARS[i].brand) === -1) {
      brands.push(CARS[i].brand);
    }
  }
  brands.sort();

  var brandOptions = '<option value="">Any brand (optional)</option>';
  for (var j = 0; j < brands.length; j++) {
    brandOptions += "<option>" + brands[j] + "</option>";
  }
  form.brand.innerHTML = brandOptions;

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var matches = Finder.run({
      budget: +form.budget.value,
      type: form.type.value,
      priority: form.priority.value,
      usage: form.usage.value,
      brand: form.brand.value
    });

    var html = '<h3 class="matches-title">Your Best Matches</h3><div class="grid">';
    for (var k = 0; k < matches.length; k++) {
      html += Cars.card(matches[k].car, { match: matches[k].score, reason: matches[k].reason, actions: false });
    }
    output.innerHTML = html + "</div>";

    output.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
});
