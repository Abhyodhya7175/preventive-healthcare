# Preventive Healthcare Tracker

A full-stack preventive healthcare demo app built with React + Vite on the frontend and Express + Mongoose on the backend.

The app supports:
- User login (auto-register on first login)
- Daily health check-ins (sleep, steps, water, stress)
- Risk scoring (rule-based + TensorFlow.js model hook)
- Trend visualization for historical health data
- Nutrition logging and nutrition history

## Tech Stack

- Frontend: React 18, Vite, Tailwind CSS, Chart.js, Axios
- Backend: Node.js, Express, Mongoose, CORS
- ML: TensorFlow.js
- Database: MongoDB (with in-memory demo fallback mode when DB is unavailable)

## Project Structure

- src/: React frontend
- src/components/: UI components (login, forms, charts, tabs, etc.)
- src/lib/risk.js: Rule-based risk computation
- src/ml/: ML risk model utilities
- routes/api.js: REST API routes
- models/User.js: Mongoose user schema
- server.js: Express server + MongoDB connection

## Prerequisites

- Node.js 18+
- npm 9+
- Optional: MongoDB running locally on mongodb://localhost:27017

## Installation

1. Install dependencies:

   npm install

## Running The App

Run backend API server:

npm run server

Run frontend dev server (separate terminal):

npm run dev -- --host

Frontend URL:
- http://localhost:5173

Backend URL:
- http://localhost:5000

## Environment and Data Modes

This project currently supports two runtime modes on the backend:

1. MongoDB connected mode
- Uses persistent data from MongoDB.

2. Demo fallback mode (MongoDB unavailable)
- API keeps working using in-memory user and data storage.
- Data is reset when the server restarts.

## Test Login Credentials

Default values in login form:
- Email: test@test.com
- Password: password

Behavior:
- If the email does not exist, a user is created automatically with name "Test User".
- If the email exists, password must match.

## API Endpoints

Base URL: http://localhost:5000/api

1. POST /login
- Body:
  {
    "email": "test@test.com",
    "password": "password"
  }
- Response: user object

2. POST /checkin
- Body:
  {
    "userId": "<user_id>",
    "sleep": 7,
    "steps": 6000,
    "water": 8,
    "stress": 2,
    "date": "2026-04-25T10:00:00.000Z",
    "risk": "Low"
  }
- Response: updated user object

3. GET /healthdata/:userId
- Response: array of health entries

4. GET /nutrition/:userId
- Response: array of nutrition entries

5. POST /nutrition
- Body:
  {
    "userId": "<user_id>",
    "mealType": "Lunch",
    "description": "Salad with chickpeas",
    "balance": "Balanced"
  }
- Response: updated nutrition array

## Available npm Scripts

- npm run dev: Start Vite dev server
- npm run build: Create production build
- npm run preview: Preview production build
- npm run server: Start Express backend

## Notes

- Passwords are stored as plain text in current implementation (demo/hackathon style). Do not use this setup in production.
- If both frontend and backend are already running, starting them again can produce "address already in use" errors.

## Troubleshooting

1. "Invalid credentials" while using known credentials
- Ensure backend is running on port 5000.
- Ensure frontend is calling the same backend URL.

2. MongoDB connection error
- Start MongoDB locally, or continue in demo fallback mode.

3. Port already in use
- Stop existing Node processes and restart:
  - Backend: npm run server
  - Frontend: npm run dev -- --host

## License

This project currently does not define a license file.
