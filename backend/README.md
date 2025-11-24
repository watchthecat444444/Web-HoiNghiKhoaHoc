Backend (Express + MongoDB)

Setup
- Copy `.env.example` to `.env` and adjust values.
- Install deps: `npm i`
- Start dev: `npm run dev` (nodemon)
- Start prod: `npm start`

API
- POST /api/auth/register { username, password, email? }
- POST /api/auth/login { username, password }
- POST /api/auth/logout
- GET  /api/auth/session

Notes
- Uses express-session with MongoStore. Cookies are `SameSite` per `COOKIE_SAMESITE`.
- CORS `origin` reads from `CORS_ORIGIN` (comma-separated allowed origins) and enables credentials.

