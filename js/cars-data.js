// cars-data.js
// The cars of the site. To add a car, copy one block of CAR_LIST and change the values.
//
// Pictures: AI-generated studio images in assets/cars/ named  brand-model-1.jpg ... -4.jpg
// (1 front 3/4 = the card picture, 2 side, 3 rear 3/4, 4 interior). PHOTO_COUNT below says how many each car has.
// The pictures are AI-generated, see assets/cars/CREDITS.txt

// Interior and exterior features, by car type
var INTERIOR_FEATURES = {
  sports: ['Carbon-fibre trim', 'Bucket sport seats', 'Alcantara headliner', 'Digital driver display'],
  suv: ['7-seat leather cabin', 'Panoramic roof', 'Rear entertainment', 'Four-zone climate'],
  coupe: ['Hand-stitched leather', 'Ambient lighting', 'Premium audio', 'Heated and ventilated seats'],
  sedan: ['Executive rear seats', 'Massage seats', 'Ambient lighting', 'Premium audio']
};

var EXTERIOR_FEATURES = {
  sports: ['Active rear wing', 'Carbon splitter', 'LED matrix headlights', 'Forged 20" wheels'],
  suv: ['Air suspension', 'LED matrix headlights', 'Roof rails', 'Forged 22" wheels'],
  coupe: ['Frameless doors', 'LED matrix headlights', 'Sport exhaust', 'Forged 20" wheels'],
  sedan: ['Chrome detailing', 'LED matrix headlights', 'Soft-close doors', 'Forged 20" wheels']
};

// ratings go from 1 (low) to 5 (high)
var CAR_LIST = [
  {
    id: 1,
    brand: 'Porsche',
    model: '911 Carrera S',
    year: 2024,
    type: 'Sports',
    price: 135000,
    rentPerDay: 450, // 0 = not for rent
    color: '#eceeef',
    colorName: 'White',
    engine: '3.0L Twin-Turbo Flat-6',
    horsepower: 443,
    transmission: '8-speed PDK',
    fuel: 'Petrol',
    topSpeed: 308, // km/h
    acceleration: 3.5, // seconds, 0-100 km/h
    consumption: 10.4, // L/100km
    ratings: { performance: 5, luxury: 4, comfort: 3, economy: 2 },
    usage: ['track', 'daily']
  },
  {
    id: 2,
    brand: 'Ferrari',
    model: 'Roma',
    year: 2023,
    type: 'Coupe',
    price: 245000,
    rentPerDay: 1100, // 0 = not for rent
    color: '#1d2330',
    colorName: 'Dark Blue',
    engine: '3.9L Twin-Turbo V8',
    horsepower: 612,
    transmission: '8-speed DCT',
    fuel: 'Petrol',
    topSpeed: 320, // km/h
    acceleration: 3.4, // seconds, 0-100 km/h
    consumption: 11.2, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 3, economy: 1 },
    usage: ['track', 'weekend']
  },
  {
    id: 3,
    brand: 'Lamborghini',
    model: 'Huracan EVO',
    year: 2023,
    type: 'Sports',
    price: 270000,
    rentPerDay: 1400, // 0 = not for rent
    color: '#e6c300',
    colorName: 'Yellow',
    engine: '5.2L V10',
    horsepower: 631,
    transmission: '7-speed DCT',
    fuel: 'Petrol',
    topSpeed: 325, // km/h
    acceleration: 2.9, // seconds, 0-100 km/h
    consumption: 14, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 2, economy: 1 },
    usage: ['track', 'weekend']
  },
  {
    id: 4,
    brand: 'Mercedes-Benz',
    model: 'S 580',
    year: 2024,
    type: 'Sedan',
    price: 126000,
    rentPerDay: 520, // 0 = not for rent
    color: '#4c4e52',
    colorName: 'Matte Grey',
    engine: '4.0L Twin-Turbo V8',
    horsepower: 496,
    transmission: '9-speed Automatic',
    fuel: 'Petrol',
    topSpeed: 250, // km/h
    acceleration: 4.4, // seconds, 0-100 km/h
    consumption: 10.9, // L/100km
    ratings: { performance: 3, luxury: 5, comfort: 5, economy: 2 },
    usage: ['business', 'family', 'daily']
  },
  {
    id: 5,
    brand: 'BMW',
    model: 'M5 Competition',
    year: 2024,
    type: 'Sedan',
    price: 112000,
    rentPerDay: 400, // 0 = not for rent
    color: '#17181a',
    colorName: 'Black',
    engine: '4.4L Twin-Turbo V8',
    horsepower: 617,
    transmission: '8-speed Automatic',
    fuel: 'Petrol',
    topSpeed: 305, // km/h
    acceleration: 3.3, // seconds, 0-100 km/h
    consumption: 12, // L/100km
    ratings: { performance: 5, luxury: 4, comfort: 4, economy: 2 },
    usage: ['daily', 'business']
  },
  {
    id: 6,
    brand: 'Audi',
    model: 'RS Q8',
    year: 2023,
    type: 'SUV',
    price: 118000,
    rentPerDay: 380, // 0 = not for rent
    color: '#15161a',
    colorName: 'Black',
    engine: '4.0L Twin-Turbo V8',
    horsepower: 631,
    transmission: '8-speed Tiptronic',
    fuel: 'Petrol',
    topSpeed: 305, // km/h
    acceleration: 3.8, // seconds, 0-100 km/h
    consumption: 13, // L/100km
    ratings: { performance: 4, luxury: 4, comfort: 5, economy: 2 },
    usage: ['family', 'daily']
  },
  {
    id: 7,
    brand: 'Bentley',
    model: 'Bentayga',
    year: 2024,
    type: 'SUV',
    price: 215000,
    rentPerDay: 950, // 0 = not for rent
    color: '#8f98a3',
    colorName: 'Silver Blue',
    engine: '4.0L Twin-Turbo V8',
    horsepower: 542,
    transmission: '8-speed Automatic',
    fuel: 'Petrol',
    topSpeed: 290, // km/h
    acceleration: 4.4, // seconds, 0-100 km/h
    consumption: 13.1, // L/100km
    ratings: { performance: 3, luxury: 5, comfort: 5, economy: 1 },
    usage: ['family', 'business']
  },
  {
    id: 8,
    brand: 'Rolls-Royce',
    model: 'Ghost',
    year: 2022,
    type: 'Sedan',
    price: 345000,
    rentPerDay: 1800, // 0 = not for rent
    color: '#6a2f78',
    colorName: 'Purple',
    engine: '6.75L Twin-Turbo V12',
    horsepower: 563,
    transmission: '8-speed Automatic',
    fuel: 'Petrol',
    topSpeed: 250, // km/h
    acceleration: 4.8, // seconds, 0-100 km/h
    consumption: 15, // L/100km
    ratings: { performance: 3, luxury: 5, comfort: 5, economy: 1 },
    usage: ['business', 'weekend']
  },
  {
    id: 9,
    brand: 'Aston Martin',
    model: 'DB12',
    year: 2024,
    type: 'Coupe',
    price: 248000,
    rentPerDay: 1200, // 0 = not for rent
    color: '#b7b9bd',
    colorName: 'Silver',
    engine: '4.0L Twin-Turbo V8',
    horsepower: 671,
    transmission: '8-speed Automatic',
    fuel: 'Petrol',
    topSpeed: 325, // km/h
    acceleration: 3.6, // seconds, 0-100 km/h
    consumption: 11.5, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 4, economy: 1 },
    usage: ['weekend', 'track']
  },
  {
    id: 10,
    brand: 'McLaren',
    model: '720S',
    year: 2022,
    type: 'Sports',
    price: 299000,
    rentPerDay: 1500, // 0 = not for rent
    color: '#7b7e82',
    colorName: 'Grey',
    engine: '4.0L Twin-Turbo V8',
    horsepower: 710,
    transmission: '7-speed DCT',
    fuel: 'Petrol',
    topSpeed: 341, // km/h
    acceleration: 2.9, // seconds, 0-100 km/h
    consumption: 12.2, // L/100km
    ratings: { performance: 5, luxury: 4, comfort: 2, economy: 1 },
    usage: ['track']
  },
  {
    id: 11,
    brand: 'Range Rover',
    model: 'Autobiography',
    year: 2024,
    type: 'SUV',
    price: 165000,
    rentPerDay: 600, // 0 = not for rent
    color: '#1c1d1f',
    colorName: 'Black',
    engine: '3.0L Hybrid Inline-6',
    horsepower: 523,
    transmission: '8-speed Automatic',
    fuel: 'Hybrid',
    topSpeed: 242, // km/h
    acceleration: 5.3, // seconds, 0-100 km/h
    consumption: 8.1, // L/100km
    ratings: { performance: 3, luxury: 5, comfort: 5, economy: 3 },
    usage: ['family', 'business', 'daily']
  },
  {
    id: 12,
    brand: 'Maserati',
    model: 'GranTurismo',
    year: 2024,
    type: 'Coupe',
    price: 175000,
    rentPerDay: 700, // 0 = not for rent
    color: '#ecebe6',
    colorName: 'White',
    engine: '3.0L Twin-Turbo V6',
    horsepower: 550,
    transmission: '8-speed ZF',
    fuel: 'Petrol',
    topSpeed: 320, // km/h
    acceleration: 3.5, // seconds, 0-100 km/h
    consumption: 11, // L/100km
    ratings: { performance: 4, luxury: 5, comfort: 4, economy: 2 },
    usage: ['weekend', 'daily']
  },
  {
    id: 13,
    brand: 'Lexus',
    model: 'LS 500h',
    year: 2023,
    type: 'Sedan',
    price: 88000,
    rentPerDay: 300, // 0 = not for rent
    color: '#5a4040',
    colorName: 'Dark Bronze',
    engine: '3.5L V6 Hybrid',
    horsepower: 354,
    transmission: 'e-CVT',
    fuel: 'Hybrid',
    topSpeed: 250, // km/h
    acceleration: 5.4, // seconds, 0-100 km/h
    consumption: 7, // L/100km
    ratings: { performance: 2, luxury: 4, comfort: 5, economy: 5 },
    usage: ['business', 'daily', 'city']
  },
  {
    id: 14,
    brand: 'Mercedes-Benz',
    model: 'AMG GT 63',
    year: 2024,
    type: 'Coupe',
    price: 192000,
    rentPerDay: 0, // 0 = not for rent
    color: '#3fa535',
    colorName: 'Green',
    engine: '4.0L Twin-Turbo V8',
    horsepower: 577,
    transmission: '9-speed MCT',
    fuel: 'Petrol',
    topSpeed: 315, // km/h
    acceleration: 3.2, // seconds, 0-100 km/h
    consumption: 12.4, // L/100km
    ratings: { performance: 5, luxury: 4, comfort: 4, economy: 2 },
    usage: ['track', 'weekend']
  },
  {
    id: 15,
    brand: 'Porsche',
    model: 'Cayenne Turbo GT',
    year: 2024,
    type: 'SUV',
    price: 192000,
    rentPerDay: 0, // 0 = not for rent
    color: '#17181a',
    colorName: 'Black',
    engine: '4.0L Twin-Turbo V8',
    horsepower: 631,
    transmission: '8-speed Tiptronic',
    fuel: 'Petrol',
    topSpeed: 300, // km/h
    acceleration: 3.3, // seconds, 0-100 km/h
    consumption: 13.1, // L/100km
    ratings: { performance: 5, luxury: 4, comfort: 4, economy: 1 },
    usage: ['family', 'daily']
  },
  {
    id: 16,
    brand: 'BMW',
    model: '740i',
    year: 2024,
    type: 'Sedan',
    price: 99000,
    rentPerDay: 0, // 0 = not for rent
    color: '#2e3033',
    colorName: 'Dark Grey',
    engine: '3.0L Turbo Inline-6',
    horsepower: 375,
    transmission: '8-speed Automatic',
    fuel: 'Petrol',
    topSpeed: 250, // km/h
    acceleration: 5.1, // seconds, 0-100 km/h
    consumption: 8.3, // L/100km
    ratings: { performance: 3, luxury: 4, comfort: 5, economy: 4 },
    usage: ['business', 'city', 'daily']
  },
  // ----- Cars from Amir's Lovable template (real photos in assets/cars/) -----
  {
    id: 17,
    brand: 'Mercedes-Benz',
    model: 'C63 S E Performance',
    year: 2024,
    type: 'Sedan',
    price: 86000,
    rentPerDay: 250, // 0 = not for rent
    color: '#1f4fb0',
    colorName: 'Blue',
    engine: '2.0L I4 Turbo Hybrid',
    horsepower: 671,
    transmission: '9-Speed Automatic',
    fuel: 'Hybrid',
    topSpeed: 280, // km/h
    acceleration: 3.4, // seconds, 0-100 km/h
    consumption: 6.9, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 4, economy: 4 },
    usage: ['daily', 'business']
  },
  {
    id: 18,
    brand: 'BMW',
    model: 'M4 Competition xDrive',
    year: 2024,
    type: 'Coupe',
    price: 84000,
    rentPerDay: 220, // 0 = not for rent
    color: '#e8e8e6',
    colorName: 'White',
    engine: '3.0L I6 Twin-Turbo',
    horsepower: 503,
    transmission: '8-Speed M Steptronic',
    fuel: 'Petrol',
    topSpeed: 290, // km/h
    acceleration: 3.5, // seconds, 0-100 km/h
    consumption: 10.2, // L/100km
    ratings: { performance: 5, luxury: 3, comfort: 2, economy: 2 },
    usage: ['weekend', 'daily']
  },
  {
    id: 19,
    brand: 'Porsche',
    model: '911 Carrera S (992)',
    year: 2025,
    type: 'Sports',
    price: 131000,
    rentPerDay: 400, // 0 = not for rent
    color: '#2aa6f2',
    colorName: 'Miami Blue',
    engine: '3.0L Flat-6 Twin-Turbo',
    horsepower: 443,
    transmission: '8-Speed PDK',
    fuel: 'Petrol',
    topSpeed: 308, // km/h
    acceleration: 3.5, // seconds, 0-100 km/h
    consumption: 10.1, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 2, economy: 2 },
    usage: ['weekend', 'daily']
  },
  {
    id: 20,
    brand: 'Ferrari',
    model: 'F8 Tributo',
    year: 2023,
    type: 'Sports',
    price: 280000,
    rentPerDay: 0, // 0 = not for rent
    color: '#6a6c70',
    colorName: 'Grey',
    engine: '3.9L V8 Twin-Turbo',
    horsepower: 710,
    transmission: '7-Speed Dual-Clutch',
    fuel: 'Petrol',
    topSpeed: 340, // km/h
    acceleration: 2.9, // seconds, 0-100 km/h
    consumption: 12.9, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 2, economy: 2 },
    usage: ['weekend']
  },
  {
    id: 21,
    brand: 'Lamborghini',
    model: 'Countach LPI 800-4',
    year: 2022,
    type: 'Sports',
    price: 2640000,
    rentPerDay: 0, // 0 = not for rent
    color: '#c8561f',
    colorName: 'Orange',
    engine: '6.5L V12 Hybrid',
    horsepower: 803,
    transmission: '7-Speed ISR',
    fuel: 'Hybrid',
    topSpeed: 355, // km/h
    acceleration: 2.8, // seconds, 0-100 km/h
    consumption: 19.2, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 2, economy: 2 },
    usage: ['weekend']
  },
  {
    id: 22,
    brand: 'Mercedes-Benz',
    model: 'G63',
    year: 2024,
    type: 'SUV',
    price: 179000,
    rentPerDay: 450, // 0 = not for rent
    color: '#1a1a1a',
    colorName: 'Black',
    engine: '4.0L V8 Biturbo',
    horsepower: 577,
    transmission: '9-Speed Automatic',
    fuel: 'Petrol',
    topSpeed: 220, // km/h
    acceleration: 4.5, // seconds, 0-100 km/h
    consumption: 15.9, // L/100km
    ratings: { performance: 4, luxury: 5, comfort: 5, economy: 2 },
    usage: ['family', 'business']
  },
  {
    id: 23,
    brand: 'Audi',
    model: 'RS e-tron GT',
    year: 2024,
    type: 'Sedan',
    price: 147000,
    rentPerDay: 300, // 0 = not for rent
    color: '#6b6f73',
    colorName: 'Grey',
    engine: 'Dual Electric Motors',
    horsepower: 637,
    transmission: '2-Speed Automatic',
    fuel: 'Electric',
    topSpeed: 250, // km/h
    acceleration: 3.3, // seconds, 0-100 km/h
    consumption: 2.2, // L/100km
    ratings: { performance: 5, luxury: 4, comfort: 5, economy: 5 },
    usage: ['daily', 'business']
  },
  {
    id: 24,
    brand: 'Lamborghini',
    model: 'Urus S',
    year: 2024,
    type: 'SUV',
    price: 230000,
    rentPerDay: 650, // 0 = not for rent
    color: '#55585c',
    colorName: 'Matte Grey',
    engine: '4.0L V8 Twin-Turbo',
    horsepower: 657,
    transmission: '8-Speed Automatic',
    fuel: 'Petrol',
    topSpeed: 305, // km/h
    acceleration: 3.5, // seconds, 0-100 km/h
    consumption: 14.1, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 5, economy: 2 },
    usage: ['family', 'weekend']
  },
  {
    id: 25,
    brand: 'BMW',
    model: '330i M Sport',
    year: 2023,
    type: 'Sedan',
    price: 46000,
    rentPerDay: 150, // 0 = not for rent
    color: '#16171a',
    colorName: 'Black',
    engine: '2.0L I4 Turbo',
    horsepower: 255,
    transmission: '8-Speed Automatic',
    fuel: 'Petrol',
    topSpeed: 250, // km/h
    acceleration: 5.8, // seconds, 0-100 km/h
    consumption: 6.4, // L/100km
    ratings: { performance: 3, luxury: 3, comfort: 5, economy: 5 },
    usage: ['daily', 'business', 'family']
  },
  {
    id: 26,
    brand: 'Audi',
    model: 'Q5 45 TFSI quattro',
    year: 2023,
    type: 'SUV',
    price: 48000,
    rentPerDay: 0, // 0 = not for rent
    color: '#4a4d52',
    colorName: 'Dark Grey',
    engine: '2.0L I4 TFSI',
    horsepower: 261,
    transmission: '7-Speed S tronic',
    fuel: 'Petrol',
    topSpeed: 240, // km/h
    acceleration: 6.1, // seconds, 0-100 km/h
    consumption: 7.8, // L/100km
    ratings: { performance: 3, luxury: 3, comfort: 5, economy: 5 },
    usage: ['family', 'daily']
  },
  {
    id: 27,
    brand: 'Mercedes-Benz',
    model: 'A 220 Hatchback',
    year: 2021,
    type: 'Sedan',
    price: 29500,
    rentPerDay: 95, // 0 = not for rent
    color: '#eeeeee',
    colorName: 'White',
    engine: '2.0L I4 Turbo',
    horsepower: 188,
    transmission: '7-Speed DCT',
    fuel: 'Petrol',
    topSpeed: 240, // km/h
    acceleration: 7, // seconds, 0-100 km/h
    consumption: 6.1, // L/100km
    ratings: { performance: 3, luxury: 3, comfort: 5, economy: 5 },
    usage: ['daily']
  },
  {
    id: 28,
    brand: 'Porsche',
    model: '911 Turbo S',
    year: 2024,
    type: 'Coupe',
    price: 230000,
    rentPerDay: 0, // 0 = not for rent
    color: '#cfd2d6',
    colorName: 'Silver',
    engine: '3.7L Flat-6 Twin-Turbo',
    horsepower: 640,
    transmission: '8-Speed PDK',
    fuel: 'Petrol',
    topSpeed: 330, // km/h
    acceleration: 2.7, // seconds, 0-100 km/h
    consumption: 12.3, // L/100km
    ratings: { performance: 5, luxury: 5, comfort: 5, economy: 2 },
    usage: ['business', 'weekend']
  }
];

// ---------- Turning the list above into the full car objects ----------

// "Porsche 911 Carrera S" -> "porsche-911-carrera-s" (used for the photo file names)
function makeSlug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// A short sentence about the car, built from its numbers.
function makeDescription(info) {
  var performanceText = 'effortless power';
  if (info.ratings.performance >= 5) {
    performanceText = 'breathtaking performance';
  }

  var comfortText = 'a driver-focused cabin';
  if (info.ratings.comfort >= 5) {
    comfortText = 'first-class comfort';
  }

  return (
    'The ' + info.year + ' ' + info.brand + ' ' + info.model + ' blends ' + performanceText +
    ' with ' + comfortText + '. Its ' + info.engine + ' delivers ' + info.horsepower +
    ' hp, and every detail is finished to AUREL standards.'
  );
}

// How many photos each car has (file names: slug-1.jpg ... slug-N.jpg)
var PHOTO_COUNT = {
  'aston-martin-db12': 4,
  'audi-q5-45-tfsi-quattro': 4,
  'audi-rs-e-tron-gt': 4,
  'audi-rs-q8': 4,
  'bentley-bentayga': 4,
  'bmw-330i-m-sport': 4,
  'bmw-740i': 4,
  'bmw-m4-competition-xdrive': 4,
  'bmw-m5-competition': 4,
  'ferrari-f8-tributo': 4,
  'ferrari-roma': 4,
  'lamborghini-countach-lpi-800-4': 4,
  'lamborghini-huracan-evo': 4,
  'lamborghini-urus-s': 4,
  'lexus-ls-500h': 4,
  'maserati-granturismo': 4,
  'mclaren-720s': 4,
  'mercedes-benz-a-220-hatchback': 4,
  'mercedes-benz-amg-gt-63': 4,
  'mercedes-benz-c63-s-e-performance': 4,
  'mercedes-benz-g63': 4,
  'mercedes-benz-s-580': 4,
  'porsche-911-carrera-s': 4,
  'porsche-911-carrera-s-992': 4,
  'porsche-911-turbo-s': 4,
  'porsche-cayenne-turbo-gt': 4,
  'range-rover-autobiography': 4,
  'rolls-royce-ghost': 4
};

// Photo paths: assets/cars/brand-model-1.jpg, -2.jpg ...
function makeImages(info) {
  var slug = makeSlug(info.brand + ' ' + info.model);
  var images = [];
  for (var number = 1; number <= PHOTO_COUNT[slug]; number++) {
    images.push('assets/cars/' + slug + '-' + number + '.jpg');
  }
  return images;
}

// One car from CAR_LIST -> the object the rest of the site uses.
function makeCar(info) {
  var type = info.type.toLowerCase();

  return {
    id: String(info.id),
    brand: info.brand,
    model: info.model,
    year: info.year,
    type: info.type,
    price: info.price,
    rent: info.rentPerDay,
    color: info.color,
    colorName: info.colorName,
    engine: info.engine,
    hp: info.horsepower,
    trans: info.transmission,
    fuel: info.fuel,
    top: info.topSpeed,
    acc: info.acceleration,
    cons: info.consumption,
    tags: info.ratings,
    usage: info.usage,
    desc: makeDescription(info),
    interior: INTERIOR_FEATURES[type],
    exterior: EXTERIOR_FEATURES[type],
    images: makeImages(info)
  };
}

var CARS = CAR_LIST.map(makeCar);
