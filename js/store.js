// store.js
// THE DATA LAYER for listings and requests.
//
// Every page asks this file for listings and requests. Nobody else touches those LocalStorage keys.
// For now the data lives in LocalStorage (this browser only).
// BACKEND TEAMMATE: replace the inside of each function with a fetch() call to your API.
// Keep the names, the inputs and the shape of the returned data, and the pages will work without other changes.
//
// A listing is a car object (same shape as the cars in cars-data.js) with these extra fields:
//   owner        email of the seller
//   mode         "sale", "rent" or "both"
//   price        selling price (0 when mode is "rent")
//   rent         price per day (0 when mode is "sale")
//   availFrom    first day the car can be rented, "2026-12-01" (empty = any day)
//   availTo      last day the car can be rented (empty = any day)
//
// A request is one buy or rent request that a user sent to the owner of a listing:
//   { id, type ("buy" or "rent"), carId, carName, ownerEmail, fromEmail, fromName, phone,
//     note, pickup, ret, days, total, payment, status ("Pending", "Accepted" or "Rejected"),
//     at, ownerSeen (did the owner see it), buyerSeen (did the sender see the answer) }

var Store = {};

var LISTINGS_KEY = "aurel_listings";
var REQUESTS_KEY = "aurel_requests";

// ---------- Listings ----------

// All the listings of all the users.
Store.getListings = function () {
  return AUREL.read(LISTINGS_KEY, []);
};

// Save the whole list of listings. Returns false if the browser storage is full.
Store.saveListings = function (listings) {
  try {
    AUREL.write(LISTINGS_KEY, listings);
    return true;
  } catch (error) {
    return false;
  }
};

// Add one listing. Returns false if the browser storage is full.
Store.addListing = function (listing) {
  var listings = Store.getListings();
  listings.push(listing);
  return Store.saveListings(listings);
};

// Remove one listing by its id.
Store.removeListing = function (carId) {
  var remaining = Store.getListings().filter(function (car) {
    return car.id !== carId;
  });
  Store.saveListings(remaining);
};

// ---------- Requests ----------

// Get all saved requests.
Store.getRequests = function () {
  return AUREL.read(REQUESTS_KEY, []);
};

// Save the list of requests.
Store.saveRequests = function (requests) {
  AUREL.write(REQUESTS_KEY, requests);
};

// Send a new request to the owner of a listing. "details" holds the fields listed above.
// Returns the saved request.
Store.addRequest = function (details) {
  var requests = Store.getRequests();
  details.id = "R" + Date.now();
  details.status = "Pending";
  details.at = new Date().toISOString();
  details.ownerSeen = false;
  details.buyerSeen = true;
  requests.push(details);
  Store.saveRequests(requests);
  return details;
};

// Find one request by id.
Store.findRequest = function (requestId) {
  var requests = Store.getRequests();
  for (var i = 0; i < requests.length; i++) {
    if (requests[i].id === requestId) {
      return requests[i];
    }
  }
  return undefined;
};

// The owner answers a request: status is "Accepted" or "Rejected".
Store.answerRequest = function (requestId, status) {
  var requests = Store.getRequests();
  for (var i = 0; i < requests.length; i++) {
    if (requests[i].id === requestId) {
      requests[i].status = status;
      requests[i].ownerSeen = true;
      requests[i].buyerSeen = false; // the sender has a new notification
    }
  }
  Store.saveRequests(requests);
};

// Requests that other users sent to MY listings (newest first).
Store.requestsToMe = function (email) {
  return Store.getRequests().filter(function (request) {
    return request.ownerEmail === email;
  }).reverse();
};

// Requests that I sent (newest first).
Store.requestsFromMe = function (email) {
  return Store.getRequests().filter(function (request) {
    return request.fromEmail === email;
  }).reverse();
};

// Mark the notifications of this user as read.
Store.markSeen = function (email) {
  var requests = Store.getRequests();
  for (var i = 0; i < requests.length; i++) {
    if (requests[i].ownerEmail === email) {
      requests[i].ownerSeen = true;
    }
    if (requests[i].fromEmail === email) {
      requests[i].buyerSeen = true;
    }
  }
  Store.saveRequests(requests);
};

// Notifications for one user: new requests on their cars and answers to their own requests.
// Returns a list of { text, at, unread }, newest first.
Store.notificationsFor = function (email) {
  var list = [];
  Store.requestsToMe(email).forEach(function (request) {
    var action = request.type === "buy" ? "wants to buy" : "wants to rent";
    list.push({
      text: request.fromName + " " + action + " your " + request.carName + " (" + request.status.toLowerCase() + ")",
      at: request.at,
      unread: !request.ownerSeen
    });
  });
  Store.requestsFromMe(email).forEach(function (request) {
    if (request.status !== "Pending") {
      list.push({
        text: "Your " + request.type + " request for the " + request.carName + " was " + request.status.toLowerCase(),
        at: request.at,
        unread: !request.buyerSeen
      });
    }
  });
  list.sort(function (a, b) {
    return b.at.localeCompare(a.at);
  });
  return list;
};

// ---------- Recently viewed cars (kept per browser) ----------

var RECENT_KEY = "aurel_recent";
var MAX_RECENT = 6;

// Remember that this car was viewed (for 'recently viewed').
Store.addRecent = function (carId) {
  var list = AUREL.read(RECENT_KEY, []).filter(function (id) {
    return id !== String(carId);
  });
  list.unshift(String(carId));
  AUREL.write(RECENT_KEY, list.slice(0, MAX_RECENT));
};

// Get the list of recently viewed cars.
Store.getRecent = function () {
  return AUREL.read(RECENT_KEY, []);
};
