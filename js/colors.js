// colors.js
// The color choice for buying and renting a car.
// Each form has an empty box (class "color-picker"). renderColorPicker() fills it with round color buttons.
// The first one is always the car's own color, the others are extra choices.

var COLOR_CHOICES = [
  { name: "Obsidian Black", hex: "#0d0d0f" },
  { name: "Pearl White", hex: "#eceeef" },
  { name: "Silver", hex: "#b9bdc3" },
  { name: "Graphite Grey", hex: "#4c4e52" },
  { name: "Midnight Blue", hex: "#1d2a4a" },
  { name: "Racing Red", hex: "#a31621" },
  { name: "British Green", hex: "#1f4a37" },
  { name: "Champagne Gold", hex: "#c7a25c" }
];

// The color list for one car: its own color first, then the choices (without a repeat of the same name).
function colorsForCar(car) {
  var list = [{ name: car.colorName, hex: car.color || "#888888" }];
  for (var i = 0; i < COLOR_CHOICES.length; i++) {
    if (COLOR_CHOICES[i].name.toLowerCase() !== String(car.colorName).toLowerCase()) {
      list.push(COLOR_CHOICES[i]);
    }
  }
  return list;
}

// Draw the color buttons inside the box with this id. The first color is selected.
function renderColorPicker(boxId, car) {
  var box = document.getElementById(boxId);
  if (!box) {
    return;
  }
  var colors = colorsForCar(car);
  var html = "";
  for (var i = 0; i < colors.length; i++) {
    var checked = i === 0 ? " checked" : "";
    html +=
      '<label class="swatch" title="' + AUREL.esc(colors[i].name) + '">' +
      '<input type="radio" name="color" value="' + AUREL.esc(colors[i].name) + '"' + checked + ">" +
      '<span style="background:' + colors[i].hex + '"></span>' +
      "</label>";
  }
  html += '<div class="color-name">Selected: <b class="gold">' + AUREL.esc(colors[0].name) + "</b></div>";
  box.innerHTML = html;

  box.onchange = function (event) {
    box.querySelector(".color-name b").textContent = event.target.value;
  };
}

// The color the user picked in this form ("" when no car is chosen yet).
function chosenColor(form) {
  var picked = form.querySelector('input[name="color"]:checked');
  if (picked) {
    return picked.value;
  }
  return "";
}
