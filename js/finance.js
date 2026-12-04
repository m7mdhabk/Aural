// finance.js
// The finance calculator on car-details.html: down payment and months -> monthly payment.
// Fixed 5% yearly interest, nothing is sent anywhere.

var YEARLY_INTEREST = 5; // percent

// Monthly payment of a loan (standard loan formula).
function monthlyPayment(loan, months) {
  var monthlyRate = YEARLY_INTEREST / 100 / 12;
  return loan * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
}

// Calculate and show the monthly payment for a car price.
function updateFinance(price) {
  var down = Number(document.getElementById("downPercent").value);
  var months = Number(document.getElementById("months").value);
  var downAmount = price * down / 100;
  var payment = monthlyPayment(price - downAmount, months);

  document.getElementById("downAmount").textContent = AUREL.money(Math.round(downAmount));
  document.getElementById("monthlyResult").textContent = AUREL.money(Math.round(payment));
}

// Connect the finance calculator inputs so the payment updates when they change.
function setupFinance() {
  var box = document.getElementById("finance");
  var car = Cars.find(AUREL.param("id"));
  if (!box || !car) {
    return;
  }

  box.innerHTML =
    '<div class="form-grid">' +
    '<div class="field"><label>Down payment</label><select id="downPercent">' +
    '<option value="10">10%</option><option value="20" selected>20%</option>' +
    '<option value="30">30%</option><option value="40">40%</option></select></div>' +
    '<div class="field"><label>Months</label><select id="months">' +
    '<option value="12">12</option><option value="24">24</option>' +
    '<option value="36" selected>36</option><option value="48">48</option>' +
    '<option value="60">60</option></select></div>' +
    '<div class="field"><label>Down payment amount</label><div class="total" id="downAmount"></div></div>' +
    '<div class="field"><label>Monthly payment</label><div class="total gold" id="monthlyResult"></div></div>' +
    "</div>";

  document.getElementById("downPercent").onchange = function () { updateFinance(car.price); };
  document.getElementById("months").onchange = function () { updateFinance(car.price); };
  updateFinance(car.price);
}

// When the page is ready: set up the finance calculator.
document.addEventListener("DOMContentLoaded", setupFinance);
