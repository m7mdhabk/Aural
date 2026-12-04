// auth.js
// Login and sign up. Users are saved in LocalStorage (no real server).

var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PHONE_PATTERN = /^[+\d][\d\s-]{6,}$/;

var Auth = {};

// Create a new account. Returns an error text, or null if everything is fine.
Auth.signup = function (name, email, password) {
  var users = AUREL.read("aurel_users", []);
  var cleanEmail = email.toLowerCase();

  for (var i = 0; i < users.length; i++) {
    if (users[i].email === cleanEmail) {
      return "An account with this email already exists.";
    }
  }

  users.push({ name: name, email: cleanEmail, password: password });
  AUREL.write("aurel_users", users);
  return null;
};

// Find a saved user with this email and password (or undefined).
Auth.findUser = function (email, password) {
  var users = AUREL.read("aurel_users", []);
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === email.toLowerCase() && users[i].password === password) {
      return users[i];
    }
  }
  return undefined;
};

// Log in. Returns an error text, or null if it worked.
// "remember" = true keeps the login after the browser is closed.
Auth.login = function (email, password, remember) {
  var user = Auth.findUser(email, password);
  if (!user) {
    return "Wrong email or password.";
  }

  var session = JSON.stringify({ name: user.name, email: user.email });
  localStorage.removeItem("aurel_session");
  sessionStorage.removeItem("aurel_session");

  if (remember) {
    localStorage.setItem("aurel_session", session);
  } else {
    sessionStorage.setItem("aurel_session", session);
  }
  return null;
};

// Log the user out: forget the saved login and go back to the login page.
Auth.logout = function () {
  localStorage.removeItem("aurel_session");
  sessionStorage.removeItem("aurel_session");
  location.href = "login.html";
};

// ---------- Form helpers (also used by the rent and sell pages) ----------

// Show a green or red message under a form. type is "ok" or "bad".
function showMsg(messageId, type, text) {
  var box = document.getElementById(messageId);
  box.className = "msg " + type;
  box.textContent = text;
}

// Show (or clear) the error text under one input.
// Returns true when the input is fine (no error text).
function fieldErr(input, errorText) {
  input.classList.toggle("invalid", !!errorText);

  var errorBox = input.parentNode.querySelector(".err");
  if (!errorBox) {
    errorBox = document.createElement("div");
    errorBox.className = "err";
    input.parentNode.appendChild(errorBox);
  }
  errorBox.textContent = errorText || "";
  return !errorText;
}

// ---------- Login form ----------

// Make the Login form work: check the fields, then log the user in.
function setupLoginForm(form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var email = form.email;
    var password = form.password;

    // Check every field (we check all of them so all errors show together)
    var allGood = true;
    if (!fieldErr(email, EMAIL_PATTERN.test(email.value) ? "" : "Enter a valid email.")) {
      allGood = false;
    }
    if (!fieldErr(password, password.value ? "" : "Password is required.")) {
      allGood = false;
    }
    if (!allGood) {
      showMsg("loginMsg", "bad", "Please fix the errors above.");
      return;
    }

    var error = Auth.login(email.value.trim(), password.value, form.remember.checked);
    if (error) {
      showMsg("loginMsg", "bad", error);
      return;
    }

    showMsg("loginMsg", "ok", "Welcome back! Redirecting...");
    setTimeout(function () {
      location.href = "home.html";
    }, 900);
  });
}

// ---------- Sign up form ----------

// Make the Sign Up form work: check the fields, create the account and log in.
function setupSignupForm(form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var name = form.fullname;
    var email = form.email;
    var password = form.password;
    var confirmPassword = form.confirm;

    var allGood = true;
    if (!fieldErr(name, name.value.trim().length >= 3 ? "" : "Name must be at least 3 characters.")) {
      allGood = false;
    }
    if (!fieldErr(email, EMAIL_PATTERN.test(email.value) ? "" : "Enter a valid email.")) {
      allGood = false;
    }
    if (!fieldErr(password, password.value.length >= 6 ? "" : "Password must be at least 6 characters.")) {
      allGood = false;
    }
    var passwordsMatch = confirmPassword.value === password.value && confirmPassword.value;
    if (!fieldErr(confirmPassword, passwordsMatch ? "" : "Passwords do not match.")) {
      allGood = false;
    }
    if (!allGood) {
      showMsg("signupMsg", "bad", "Please fix the errors above.");
      return;
    }

    var error = Auth.signup(name.value.trim(), email.value.trim(), password.value);
    if (error) {
      showMsg("signupMsg", "bad", error);
      return;
    }

    // Log the new user in straight away
    Auth.login(email.value.trim(), password.value, true);
    showMsg("signupMsg", "ok", "Account created. Redirecting...");
    setTimeout(function () {
      location.href = "home.html";
    }, 900);
  });
}

// ---------- Start (only on the login page) ----------

// When the page is ready: set up the login and sign-up forms (only on the login page).
document.addEventListener("DOMContentLoaded", function () {
  var loginForm = document.getElementById("loginForm");
  var signupForm = document.getElementById("signupForm");
  if (!loginForm) {
    return;
  }

  // If someone is already logged in, show the "you are already signed in" note
  if (AUREL.user()) {
    document.getElementById("already").style.display = "block";
  }

  setupLoginForm(loginForm);
  setupSignupForm(signupForm);
});
