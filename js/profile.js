// profile.js
// The Profile page: a dashboard with tabs
// (overview, favorites, rentals, orders, listings, comparisons).

var TAB_NAMES = ["overview", "favorites", "rentals", "orders", "requests", "listings", "comparisons", "details"];

var profileUser; // the logged in user

// Shown inside a tab when it has nothing to list.
function emptyMessage(text) {
  return '<div class="empty">' + text + "</div>";
}

// The cars this user listed for sale.
function myListings() {
  return Cars.listings().filter(function (car) {
    return car.owner === profileUser.email;
  });
}

// Put extra buttons at the end of a car card (before the closing tags).
function addButtonsToCard(cardHtml, buttonsHtml) {
  return cardHtml.replace("</div></div></article>", buttonsHtml + "</div></div></article>");
}

// The status of an order or a rental. When it was sent to the owner of a listing as a request,
// the status is the owner's answer (Pending, Accepted or Rejected).
function statusOf(item) {
  if (item.requestId) {
    var request = Store.findRequest(item.requestId);
    if (request) {
      return request.status;
    }
  }
  return item.status;
}

// The round avatar: the profile photo when there is one, otherwise the first letter of the name.
function showAvatar(element) {
  var photo = AUREL.profile().photo;
  if (photo) {
    element.innerHTML = '<img class="avatar-img" src="' + photo + '" alt="">';
  } else {
    element.textContent = profileUser.name.charAt(0).toUpperCase();
  }
}

// ---------- My Details: photo and personal details ----------

var PHOTO_SIZE = 240; // the photo is cut to a square of this size so LocalStorage does not get full

// Save the extra details (phone, city, bio, photo) of this user.
function saveProfile(details) {
  AUREL.write("aurel_profile_" + profileUser.email, details);
}

// Fill the form with the saved details.
function fillDetailsForm() {
  var form = document.getElementById("detailsForm");
  var details = AUREL.profile();
  form.fullname.value = profileUser.name;
  form.email.value = profileUser.email;
  form.phone.value = details.phone || "";
  form.city.value = details.city || "";
  form.bio.value = details.bio || "";
  showAvatar(document.getElementById("photoAvatar"));
  var meta = [details.city, details.phone].filter(Boolean).join(" - ");
  document.getElementById("umeta").textContent = meta;
}

// Cut the chosen picture to a small square (from the middle) and save it as the profile photo.
function onPhotoChosen(event) {
  var file = event.target.files[0];
  if (!file) {
    return;
  }
  if (!/^image\//.test(file.type)) {
    showMsg("detailsMsg", "bad", "Please choose an image file.");
    return;
  }

  var reader = new FileReader();
  reader.onload = function () {
    var picture = new Image();
    picture.onload = function () {
      var side = Math.min(picture.width, picture.height);
      var canvas = document.createElement("canvas");
      canvas.width = PHOTO_SIZE;
      canvas.height = PHOTO_SIZE;
      canvas.getContext("2d").drawImage(
        picture,
        (picture.width - side) / 2, (picture.height - side) / 2, side, side,
        0, 0, PHOTO_SIZE, PHOTO_SIZE
      );

      var details = AUREL.profile();
      details.photo = canvas.toDataURL("image/jpeg", 0.85);
      saveProfile(details);
      showMsg("detailsMsg", "ok", "Profile photo updated.");
      fillDetailsForm();
      showAvatar(document.getElementById("uav"));
      AUREL.renderNav();
    };
    picture.src = reader.result;
  };
  reader.readAsDataURL(file);
  event.target.value = "";
}

// Remove the profile photo and go back to the default picture.
function removePhoto() {
  var details = AUREL.profile();
  delete details.photo;
  saveProfile(details);
  showMsg("detailsMsg", "ok", "Profile photo removed.");
  fillDetailsForm();
  showAvatar(document.getElementById("uav"));
  AUREL.renderNav();
}

// Move everything saved under the old email to the new email (favorites, orders, listings, photo ...).
function moveAccountData(oldEmail, newEmail) {
  var keys = ["aurel_data_", "aurel_profile_"];
  for (var i = 0; i < keys.length; i++) {
    var saved = localStorage.getItem(keys[i] + oldEmail);
    if (saved !== null) {
      localStorage.setItem(keys[i] + newEmail, saved);
      localStorage.removeItem(keys[i] + oldEmail);
    }
  }
  var listings = Store.getListings();
  for (var j = 0; j < listings.length; j++) {
    if (listings[j].owner === oldEmail) {
      listings[j].owner = newEmail;
    }
  }
  Store.saveListings(listings);

  var requests = Store.getRequests();
  for (var k = 0; k < requests.length; k++) {
    if (requests[k].ownerEmail === oldEmail) {
      requests[k].ownerEmail = newEmail;
    }
    if (requests[k].fromEmail === oldEmail) {
      requests[k].fromEmail = newEmail;
    }
  }
  Store.saveRequests(requests);
}

// Save the name and email in the account list and in the current login.
function updateAccount(name, email) {
  var users = AUREL.read("aurel_users", []);
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === profileUser.email) {
      users[i].name = name;
      users[i].email = email;
    }
  }
  AUREL.write("aurel_users", users);

  var session = JSON.stringify({ name: name, email: email });
  if (localStorage.getItem("aurel_session")) {
    localStorage.setItem("aurel_session", session);
  } else {
    sessionStorage.setItem("aurel_session", session);
  }
}

// Runs when the profile details form is sent: check and save the name, email and phone.
function onDetailsSubmit(event) {
  event.preventDefault();
  var form = event.target;
  var name = form.fullname.value.trim();
  var email = form.email.value.trim().toLowerCase();
  var allGood = true;

  if (!fieldErr(form.fullname, name.length >= 3 ? "" : "Enter your full name.")) {
    allGood = false;
  }
  if (!fieldErr(form.email, EMAIL_PATTERN.test(email) ? "" : "Enter a valid email.")) {
    allGood = false;
  }
  var phone = form.phone.value.trim();
  if (!fieldErr(form.phone, phone === "" || PHONE_PATTERN.test(phone) ? "" : "Enter a valid phone number.")) {
    allGood = false;
  }
  // The new email must not belong to another account
  var users = AUREL.read("aurel_users", []);
  var taken = users.some(function (user) {
    return user.email === email && email !== profileUser.email;
  });
  if (allGood && !fieldErr(form.email, taken ? "This email is used by another account." : "")) {
    allGood = false;
  }
  if (!allGood) {
    showMsg("detailsMsg", "bad", "Please fix the errors above.");
    return;
  }

  var details = AUREL.profile();
  details.phone = phone;
  details.city = form.city.value.trim();
  details.bio = form.bio.value.trim();

  var oldEmail = profileUser.email;
  if (email !== oldEmail) {
    moveAccountData(oldEmail, email);
  }
  updateAccount(name, email);
  profileUser = AUREL.user();
  saveProfile(details);

  showMsg("detailsMsg", "ok", "Your details were saved.");
  fillDetailsForm();
  showDashboard();
  AUREL.renderNav();
}

// ---------- The tabs ----------

// Draw the Overview tab (numbers about favorites, rentals and listings).
function showOverview(data, listings) {
  document.getElementById("uname").textContent = profileUser.name;
  document.getElementById("uemail").textContent = profileUser.email;
  showAvatar(document.getElementById("uav"));

  document.getElementById("cFav").textContent = data.favorites.length;
  document.getElementById("cRent").textContent = data.rentals.length;
  document.getElementById("cList").textContent = listings.length;
  document.getElementById("cCmp").textContent = data.comparisons.length;

  // Recent activity
  var html = "";
  for (var i = 0; i < data.activity.length; i++) {
    var item = data.activity[i];
    html += "<li><span>" + AUREL.esc(item.text) + "</span><small>" + new Date(item.at).toLocaleString() + "</small></li>";
  }
  if (html === "") {
    html = "<li>No activity yet.</li>";
  }
  document.getElementById("activity").innerHTML = html;
}

// Draw the Favorites tab.
function showFavorites(data) {
  var cars = data.favorites.map(Cars.find).filter(Boolean);
  var box = document.getElementById("pFav");

  if (cars.length === 0) {
    box.innerHTML = emptyMessage("No favorites yet. Tap the heart on any car in Explore.");
    return;
  }

  var html = '<div class="grid">';
  for (var i = 0; i < cars.length; i++) {
    var removeButton = '<button class="btn sm danger" data-unfav="' + cars[i].id + '">Remove</button>';
    html += addButtonsToCard(Cars.card(cars[i]), removeButton);
  }
  box.innerHTML = html + "</div>";
}

// Draw the Rentals tab.
function showRentals(data) {
  var box = document.getElementById("pRent");

  if (data.rentals.length === 0) {
    box.innerHTML = emptyMessage("No rentals yet.");
    return;
  }

  // Newest rental first
  var rentals = data.rentals.slice().reverse();
  var html = '<ul class="list">';
  for (var i = 0; i < rentals.length; i++) {
    var rental = rentals[i];
    var dayText = rental.days + " day";
    if (rental.days > 1) {
      dayText += "s";
    }
    html +=
      "<li>" +
      '<div><b class="activity-title">' + AUREL.esc(rental.car) + "</b><br>" +
      "<small>" + rental.pickup + " to " + rental.ret + " (" + dayText + ")</small></div>" +
      '<div class="price">' + AUREL.money(rental.total) + "</div>" +
      '<span class="tag tag-inline status-' + statusOf(rental).toLowerCase() + '">' + statusOf(rental) + "</span>" +
      "</li>";
  }
  box.innerHTML = html + "</ul>";
}

// "My Orders": the cars bought with the Buy Now button.
function showOrders(data) {
  var box = document.getElementById("pOrders");

  if (data.orders.length === 0) {
    box.innerHTML = emptyMessage("No orders yet. Press Buy Now on a car page.");
    return;
  }

  // Newest order first
  var orders = data.orders.slice().reverse();
  var html = '<ul class="list">';
  for (var i = 0; i < orders.length; i++) {
    var order = orders[i];
    html +=
      "<li>" +
      '<div><b class="activity-title">' + AUREL.esc(order.car) + "</b><br>" +
      "<small>Payment: " + AUREL.esc(order.payment) +
        (order.fee ? " - includes the 1% fee (" + AUREL.money(order.fee) + ")" : "") + "</small></div>" +
      '<div class="price">' + AUREL.money(order.total || order.price) + "</div>" +
      '<span class="tag tag-inline status-' + statusOf(order).toLowerCase() + '">' + statusOf(order) + "</span>" +
      "</li>";
  }
  box.innerHTML = html + "</ul>";
}

// Draw the My Listings tab.
function showListings(listings) {
  var box = document.getElementById("pList");

  if (listings.length === 0) {
    box.innerHTML = emptyMessage('You have not listed any cars. <a class="gold" href="sell.html">Sell your car</a>');
    return;
  }

  var html = '<div class="grid">';
  for (var i = 0; i < listings.length; i++) {
    var car = listings[i];
    var buttons =
      '<button class="btn sm outline" data-edit="' + car.id + '">Edit price</button>' +
      '<button class="btn sm danger" data-del="' + car.id + '">Delete</button>' +
      (car.mode !== "rent" && car.price > 0 ?
        '<small class="fee-hint">You receive ' + AUREL.money(AUREL.sellerNet(car.price)) + " after the 1% fee</small>" : "");
    html += addButtonsToCard(Cars.card(car), buttons);
  }
  box.innerHTML = html + "</div>";
}

// ---------- The Requests tab ----------

// One line of a request: who, what, how much.
function requestText(request, forOwner) {
  var verb = request.type === "buy" ? "buy" : "rent";
  var details = "";
  if (request.type === "rent") {
    details = request.pickup + " to " + request.ret + " (" + request.days + " day" + (request.days > 1 ? "s" : "") + ")";
  } else {
    details = "Payment: " + AUREL.esc(request.payment || "-");
  }
  var who = forOwner ?
    "<b>" + AUREL.esc(request.fromName) + "</b> wants to " + verb + " your <b>" + AUREL.esc(request.carName) + "</b>" :
    "You asked to " + verb + " the <b>" + AUREL.esc(request.carName) + "</b>";
  var contact = "";
  if (forOwner) {
    contact = "<br><small>Contact: " + AUREL.esc(request.phone) + " - " + AUREL.esc(request.fromEmail) + "</small>";
  }
  var feeNote = "";
  if (request.type === "buy" && request.price) {
    feeNote = forOwner ?
      "<br><small>You receive " + AUREL.money(AUREL.sellerNet(request.price)) + " after the 1% fee</small>" :
      "<br><small>Total with the 1% fee: " + AUREL.money(request.total) + "</small>";
  }
  return (
    "<div>" + who + "<br><small>" + details + " - " + AUREL.money(request.total) + " - " +
    new Date(request.at).toLocaleDateString() + "</small>" + contact + feeNote + "</div>"
  );
}

// Buttons (only for pending requests I received) or the status tag.
function requestEnd(request, forOwner) {
  var tag = '<span class="tag tag-inline status-' + request.status.toLowerCase() + '">' + request.status + "</span>";
  if (forOwner && request.status === "Pending") {
    return (
      '<div><button class="btn sm" data-accept="' + request.id + '">Accept</button> ' +
      '<button class="btn sm danger" data-reject="' + request.id + '">Reject</button></div>'
    );
  }
  return tag;
}

// Make a list of requests (for the Requests tab) with an empty message if there are none.
function requestList(requests, forOwner, emptyText) {
  if (requests.length === 0) {
    return emptyMessage(emptyText);
  }
  var html = '<ul class="list">';
  for (var i = 0; i < requests.length; i++) {
    html += "<li>" + requestText(requests[i], forOwner) + requestEnd(requests[i], forOwner) + "</li>";
  }
  return html + "</ul>";
}

// Draw the Requests tab (requests you sent and requests on your cars).
function showRequests() {
  var incoming = Store.requestsToMe(profileUser.email);
  var mine = Store.requestsFromMe(profileUser.email);

  document.getElementById("pRequests").innerHTML =
    '<h3 class="activity-heading">Requests on my cars</h3>' +
    requestList(incoming, true, "Nobody asked about your cars yet. Requests to buy or rent your listings appear here.") +
    '<h3 class="activity-heading">My requests</h3>' +
    requestList(mine, false, "You have not sent any request yet. Buy or rent a car that another user listed.");

  // The number on the tab: requests waiting for my answer
  var waiting = incoming.filter(function (request) {
    return request.status === "Pending";
  }).length;
  var badge = document.getElementById("reqBadge");
  badge.textContent = waiting;
  badge.style.display = waiting > 0 ? "" : "none";

  if (AUREL.refreshBell) {
    AUREL.refreshBell();
  }
}

// Draw the Comparisons tab (saved comparisons).
function showComparisons(data) {
  var box = document.getElementById("pCmp");

  if (data.comparisons.length === 0) {
    box.innerHTML = emptyMessage("No saved comparisons.");
    return;
  }

  var html = '<ul class="list">';
  for (var i = 0; i < data.comparisons.length; i++) {
    var saved = data.comparisons[i];
    html +=
      "<li>" +
      '<div><b class="activity-title">' + saved.names.map(AUREL.esc).join(" vs ") + "</b><br>" +
      "<small>" + new Date(saved.at).toLocaleDateString() + "</small></div>" +
      '<div><a class="btn sm" href="compare.html?ids=' + saved.ids.join(",") + '">Reopen</a> ' +
      '<button class="btn sm danger" data-delcmp="' + saved.id + '">Delete</button></div>' +
      "</li>";
  }
  box.innerHTML = html + "</ul>";
}

// Draw the whole dashboard.
function showDashboard() {
  var data = AUREL.data();
  var listings = myListings();

  showOverview(data, listings);
  showFavorites(data);
  showRentals(data);
  showOrders(data);
  showRequests();
  showListings(listings);
  showComparisons(data);
  fillDetailsForm();
}

// Show one tab and hide the others.
function showTab(name) {
  for (var i = 0; i < TAB_NAMES.length; i++) {
    var isThisTab = TAB_NAMES[i] === name;
    document.getElementById("t-" + TAB_NAMES[i]).classList.toggle("on", isThisTab);
    document.getElementById("p-" + TAB_NAMES[i]).classList.toggle("on", isThisTab);
  }
  history.replaceState(null, "", "#" + name);

  // Looking at the Requests tab marks the notifications as read
  if (name === "requests") {
    Store.markSeen(profileUser.email);
    if (AUREL.refreshBell) {
      AUREL.refreshBell();
    }
  }
}

// ---------- Buttons inside the tabs ----------

// "Remove" on a favorite car
function removeFavorite(carId) {
  var data = AUREL.data();
  data.favorites = data.favorites.filter(function (id) {
    return id !== carId;
  });
  AUREL.save(data);
}

// "Delete" on a saved comparison
function deleteComparison(comparisonId) {
  var data = AUREL.data();
  data.comparisons = data.comparisons.filter(function (saved) {
    return String(saved.id) !== comparisonId;
  });
  AUREL.save(data);
}

// "Delete" on one of my listings. Returns false if the user said no.
function deleteListing(carId) {
  if (!confirm("Delete this listing?")) {
    return false;
  }
  Store.removeListing(carId);
  AUREL.log("Deleted a listing");
  return true;
}

// "Edit price" on one of my listings. Returns false if nothing changed.
function editListingPrice(carId) {
  var listings = Store.getListings();
  var car = listings.filter(function (item) {
    return item.id === carId;
  })[0];

  // A car that is only for rent has a price per day, not a selling price
  var forRentOnly = car.mode === "rent";
  var answer = prompt(forRentOnly ? "New price per day (USD):" : "New selling price (USD):", forRentOnly ? car.rent : car.price);
  if (answer === null || !(+answer > 0)) {
    return false;
  }

  if (forRentOnly) {
    car.rent = +answer;
  } else {
    car.price = +answer;
  }
  Store.saveListings(listings);
  AUREL.log("Updated price of " + car.brand + " " + car.model);
  return true;
}

// One click listener for all the buttons inside the dashboard.
function onDashboardClick(event) {
  var button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.accept) {
    Store.answerRequest(button.dataset.accept, "Accepted");
    AUREL.toast("Request accepted. The buyer was notified.");
  } else if (button.dataset.reject) {
    Store.answerRequest(button.dataset.reject, "Rejected");
    AUREL.toast("Request rejected.");
  } else if (button.dataset.unfav) {
    removeFavorite(button.dataset.unfav);
  } else if (button.dataset.delcmp) {
    deleteComparison(button.dataset.delcmp);
  } else if (button.dataset.del) {
    if (!deleteListing(button.dataset.del)) {
      return;
    }
  } else if (button.dataset.edit) {
    if (!editListingPrice(button.dataset.edit)) {
      return;
    }
  } else {
    return;
  }

  showDashboard();
}

// When the page is ready: draw the dashboard and its tabs (only on the profile page).
document.addEventListener("DOMContentLoaded", function () {
  var dashboard = document.getElementById("dash");
  if (!dashboard) {
    return;
  }

  // Not logged in: ask the user to log in
  profileUser = AUREL.user();
  if (!profileUser) {
    dashboard.innerHTML =
      '<div class="empty"><h3>Please log in</h3>' +
      '<p class="empty-text">Your profile is available after you sign in.</p>' +
      '<a class="btn" href="login.html">Login</a></div>';
    return;
  }

  // Tab buttons
  var tabButtons = document.querySelectorAll(".tab");
  for (var i = 0; i < tabButtons.length; i++) {
    tabButtons[i].onclick = function () {
      showTab(this.dataset.tab);
    };
  }
  document.getElementById("logout").onclick = Auth.logout;
  dashboard.addEventListener("click", onDashboardClick);
  document.getElementById("detailsForm").addEventListener("submit", onDetailsSubmit);
  document.getElementById("photoInput").addEventListener("change", onPhotoChosen);
  document.getElementById("photoRemove").addEventListener("click", removePhoto);

  showDashboard();
  if (AUREL.refreshBell) {
    AUREL.refreshBell();
  }

  // Open the tab from the address (profile.html#favorites), or "overview"
  var tabFromAddress = location.hash.slice(1);
  if (TAB_NAMES.indexOf(tabFromAddress) > -1) {
    showTab(tabFromAddress);
  } else {
    showTab("overview");
  }
});
