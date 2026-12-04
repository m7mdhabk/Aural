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

The site music is `assets/audio/arab-nights.mp3` (the full song, about 1:45). It plays on every page, starts over when it ends,
and the music button in the navbar turns it on or off (the choice and position are saved, see `js/music.js`).

- Song: "Arab Nights" by Arulo, from Mixkit (https://mixkit.co/free-stock-music/tag/trap/, direct file https://assets.mixkit.co/music/460/460.mp3).
- Licence: Mixkit Stock Music Free License (free to use in projects, no credit needed; https://mixkit.co/license/).
- We use the full song (it was a 14 second loop before). When it ends it starts again from the beginning.
- To use another song, put an mp3 in `assets/audio/` and change `MUSIC_FILE` at the top of `js/music.js`.

## Real car photos and login after the intro (Nov 30 update)

- All drawn SVG cars are gone (js/car-art.js was deleted). (Update 2 below replaced the photos with AI pictures.)
- The first version used Wikimedia photos; they were replaced in update 2.
- The card data now follows the photos: each car has a colorName and a matching color; two years were changed to match the photo (Rolls-Royce Ghost 2022, Porsche 911 Carrera S (992) 2025). Since Dec 4 the color is not written in the specs table: the photos show it.
- To change photos: put files named brand-model-1.jpg, brand-model-2.jpg ... in assets/cars/ and set the number in PHOTO_COUNT.
- js/intro.js: Explore Now on index.html goes to login.html (login has "Continue as guest"). If the visitor is already logged in it goes to home.html.

## AI studio pictures and new sections (Nov 30 update 2)

- **All 112 car pictures are AI-generated** (28 cars x 4: front 3/4, side, rear 3/4, interior) in a dark studio with gold light, like the Lovable template. They are not real photos. Say this when you present the project. The text is also in assets/cars/CREDITS.txt. The Wikimedia photos were removed, so there are no photo credits to keep.
- Colors: each card's `color` / `colorName` in js/cars-data.js matches its pictures (the Porsche 911 Carrera S (992) is now Miami Blue). They are data only now - no color picker and no Color row on the site (Dec 4).
- Home hero (Aston Martin DB12), the About picture (Maserati GranTurismo) and the offer use the new pictures. The login video is unchanged.
- `js/offer.js`: the limited-time offer on Home. One car (id 9, Aston Martin DB12) is 50% off. The countdown (days, hours, minutes, seconds, ticking every second) saves its end time in LocalStorage (`aurel_offer_end`), so a reload does not reset it. When it ends, a new 7-day offer starts. The car's price is lowered at load, so cards, car details, Buy Now, compare and My Orders all use the discounted price; the old price is shown struck through with a -50% badge. Change `OFFER` at the top of the file to use another car, percent or length.
- `js/home-extra.js`: stats band (counted from the cars; moves from right to left, numbers count up from 0 when they come into view), New Arrivals (3 newest cars), Our Brands strip (links to Explore with the brand searched). The testimonials are plain HTML in home.html.
- `js/finance.js`: finance calculator on car details (down payment and months, 5% yearly interest).
- Extra sections (plain HTML, styles at the end of css/style.css: `.perks`, `.steps`, `.faq-item`, `.stats-band`, `.offer-box`): Explore (Why buy with AUREL, FAQ), Compare (How to compare, tips FAQ), Rent (How renting works, Included with every rental, FAQ), Sell (Why sell with AUREL, Tips for a great listing, FAQ), Profile (Member benefits), Car details (finance calculator, Why buy with AUREL). The FAQ uses the plain HTML `<details>` element, no JavaScript. 

## Latest changes

- `css/pro.css` (loaded last): page hero banners (`.page-hero`, images `assets/images/hero-*.jpg`), the FAQ style, rules boxes (`.rules`), the 1% fee box and fee hints (`.fee-box`, `.fee-hint`), the yearly ownership cost boxes (`.cost-box`), gallery arrows (`.arrow`), profile photo, sell photo previews and the login page that fits the screen (100vh, no scrolling).
- `js/colors.js`: removed on Dec 4 with the color picker (colors are known from the photos).
- `js/car-details.js`: two arrows on the big photo (and the left / right keys) change the photo.
- `js/fx.js`: scroll reveal on every page (rise, slide from the side, zoom).
- `js/profile.js`: tab My Details (photo, name, email, phone, city, about). The data is saved under `aurel_profile_<email>`.
- `js/sell.js`: more fields (condition, engine, horsepower, owners, accident history, city, service records, features) and up to 4 photos. It also shows what the seller receives after the 1% fee.
- Intro (`index.html`, `css/intro.css`): the expanding ring was replaced by a light streak, soft light beams and film grain.

## Dec 4 update: colors removed, fees, ownership cost, First Edition

What changed, and where the code is:

- **The color picker is gone.** `js/colors.js` was deleted. The "Choose a Color" field left `car-details.html` (Buy Now) and `rent.html`; the Color field left the `sell.html` form; the `Color` row left the specs table (`specsHtml` in `js/car-details.js`); the "can I change the color" FAQ line and the color line in the buying rules are gone. The `.swatch` / `.color-picker` styles left `css/pro.css`. Orders, rentals and listings no longer store a color (old saved ones simply stop showing it in Profile). `color` / `colorName` stay in `js/cars-data.js` as data (they match the photos) but nothing on the site shows them.
- **The 1% service fee.** Selling through AUREL costs 1% from the buyer and 1% from the seller: the buyer pays the price plus 1%, the seller receives the price minus 1%. The maths lives in `js/main.js` (`AUREL.FEE_RATE`, `AUREL.feeOn`, `AUREL.buyerTotal`, `AUREL.sellerNet`). It shows in: the Buy Now panel (`#buyFee` box, filled by `renderBuyFee` in `js/car-details.js`), the buying rules line, the Sell form (`#sellFeeHint` under the selling price, `updateFeeHint` in `js/sell.js`), My Orders (total paid + fee), My Listings ("you receive ... after the 1% fee") and Requests (the owner sees what they receive, the buyer sees the total). It is display and saved numbers only - no real payment is taken.
- **Yearly ownership cost** on the car page: a new section between the car and the Finance Calculator, filled by `showCost` in `js/car-details.js` (fuel from the car's consumption, insurance 1.2% of the price, service 0.8% of the price, then the total and a monthly figure). The assumptions are constants at the top of that block (15,000 km a year, $1.15 a litre) and the page says "Estimated". Cars that are only for rent hide the section.
- **Recently Viewed slides by itself** (`startRecentSlide` in `js/extras.js`, styles in `css/extras.css`): when the row of cars is wider than the screen it moves slowly to the end and back, stops while the mouse or a finger is on it, waits 4 seconds after the wheel or a touch, and stays still for reduced motion. The bottom scrollbar is hidden.
- **The Home "First Edition" section** (`js/first-edition.js`, `css/first-edition.css`, loaded only on `home.html`): after the stats band, about two screens tall, one car - the fastest in the collection (Lamborghini Countach LPI 800-4). A large speedometer sits on the left and stays on screen while the page scrolls; the car panel on the right shows the photo, the name, one line about the car, its top speed, 0-100 and hp, and the button to its page, with the First Edition badge and "No. 001 / 050" above the gauge. Scrolling sweeps the needle from 0 to the car's top speed. On phones the section scrolls normally, car first and gauge under it. A short rev (`assets/audio/speedo-rev.mp3`, cut from `engine.mp3`) plays once when the section first comes on screen: the song goes silent for it and comes back afterwards (`Music.duck` / `Music.unduck`), and a muted visitor hears nothing.
- The speedometer lives in two places now: the First Edition section on Home, and the car page keeps its own numbers. The preview experiments from Dec 3-4 (parallax hero, 3D carousel, Explore spotlight, the five-car Top Speed run) are not in this build.

## Round 2 additions (Dec 1)

New files
- `js/store.js`: the one place that reads and writes listings, requests and recently viewed cars. It uses LocalStorage now.
  To connect a backend, replace the bodies of the `Store.*` functions (getListings, addListing, removeListing, getRequests, addRequest, answerRequest, notificationsFor, addRecent, getRecent) with fetch calls. The pages only call these functions, so nothing else changes.
- `js/notifications.js`: the bell in the menu (count and list of requests for your cars and answers to your requests).
- `js/extras.js`: gold cursor, back to top button, recently viewed section.
- `css/extras.css`: styles for all of the above, the compare page (verdict, bar charts, empty box), the sell mode choice, page transition and the brands strip.

What changed
- Landing (`index.html`, `js/intro.js`, `css/intro.css`): black start, headlights one by one, slow push-in, rim light, a small shake and surge on each engine rev, the car drives out of the frame, then AUREL, the tagline and Explore Now appear. Esc or Skip jumps to the end.
- Compare: the button on a card adds the car and removes it on the second click. The page has a centered empty box, a gold star on the best value of each row, bar charts, a verdict, share link and print.
- Sell: choose Sell, Rent or Both. Rent listings have a daily price and available dates. Listings appear on Explore and Rent.
- Requests: buying or renting another user's car sends a request. The owner sees it in the bell and in Profile, Requests, and can accept or reject. The sender follows the status (Pending, Accepted, Rejected) in Profile, Requests.
- Each page has 5 page-specific FAQ questions.
- Page transition (simple fade) is in `js/fx.js` and `css/extras.css`.

Note: with LocalStorage, users only see each other on the same browser. A backend fixes that.
