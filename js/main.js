// main.js
// Shared helpers used on every page: saved data, login session,
// pop-up messages (toast), the navbar and the footer.

var AUREL = {};

// ---------- Saved data (LocalStorage) ----------

// Read a value from LocalStorage. If nothing is saved (or it is broken) return the fallback.
AUREL.read = function (key, fallback) {
  try {
    var saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved);
    }
    return fallback;
  } catch (error) {
    return fallback;
  }
};

// Save a value to LocalStorage as text.
AUREL.write = function (key, value) {
  localStorage.setItem(key, JSON.stringify(value));
};

// ---------- Logged in user ----------

// Returns the logged in user ({ name, email }) or null if nobody is logged in.
AUREL.user = function () {
  try {
    var saved =
      sessionStorage.getItem("aurel_session") ||
      localStorage.getItem("aurel_session") ||
      "null";
    return JSON.parse(saved);
  } catch (error) {
    return null;
  }
};

// The extra profile details of the logged in user: { phone, city, bio, photo }.
// They are saved in LocalStorage under the user's email.
AUREL.profile = function () {
  var user = AUREL.user();
  if (!user) {
    return {};
  }
  return AUREL.read("aurel_profile_" + user.email, {});
};

// Each user has their own saved data. Guests share one "guest" box.
AUREL.dataKey = function () {
  var user = AUREL.user();
  if (user) {
    return "aurel_data_" + user.email;
  }
  return "aurel_data_guest";
};

// Returns the user's favorites, rentals, orders, comparisons and activity lists.
AUREL.data = function () {
  var data = AUREL.read(AUREL.dataKey(), null) || {};
  var lists = ["favorites", "rentals", "orders", "comparisons", "activity"];
  for (var i = 0; i < lists.length; i++) {
    data[lists[i]] = data[lists[i]] || [];
  }
  return data;
};

// Save the user's data back to LocalStorage.
AUREL.save = function (data) {
  AUREL.write(AUREL.dataKey(), data);
};

// Add a line to the "Recent Activity" list (only the last 15 are kept).
AUREL.log = function (text) {
  var data = AUREL.data();
  data.activity.unshift({ text: text, at: new Date().toISOString() });
  data.activity = data.activity.slice(0, 15);
  AUREL.save(data);
};

// ---------- Small helpers ----------

// 85000 -> "$85,000"
AUREL.money = function (number) {
  return "$" + Number(number).toLocaleString("en-US");
};

// ---------- The AUREL service fee ----------

// Selling through AUREL costs 1% from the buyer and 1% from the seller:
// the buyer pays the price plus 1%, the seller receives the price minus 1%.
AUREL.FEE_RATE = 0.01;

// The 1% fee on one price (the same number for both sides).
AUREL.feeOn = function (price) {
  return Math.round(Number(price) * AUREL.FEE_RATE);
};

// What the buyer pays in total: the car price plus the 1% fee.
AUREL.buyerTotal = function (price) {
  return Math.round(Number(price)) + AUREL.feeOn(price);
};

// What the seller receives: the car price minus the 1% fee.
AUREL.sellerNet = function (price) {
  return Math.round(Number(price)) - AUREL.feeOn(price);
};

// Read a value from the page address, e.g. explore.html?type=SUV -> param("type") is "SUV"
AUREL.param = function (name) {
  return new URLSearchParams(location.search).get(name);
};

// Make text safe before putting it inside HTML (so "<" cannot break the page).
AUREL.esc = function (text) {
  var replacements = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  if (text === null || text === undefined) {
    text = "";
  }
  return String(text).replace(/[&<>"']/g, function (character) {
    return replacements[character];
  });
};

// Show a small message at the bottom of the screen for about 3 seconds.
AUREL.toast = function (message) {
  var box = document.createElement("div");
  box.className = "toast";
  box.innerHTML = message;
  document.body.appendChild(box);
  setTimeout(function () {
    box.remove();
  }, 3200);
};

// Returns true if a user is logged in. If not, shows a "please log in" message.
AUREL.requireLogin = function (action) {
  if (AUREL.user()) {
    return true;
  }
  AUREL.toast('Please <a class="gold" href="login.html">log in</a> to ' + action + ".");
  return false;
};

// ---------- Navbar ----------

// Builds one link of the navbar. The active page gets the "active" class.
function navLink(file, label, currentPage, extraHtml) {
  var activeClass = "";
  if (currentPage === file) {
    activeClass = "active";
  }
  return '<li><a href="' + file + '" class="' + activeClass + '">' + label + (extraHtml || "") + "</a></li>";
}

// The small number next to "Compare" (how many cars are in the compare list).
function compareBadge() {
  var count = AUREL.read("aurel_compare", []).length;
  if (count > 0) {
    return ' <span class="badge" data-cmp-count>' + count + "</span>";
  }
  return ' <span class="badge" data-cmp-count style="display:none">0</span>';
}

// The last navbar item: profile (when logged in) or login (when not).
function accountLink(currentPage) {
  var user = AUREL.user();
  if (!user) {
    return navLink("login.html", '<i class="fa-regular fa-user"></i> Login', currentPage);
  }
  var firstLetter = AUREL.esc(user.name.charAt(0).toUpperCase());
  var firstName = AUREL.esc(user.name.split(" ")[0]);
  var photo = AUREL.profile().photo;
  var avatar = '<span class="avatar">' + firstLetter + "</span>";
  if (photo) {
    avatar = '<span class="avatar"><img class="avatar-img" src="' + photo + '" alt=""></span>';
  }
  return navLink("profile.html", avatar + firstName, currentPage);
}

// Draw the navbar (logo, links, login or profile button) in the header.
AUREL.renderNav = function () {
  var nav = document.getElementById("nav");
  if (!nav) {
    return;
  }
  var currentPage = location.pathname.split("/").pop() || "index.html";

  var links = "";
  links += navLink("home.html", "Home", currentPage);
  links += navLink("explore.html", "Explore", currentPage);
  links += navLink("compare.html", "Compare", currentPage, compareBadge());
  links += navLink("rent.html", "Rent", currentPage);
  links += navLink("sell.html", "Sell", currentPage);
  links += accountLink(currentPage);

  nav.className = "nav";
  nav.innerHTML =
    '<div class="container">' +
    '<a class="logo" href="home.html">AUR<span>E</span>L</a>' +
    '<button class="burger" aria-label="Menu"><i class="fa-solid fa-bars"></i></button>' +
    '<ul class="nav-links">' + links + "</ul>" +
    "</div>";

  // notifications.js adds the bell here (it needs the navbar to exist first)
  if (AUREL.afterNav) {
    AUREL.afterNav();
  }

  // The burger button opens and closes the menu on small screens.
  nav.querySelector(".burger").onclick = function () {
    nav.querySelector(".nav-links").classList.toggle("open");
  };
};

// ---------- Footer ----------

// Draw the footer at the bottom of the page.
AUREL.renderFooter = function () {
  var footer = document.getElementById("foot");
  if (!footer) {
    return;
  }
  footer.innerHTML =
    '<div class="container">' +
    '<span class="logo">AUR<span>E</span>L</span>' +
    "Driven by Passion. Defined by Luxury.<br>" +
    "<small>&copy; 2026 AUREL. All rights reserved.</small>" +
    "</div>";
};

// Build the navbar and footer when the page is ready.
document.addEventListener("DOMContentLoaded", function () {
  AUREL.renderNav();
  AUREL.renderFooter();
});
