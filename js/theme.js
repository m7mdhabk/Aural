// theme.js
// Dark / light mode. This file is loaded in the <head>, so the saved choice
// is applied before the page is drawn (no flash of the wrong colors).
// The choice is saved in LocalStorage under "aurel_theme".

var THEME_KEY = "aurel_theme";

var Theme = {};

// Returns "light" or "dark" (dark is the default).
Theme.get = function () {
  try {
    if (localStorage.getItem(THEME_KEY) === "light") {
      return "light";
    }
    return "dark";
  } catch (error) {
    return "dark";
  }
};

// Save the choice and show it on the page.
Theme.set = function (theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    // LocalStorage is blocked, we just skip saving
  }
  showTheme(theme);
};

// Switch from dark to light or from light to dark.
Theme.toggle = function () {
  if (Theme.get() === "light") {
    Theme.set("dark");
  } else {
    Theme.set("light");
  }
};

// Put the theme on the <html> tag (the CSS reads it) and update the button.
function showTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  var button = document.getElementById("themeBtn");
  if (button) {
    paintThemeButton(button, theme);
  }
}

// The button shows a moon in light mode and a sun in dark mode.
function paintThemeButton(button, theme) {
  if (theme === "light") {
    button.innerHTML = '<i class="fa-solid fa-moon"></i>';
    button.title = "Switch to dark mode";
  } else {
    button.innerHTML = '<i class="fa-solid fa-sun"></i>';
    button.title = "Switch to light mode";
  }
  button.setAttribute("aria-label", button.title);
}

// Create the toggle button. It goes in the navbar, or top-right on the landing page.
// Returns false if there is nowhere to put it yet.
function addThemeButton() {
  if (document.getElementById("themeBtn")) {
    return true;
  }

  var navList = document.querySelector(".nav-links");
  var button = document.createElement("button");
  button.type = "button";
  button.id = "themeBtn";
  button.className = "music-btn theme-btn";
  button.onclick = Theme.toggle;

  if (navList) {
    var item = document.createElement("li");
    item.appendChild(button);
    navList.appendChild(item);
  } else if (document.getElementById("landing")) {
    button.className += " theme-fixed";
    document.body.appendChild(button);
  } else {
    return false;
  }

  paintThemeButton(button, Theme.get());
  return true;
}

// Apply the saved theme right away
showTheme(Theme.get());

// The navbar is built by main.js a moment after the page loads,
// so we try again every 60 ms (at most 20 times) until the navbar exists.
document.addEventListener("DOMContentLoaded", function () {
  var tries = 0;

  function tryToAddButton() {
    var added = addThemeButton();
    if (!added && tries < 20) {
      tries++;
      setTimeout(tryToAddButton, 60);
    }
  }

  tryToAddButton();
});

// If the theme is changed in another tab, follow it.
window.addEventListener("storage", function (event) {
  if (event.key === THEME_KEY) {
    showTheme(Theme.get());
  }
});
