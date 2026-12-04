// notifications.js
// The bell in the navbar (only for logged in users).
// It shows how many notifications are new and opens a small list:
//   - someone wants to buy or rent one of my cars
//   - the owner accepted or rejected one of my requests
// The data comes from store.js (Store.notificationsFor).

var bellItem = null;   // the <li> of the bell

// The list inside the small panel.
function bellListHtml(notifications) {
  if (notifications.length === 0) {
    return '<p class="bell-empty">No notifications yet.</p>';
  }
  var html = "<ul>";
  var shown = notifications.slice(0, 6);
  for (var i = 0; i < shown.length; i++) {
    var item = shown[i];
    var unreadClass = item.unread ? ' class="unread"' : "";
    html +=
      "<li" + unreadClass + ">" + AUREL.esc(item.text) +
      "<small>" + new Date(item.at).toLocaleString() + "</small></li>";
  }
  return html + "</ul>";
}

// Draw the bell again (new count and new list).
AUREL.refreshBell = function () {
  var user = AUREL.user();
  if (!bellItem || !user) {
    return;
  }
  var notifications = Store.notificationsFor(user.email);
  var unread = notifications.filter(function (item) {
    return item.unread;
  }).length;

  var count = bellItem.querySelector(".bell-count");
  count.textContent = unread;
  count.style.display = unread > 0 ? "" : "none";
  bellItem.querySelector(".bell-list").innerHTML = bellListHtml(notifications);
};

// Put the bell in the navbar (main.js calls this after it built the navbar).
AUREL.afterNav = function () {
  var user = AUREL.user();
  var links = document.querySelector("#nav .nav-links");
  if (!user || !links) {
    bellItem = null;
    return;
  }

  bellItem = document.createElement("li");
  bellItem.className = "bell-item";
  bellItem.innerHTML =
    '<button class="bell" type="button" aria-label="Notifications"><i class="fa-regular fa-bell"></i>' +
    '<span class="bell-count" style="display: none">0</span></button>' +
    '<div class="bell-panel"><h4>Notifications</h4><div class="bell-list"></div>' +
    '<a class="bell-link" href="profile.html#requests">Open my requests</a></div>';

  // The bell goes before the last item (the profile link)
  links.insertBefore(bellItem, links.lastElementChild);

  bellItem.querySelector(".bell").onclick = function (event) {
    event.stopPropagation();
    bellItem.classList.toggle("open");
  };
  AUREL.refreshBell();
};

// Click anywhere else: close the panel.
document.addEventListener("click", function (event) {
  if (bellItem && !bellItem.contains(event.target)) {
    bellItem.classList.remove("open");
  }
});

// Another tab changed the data (a request came in): update the bell.
window.addEventListener("storage", function () {
  AUREL.refreshBell();
});
