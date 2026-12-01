# AUREL — Luxury Automotive Experience

<p align="center">
  <strong>Discover. Compare. Experience.</strong>
</p>

<p align="center">
  A premium automotive platform designed for luxury car enthusiasts.
</p>

---

## Overview

**AUREL** is a luxury automotive front-end platform that brings together an elegant browsing experience and essential car-related services in one place.

Explore an exclusive collection of luxury vehicles, compare specifications, discover rental options, and list your own car for sale — all through a modern, interactive interface.

Built with pure HTML, CSS, and JavaScript, AUREL delivers its experience without relying on front-end frameworks or a backend server.

## Features

- **Luxury Experience:** Modern dark-themed interface with elegant gold accents and cinematic visual effects.
- **Interactive Intro:** Animated landing experience featuring headlights, engine sounds, visual effects, and smooth transitions.
- **User Authentication:** Login and registration with locally stored user data.
- **Car Exploration:** Browse vehicles with search, filtering, sorting, and categories.
- **Car Details:** Detailed vehicle information, image galleries, specifications, and purchase forms.
- **Car Comparison:** Compare two or three vehicles side by side.
- **Car Rental:** Explore rental options with dynamic pricing based on rental duration.
- **Sell Your Car:** Create vehicle listings with detailed specifications and photo uploads.
- **Favorites:** Save and manage favorite vehicles.
- **User Profile:** Manage personal information, orders, rentals, listings, and saved comparisons.
- **Finance Calculator:** Estimate monthly payments using a down payment and installment duration.
- **Limited-Time Offers:** Dynamic promotional offers with a persistent countdown.
- **Theme Switching:** Dark and light mode support.
- **Animations & Effects:** Scroll reveals, card tilt, button ripple effects, floating particles, and smooth page transitions.
- **Local Data Persistence:** User data and interactions are stored in the browser using LocalStorage.

## Pages

| Page               | Description                                             |
| ------------------ | ------------------------------------------------------- |
| `index.html`       | Cinematic landing page and introduction                 |
| `login.html`       | Login, registration, and guest access                   |
| `home.html`        | Featured vehicles, categories, offers, and new arrivals |
| `explore.html`     | Complete vehicle catalog with search and filters        |
| `car-details.html` | Vehicle specifications, gallery, and purchase form      |
| `compare.html`     | Side-by-side vehicle comparison                         |
| `rent.html`        | Vehicle rental experience                               |
| `sell.html`        | Create and manage car listings                          |
| `profile.html`     | Personal dashboard and saved activities                 |

## Technologies

| Technology        | Purpose                                            |
| ----------------- | -------------------------------------------------- |
| HTML5             | Page structure and semantic markup                 |
| CSS3              | Layout, styling, responsive design, and animations |
| JavaScript (ES6+) | Application logic and interactive functionality    |
| LocalStorage      | Client-side data persistence                       |
| Google Fonts      | Typography                                         |
| Font Awesome      | Icons                                              |

**No frameworks. No backend. No build tools.**

## Project Structure

```text
AUREL/
│
├── index.html
├── login.html
├── home.html
├── explore.html
├── car-details.html
├── compare.html
├── rent.html
├── sell.html
├── profile.html
│
├── css/
│   ├── style.css
│   ├── intro.css
│   ├── refine.css
│   └── pro.css
│
├── js/
│   ├── cars-data.js
│   ├── main.js
│   ├── auth.js
│   ├── cars.js
│   ├── favorites.js
│   ├── compare.js
│   ├── theme.js
│   ├── intro.js
│   ├── engine-envelope.js
│   ├── login.js
│   ├── smart-finder.js
│   ├── explore.js
│   ├── car-details.js
│   ├── rental.js
│   ├── sell.js
│   ├── profile.js
│   ├── offer.js
│   ├── home-extra.js
│   ├── finance.js
│   ├── colors.js
│   ├── fx.js
│   ├── particles.js
│   ├── polish.js
│   └── music.js
│
└── assets/
    ├── audio/
    ├── cars/
    ├── images/
    ├── videos/
    ├── fonts/
    └── icons/
```

## Getting Started

### Requirements

- A modern web browser (Google Chrome, Microsoft Edge, or Firefox).
- Internet connection for external fonts and icon resources.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/m7mdhabk/Aural.git
```

**2. Navigate to the project directory**

```bash
cd Aural
```

**3. Run the project**

Open `index.html` directly in your browser.

Alternatively, use the VS Code Live Server extension for a local development environment.

## Vehicle Gallery

AUREL includes a collection of 28 luxury vehicles, each featuring four AI-generated studio images:

- Front three-quarter view
- Side view
- Rear three-quarter view
- Interior view

All vehicle images are AI-generated and are intended for visual presentation. They are not real vehicle photographs.

## Data & Storage

AUREL currently operates entirely on the client side.

- User accounts and profile information are stored locally.
- Favorites, comparisons, orders, and rental records use LocalStorage.
- Promotional countdown data persists across page reloads.
- No backend server or remote database is currently implemented.

**Important:** This is a front-end demonstration. Authentication is not server-secured, purchase forms do not process real payments, and rental or sales transactions are not actually completed.

Clearing browser storage may remove locally saved application data.

## Project Limitations

AUREL is currently a front-end-only project. The following capabilities are not implemented:

- Server-side authentication and authorization.
- Centralized database and cloud synchronization.
- Real payment gateway integration.
- Actual vehicle booking and purchasing.
- Cross-device user data synchronization.

These features would require a backend infrastructure and additional integrations.

## Development

The project uses a modular JavaScript structure to keep functionality organized and maintainable.

When contributing:

1. Keep page-specific functionality in its corresponding JavaScript file.
2. Keep styling inside the CSS directory.
3. Follow the existing naming conventions.
4. Test changes across the relevant pages.
5. Avoid committing sensitive information or personal credentials.

## Copyright & Ownership

**Copyright © 2026 AUREL Project. All Rights Reserved.**

AUREL, including its original source code, interface design, visual assets, and project materials, is proprietary.

No license is granted for unauthorized copying, redistribution, modification, commercial use, or creation of derivative works.

Written permission from the respective copyright holders is required before using or distributing protected project materials.

Contributions and third-party materials remain subject to their respective ownership and rights.

---

<p align="center">
  <strong>AUREL</strong>
  <br>
  Discover Luxury. Experience Excellence.
</p>
