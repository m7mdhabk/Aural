# AUREL - Luxury Automotive Platform

A front-end website to explore, compare, rent and sell luxury cars.
Plain HTML, CSS, JavaScript and LocalStorage. No framework, no server.
Everything is saved in the visitor's browser (LocalStorage). There is no server.

## How to run

Open `index.html` in a browser (it needs internet for Google Fonts and Font Awesome icons).

## Folders

- `css/`    styles (see the first lines of each file)
- `js/`     scripts (see the list below)
- `assets/` images, videos, audio, car photos, fonts, icons

## Pages

| Page | What it is |
| --- | --- |
| `index.html` | The intro (Lovable template style): move the mouse to start the headlights, logo and engine sound, then Explore Now |
| `login.html` | Login and sign up |
| `home.html` | Featured cars, "Find Your Perfect Car", categories |
| `explore.html` | All cars with search, filters and sorting |
| `car-details.html` | One car (`?id=3`), with the Buy Now form |
| `compare.html` | Compare 2 or 3 cars side by side |
| `rent.html` | Rent a car, price by days |
| `sell.html` | List your own car for sale |
| `profile.html` | Your favorites, rentals, orders, listings and saved comparisons |

## Scripts (what each file does)

Data
- `cars-data.js`   the list of cars (add a car by copying one block of `CAR_LIST`)

Shared by many pages
- `theme.js`       dark / light mode
- `main.js`        saved data, logged in user, toast messages, navbar, footer
- `auth.js`        login, sign up, form error helpers
- `favorites.js`   the heart button
- `compare.js`     the compare list and the compare table
- `cars.js`        finding cars, the car card, featured cars and categories on home

One script per page
- `intro.js`       the intro on index.html (steps, engine sound, effects, music hand-over)
- `engine-envelope.js`   the loudness of engine.mp3 and the rev moments (the intro follows these numbers)
- `login.js`, `smart-finder.js`, `explore.js`, `car-details.js`
- `rental.js`, `sell.js`, `profile.js`

Effects
- `fx.js`          scroll reveal and page fade
- `particles.js`   floating gold dots
- `polish.js`      card tilt, counters, button ripple, scroll bar
- `music.js`       background music

## Styles and class names

- No styles are written inside the JavaScript text or the HTML pages. Every look is a class in `css/`.
  The small page-specific ones are at the end of `css/refine.css` (car-details, compare, login, profile, rent, sell).
- Class names say what the thing is: `compare-cell`, `beam-left`, `headlight-right`, `landing-tag`,
  `gauge-number`, `step-1` to `step-4` (the intro steps), `before-reveal`, `section-alt`.
- The only inline `style="display: none"` left is on things JavaScript shows later (skip intro, compare count badge).

## Car photos

Pictures are in `assets/cars/` named `brand-model-1.jpg` (card picture), `-2.jpg` (side), `-3.jpg` (rear), `-4.jpg` (interior),
for example `porsche-911-carrera-s-1.jpg`. Every car has 4 pictures; the number is set in PHOTO_COUNT in js/cars-data.js.
The pictures are AI-generated (see below).

## Buy Now

On `car-details.html` the Buy Now button opens a purchase form (name, email, phone, payment method).
The order is saved in LocalStorage under the user's data (`orders`) and shows in `profile.html`, tab My Orders.
No payment is taken. The code is at the end of `js/car-details.js` and `showOrders` in `js/profile.js`.

## Intro engine sound

The intro (`index.html`, `js/intro.js`, `css/intro.css`) starts with the first mouse move, click, key press or touch.
It plays `assets/audio/engine.mp3` (13 seconds, it fades out by itself). The intro is as long as the sound (13 seconds) and follows it: `js/engine-envelope.js` holds how loud the sound is
every 0.05 s and the moments where the engine revs. On every rev the intro shows a light sweep, a gold ring, a flash, a smoke surge
and sparks; the headlights and the shake follow the loudness; the camera pushes in and follows the mouse a little (parallax).
Black cinema bars slide in at the start and out when Explore Now appears. The logo appears at about 9 s, the tagline at 11 s and
Explore Now at 12 s. Esc or Skip Intro jumps to the end. Then the site music comes back when the engine ends.
Chrome and Edge only allow sound after a click, key press or touch (a mouse move is not enough). If the sound is blocked,
a small message says "Click anywhere for the engine sound" and the sound starts on the first click, key press or touch.
The sound button is at the top left and mutes the engine and the music. To use another sound, replace that mp3 file.
The step times (`STEP_TIMES`) are at the top of `js/intro.js`, the animation lengths (13s) are in `css/intro.css`.

## Music

Drop your own mp3 at `assets/audio/ambient.mp3` (see the top of `js/music.js`).
The built-in loop is `assets/audio/ambient-loop.mp3`.

## Real car photos and login after the intro (Nov 30 update)

- All drawn SVG cars are gone (js/car-art.js was deleted). (Update 2 below replaced the photos with AI pictures.)
- The first version used Wikimedia photos; they were replaced in update 2.
- The card data now follows the photos: each car has a colorName (shown as Color in the specs table) and a matching color; two years were changed to match the photo (Rolls-Royce Ghost 2022, Porsche 911 Carrera S (992) 2025).
- To change photos: put files named brand-model-1.jpg, brand-model-2.jpg ... in assets/cars/ and set the number in PHOTO_COUNT.
- js/intro.js: Explore Now on index.html goes to login.html (login has "Continue as guest"). If the visitor is already logged in it goes to home.html.

## AI studio pictures and new sections (Nov 30 update 2)

- **All 112 car pictures are AI-generated** (28 cars x 4: front 3/4, side, rear 3/4, interior) in a dark studio with gold light, like the Lovable template. They are not real photos. Say this when you present the project. The text is also in assets/cars/CREDITS.txt. The Wikimedia photos were removed, so there are no photo credits to keep.
- Colors: each card's `color` / `colorName` in js/cars-data.js matches its pictures (the Porsche 911 Carrera S (992) is now Miami Blue).
- Home hero (Aston Martin DB12), the About picture (Maserati GranTurismo) and the offer use the new pictures. The login video is unchanged.
- `js/offer.js`: the limited-time offer on Home. One car (id 9, Aston Martin DB12) is 50% off. The countdown (days, hours, minutes, seconds, ticking every second) saves its end time in LocalStorage (`aurel_offer_end`), so a reload does not reset it. When it ends, a new 7-day offer starts. The car's price is lowered at load, so cards, car details, Buy Now, compare and My Orders all use the discounted price; the old price is shown struck through with a -50% badge. Change `OFFER` at the top of the file to use another car, percent or length.
- `js/home-extra.js`: stats band (counted from the cars; moves from right to left, numbers count up from 0 when they come into view), New Arrivals (3 newest cars), Our Brands strip (links to Explore with the brand searched). The testimonials are plain HTML in home.html.
- `js/finance.js`: finance calculator on car details (down payment and months, 5% yearly interest).
- Extra sections (plain HTML, styles at the end of css/style.css: `.perks`, `.steps`, `.faq-item`, `.stats-band`, `.offer-box`): Explore (Why buy with AUREL, FAQ), Compare (How to compare, tips FAQ), Rent (How renting works, Included with every rental, FAQ), Sell (Why sell with AUREL, Tips for a great listing, FAQ), Profile (Member benefits), Car details (finance calculator, Why buy with AUREL). The FAQ uses the plain HTML `<details>` element, no JavaScript. 

## Latest changes

- `css/pro.css` (loaded last): page hero banners (`.page-hero`, images `assets/images/hero-*.jpg`), the FAQ style, rules boxes (`.rules`), color choice (`.swatch`), gallery arrows (`.arrow`), profile photo, sell photo previews and the login page that fits the screen (100vh, no scrolling).
- `js/colors.js`: the color choice on Buy Now and Rent (`renderColorPicker`, `chosenColor`). The color is saved with the order or rental. The pictures do not change with the color.
- `js/car-details.js`: two arrows on the big photo (and the left / right keys) change the photo.
- `js/fx.js`: scroll reveal on every page (rise, slide from the side, zoom).
- `js/profile.js`: tab My Details (photo, name, email, phone, city, about). The data is saved under `aurel_profile_<email>`.
- `js/sell.js`: more fields (condition, color, engine, horsepower, owners, accident history, city, service records, features) and up to 4 photos.
- Intro (`index.html`, `css/intro.css`): the expanding ring was replaced by a light streak, soft light beams and film grain.
