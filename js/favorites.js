// favorites.js
// The heart button: add or remove a car from the user's favorites.

var Fav = {};

// Is this car already in the favorites?
Fav.has = function (carId) {
  return AUREL.data().favorites.indexOf(String(carId)) > -1;
};

// Add the car if it is not a favorite yet, remove it if it is.
// Returns false when the user is not logged in (nothing changed).
Fav.toggle = function (carId) {
  if (!AUREL.requireLogin("save favorites")) {
    return false;
  }

  var data = AUREL.data();
  var position = data.favorites.indexOf(String(carId));

  if (position > -1) {
    // Already a favorite, so remove it
    data.favorites.splice(position, 1);
    AUREL.save(data);
    AUREL.toast("Removed from favorites");
  } else {
    // Not a favorite yet, so add it
    var car = Cars.find(carId);
    data.favorites.push(String(carId));
    AUREL.save(data);
    AUREL.log("Added " + car.brand + " " + car.model + " to favorites");
    AUREL.toast("Added to favorites");
  }
  return true;
};
