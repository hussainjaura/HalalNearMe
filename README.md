<div align="center">

<img src="halal-near-me/public/logo.png" alt="HalalNearMe logo" width="80" />

# HalalNearMe

**Find halal restaurants near you, or in any city you pick.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_App-16a34a?style=for-the-badge)](https://main.d3uol1yp55se1c.amplifyapp.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev)
[![AWS Lambda](https://img.shields.io/badge/AWS_Lambda-Serverless-FF9900?style=for-the-badge&logo=awslambda&logoColor=white)](https://aws.amazon.com/lambda/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech)

</div>

---

## Preview

<p align="center">
  <img src="halal-near-me/images/preview-desktop.png" alt="HalalNearMe landing page on desktop" width="640" />
  &nbsp;
  <img src="halal-near-me/images/preview-mobile.png" alt="HalalNearMe landing page on mobile" width="190" />
</p>

---

## About

HalalNearMe is a full-stack web app for finding halal food. Press one button and it finds restaurants around you, or pick a city instead. Signed-in users can save places to a list that lives in a cloud database, so it follows them between devices.

The frontend is React, the backend is an Express API running on AWS Lambda, and the data lives in Neon PostgreSQL. Restaurant listings come from the Foursquare Places API, so they are a third-party data set and are not individually certified as halal. It is worth calling a place before you visit if that matters to you.

---

## Features

### Finding restaurants
- **One tap search.** The landing page asks for your location when you press the button, nothing is requested before that.
- **Cuisine and city tiles.** Quick starts for popular cuisines and cities such as London, Manchester, Dubai and New York.
- **Search any city.** The city modal looks the name up with OpenStreetMap Nominatim, then searches around that point. There are quick picks for 8 UK cities and a free text box for the rest.
- **Distance filter.** Show results within 1, 3, 5, 10 or 25 miles, or all of them.
- **Real distance.** The distance on each card is worked out from your GPS position with the Haversine formula.
- **Directions link.** Every card has a link that opens the place in Google Maps.
- **Loading skeletons.** Grey placeholder cards while it searches, instead of a blank page.
- **Errors you can get out of.** If location is denied or the search is down, the page shows what went wrong with **Try again** and **Search a city instead** buttons.

### Accounts
- **Sign up and sign in** with a name, email and password (8+ characters, checked on sign up).
- **JWT login.** The token is stored in the browser and sent with every protected request.
- **Keep me signed in.** Ticked, you stay signed in after closing the browser. Unticked, you are signed out when it closes.
- **Passwords are hashed** with bcrypt, never stored in plain text.
- **Expired sessions are handled.** Tokens last 7 days. After that the app signs you out and tells you with a message, instead of saving silently failing.
- **Protected pages.** The saved page needs a login, and the sign in and sign up pages send signed-in users home.

### Saved restaurants
- **Save and unsave** with the heart on any card. The button is locked while the request is running, so a double tap can't send two.
- **Saved page** with address, phone, distance and a directions link for each place.
- **Saved count** in the navbar, and a **View saved** link in the "Saved!" message.
- **Kept in the database,** not just in the browser.
- **Honest errors.** A failed save, remove or load shows a message and a Try again button, it never shows a fake empty list.

### Interface
- **Responsive.** Works from phones up to wide screens (3 columns above 1100px), with an animated drawer menu on mobile.
- **Hand written CSS.** No UI library, one set of design tokens (colours, spacing, radius) in `src/styles/index.css`.
- **Toast messages** for feedback instead of blocking alert boxes.
- **SVG icons** throughout, no emojis in the interface.

---

## Tech stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI |
| Vite 8 | Build tool and dev server |
| React Router 7 | Routing and protected routes |
| Context API | Global state (login, location, saved list, toasts) |
| CSS | Hand written styles |
| Vitest, Testing Library, jsdom | Tests |

### Backend
| Technology | Purpose |
|---|---|
| Node.js and Express 5 | REST API |
| AWS Lambda (`serverless-http`) | Serverless hosting |
| AWS Amplify | Frontend hosting and CI/CD |
| `jsonwebtoken` | Login tokens |
| `bcryptjs` | Password hashing |
| Foursquare Places API | Restaurant data |
| Neon (PostgreSQL) and `pg` | Users and saved restaurants |

---

## API

| Method | Route | Auth | What it does |
|---|---|---|---|
| GET | `/api/restaurants?lat=&lng=` | No | Halal restaurants within 5 km (up to 20 results) |
| POST | `/auth/register` | No | Create an account, returns a token |
| POST | `/auth/signin` | No | Sign in, returns a token |
| GET | `/saved` | Yes | The signed-in user's saved restaurants |
| POST | `/saved` | Yes | Save a restaurant (`fsq_place_id` and `name` required) |
| DELETE | `/saved/:fsq_place_id` | Yes | Remove a saved restaurant |

Protected routes expect an `Authorization: Bearer <token>` header and answer `401` when the token is missing, invalid or expired.

---

## Database

```sql
-- users:
CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  full_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- saved restaurants:
CREATE TABLE saved_restaurants (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fsq_place_id VARCHAR(100) NOT NULL,
  name         VARCHAR(255) NOT NULL,
  address      TEXT,
  postcode     VARCHAR(20),
  locality     VARCHAR(100),
  phone        VARCHAR(50),
  distance     NUMERIC,
  saved_at     TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, fsq_place_id)
);
```

---

## Running it locally

### Requirements
- Node.js 20.19 or newer (22 recommended)
- A [Foursquare](https://foursquare.com/developers/) Places API key
- A [Neon](https://neon.tech) PostgreSQL database

### 1. Clone and install

```bash
git clone https://github.com/hussainjaura/HalalNearMe.git
cd HalalNearMe/halal-near-me
npm install

cd backend
npm install
cd ..
```

### 2. Environment variables

Create `halal-near-me/.env` (frontend):

```env
VITE_API_URL=http://localhost:3000
```

Create `halal-near-me/backend/.env` (backend):

```env
FOURSQUARE_API_KEY=your_foursquare_key
JWT_SECRET=a_long_random_string
NEON_DATABASE_URL=your_neon_connection_string
# optional, where the frontend runs (comma separated), defaults to http://localhost:5173:
CORS_ORIGIN=http://localhost:5173
# optional, defaults to 3000:
PORT=3000
```

Both `.env` files are gitignored.

### 3. Create the tables

Run the SQL from the Database section in the Neon SQL editor.

### 4. Start it

```bash
# terminal 1, from halal-near-me/backend:
node server.js

# terminal 2, from halal-near-me:
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Testing

All the commands run from the `halal-near-me` folder.

```bash
npm test             # run every test once
npm run test:watch   # re-run on save
npm run lint         # eslint
npm run build        # production build
```

The test suite (Vitest, Testing Library and jsdom, 135 tests) covers:

- the landing page, search, city search and the distance filter
- save, unsave and every way saving can fail (server down, double tap, already saved, expired login)
- the saved page, including removing, load errors and Try again
- sign in and sign up, the password rules and "keep me signed in"
- the login context, the protected routes, the navbar and the toast
- a check that every image the code uses really exists in `public/`

The tests use a fake `fetch` and fake geolocation, so they never touch the real API or database.

---

## Deployment

| Layer | Platform |
|---|---|
| Frontend | AWS Amplify, deploys on every push to `main` |
| API | AWS Lambda with a function URL |
| Database | Neon (serverless PostgreSQL) |

The backend is zipped (with `node_modules`) and uploaded to Lambda. The function URL is set as `VITE_API_URL` in Amplify's environment variables, and the Amplify site URL goes in the Lambda's `CORS_ORIGIN`. To rebuild the zip, see the comment at the bottom of `backend/lambda.js`.

---

## Project structure

```
HalalNearMe/
├── README.md
└── halal-near-me/
    ├── public/                 # logo, favicons, cuisine and city photos
    ├── images/                 # README screenshots
    ├── src/
    │   ├── components/         # LocationPrompt (landing), CitySearchModal, Toast
    │   ├── context/            # AppContext: login, location, saved list, toasts
    │   ├── pages/              # Home, Saved, SignIn, SignUp, About
    │   ├── styles/             # one css file per page or component, tokens in index.css
    │   ├── test/               # test setup, helpers and the fake API
    │   └── App.jsx             # routes, navbar, footer
    ├── backend/
    │   ├── app.js              # Express app and CORS
    │   ├── server.js           # local dev server
    │   ├── lambda.js           # AWS Lambda entry point
    │   ├── auth.js             # register and sign in
    │   ├── saved.js            # saved restaurants
    │   ├── middleware.js       # JWT check
    │   └── db.js               # Neon connection
    └── vite.config.js          # Vite and Vitest config
```

---

## Security

- Passwords are hashed with bcrypt before they are stored.
- Login tokens are signed JWTs that expire after 7 days and are checked on every protected route.
- Database queries use placeholders, so user input is never pasted into the SQL.
- CORS only allows the origins listed in `CORS_ORIGIN`.
- `.env` files and the Lambda zip are gitignored, so no secrets are committed.

---

## Author

**Muhammad Hussain Jaura**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/muhammad-hussain-jaura-b303482b1/)
[![Email](https://img.shields.io/badge/Email-Contact-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:hussainjaura10@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/hussainjaura)

---

<div align="center">
  <sub>Built for the community.</sub>
</div>
