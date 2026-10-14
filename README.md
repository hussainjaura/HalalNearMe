<div align="center">

<img src="halal-near-me/public/moon.png" alt="HalalNearMe Logo" width="80" />

# HalalNearMe

**Find halal restaurants near you, anywhere in the UK.**

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Visit_App-green?style=for-the-badge)](https://main.d3uol1yp55se1c.amplifyapp.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![AWS Lambda](https://img.shields.io/badge/AWS_Lambda-Serverless-FF9900?style=for-the-badge&logo=awslambda&logoColor=white)](https://aws.amazon.com/lambda/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech)

</div>

---

## 📸 Preview

![HalalNearMe Preview](halal-near-me/images/preview1.png)

---

## 🌟 About

HalalNearMe is a full-stack web application that lets users discover halal-certified restaurants near their location or in any city across the UK. Built end-to-end — from a React frontend to a serverless AWS Lambda backend — this project demonstrates a modern, production-grade architecture including JWT authentication, a cloud PostgreSQL database, and a third-party Places API integration.

---

## ✨ Features

### 🔍 Restaurant Discovery
- **Live GPS location** — automatically detects the user's position using the browser Geolocation API
- **City search** — search any UK city via OpenStreetMap Nominatim to get results anywhere in the country
- **Distance filter pills** — filter results within 1, 3, 5, 10, or 25 miles, or view all
- **Real-time distance calculation** — uses the Haversine formula to calculate exact distance from the user's GPS coordinates to each restaurant

### 🔐 Authentication
- **Sign up & Sign in** — full user registration and login system
- **JWT-based auth** — tokens issued on login, stored in localStorage, sent with every protected request
- **Password hashing** — passwords are never stored in plain text (bcrypt)
- **Protected routes** — unauthenticated users are redirected to sign in

### ❤️ Saved Restaurants
- **Save & unsave** — logged-in users can bookmark any restaurant with one click
- **Persistent saves** — saved restaurants are stored in a cloud PostgreSQL database, not just localStorage
- **Saved page** — dedicated page listing all saved restaurants with address, phone and distance recorded at save time
- **Remove saves** — unsave restaurants directly from the saved page

### 📱 Responsive UI
- **Mobile-first design** — works on all screen sizes
- **Hamburger drawer navigation** — animated mobile menu with backdrop
- **Loading & empty states** — clear feedback at every step

---

## 🏗️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite 8 | Build tool & dev server |
| React Router v7 | Client-side routing & protected routes |
| Context API | Global state (auth, location, saved restaurants) |
| CSS (custom) | Styling — no UI library, all hand-written |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API |
| AWS Lambda | Serverless hosting (via `serverless-http`) |
| AWS Amplify | Frontend hosting & CI/CD |
| JWT (`jsonwebtoken`) | Stateless authentication |
| bcryptjs | Password hashing |
| Foursquare Places API | Halal restaurant data |
| Neon (PostgreSQL) | Cloud database for users & saved restaurants |
| `pg` (node-postgres) | Database client |

---

## 🗄️ Database Schema

```sql
-- Users table
CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  full_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Saved restaurants table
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

## 🚀 Getting Started (Local)

### Prerequisites
- Node.js 18+
- A [Foursquare](https://foursquare.com/developers/) Service API key (`fsq3...`)
- A [Neon](https://neon.tech) PostgreSQL database

### 1. Clone the repo

```bash
git clone https://github.com/hussainjaura/halal-near-me.git
cd halal-near-me
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
cd backend
npm install
cd ..
```

### 4. Set up environment variables

Create `halal-near-me/.env`:

```env
VITE_API_URL=http://localhost:3000
```

Create `halal-near-me/backend/.env`:

```env
FOURSQUARE_API_KEY=your_foursquare_service_key
JWT_SECRET=your_jwt_secret
NEON_DATABASE_URL=your_neon_connection_string
```

### 5. Set up the database

Run the SQL schema above in your Neon SQL editor.

### 6. Run the app

In one terminal (backend):

```bash
cd backend
node server.js
```

In another terminal (frontend):

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## ☁️ Deployment

| Layer | Platform |
|---|---|
| Frontend | AWS Amplify (auto-deploys on push to `main`) |
| Backend API | AWS Lambda + Lambda Function URL |
| Database | Neon (serverless PostgreSQL) |

The backend is packaged as a zip (including `node_modules`) and uploaded to AWS Lambda. The Lambda function URL is set as `VITE_API_URL` in Amplify's environment variables.

---

## 📁 Project Structure

```
halal-near-me/
├── public/                 # Static assets (moon.png, location.png, etc.)
├── src/
│   ├── components/         # Reusable components
│   │   ├── LocationPrompt.jsx
│   │   └── CitySearchModal.jsx
│   ├── context/
│   │   └── AppContext.jsx  # Global state (auth, location, saved)
│   ├── pages/
│   │   ├── Home.jsx        # Restaurant search & listing
│   │   ├── Saved.jsx       # Saved restaurants
│   │   ├── SignIn.jsx
│   │   ├── SignUp.jsx
│   │   └── About.jsx
│   ├── styles/             # Per-page CSS files
│   └── App.jsx             # Routing, Navbar, Footer
├── backend/
│   ├── app.js              # Express app + CORS
│   ├── lambda.js           # AWS Lambda entry point
│   ├── auth.js             # Sign up / Sign in routes
│   ├── saved.js            # Saved restaurants routes
│   ├── middleware.js       # JWT auth middleware
│   └── db.js               # Neon PostgreSQL connection
└── vite.config.js
```

---

## 🔒 Security

- Passwords hashed with **bcrypt** before storage — never stored in plain text
- **JWT tokens** expire and are validated server-side on every protected request
- **CORS** locked to specific allowed origins only
- `.env` files are **gitignored** — no secrets committed to the repository

---

## 👤 Author

**Muhammad Hussain Jaura**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/muhammad-hussain-jaura-b303482b1/)
[![Email](https://img.shields.io/badge/Email-Contact-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:hussainjaura10@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/hussainjaura)

---

<div align="center">
  <sub>Built for the community 🌙</sub>
</div>
