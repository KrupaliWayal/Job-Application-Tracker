# Job Application Tracker

A MERN application that helps job seekers track where they applied, the status of each application and when to follow up.

## Features
- Signup and login (bcrypt password hashing, JWT)
- Add, view, edit and delete job applications
- Search by company or role, filter by status, pagination
- Each user can access only their own applications
- Protected profile route: GET /api/users/profile
- Tokens of deleted users are rejected (the middleware checks that the user still exists)
- Input validation, error messages, login rate limiting

## Technologies
MongoDB Atlas, Mongoose, Express.js, Node.js, React (Vite), React Router, express-validator, Jest, Supertest

## Architecture
React app -> REST API (routes -> middleware -> controllers -> Mongoose models) -> MongoDB

- `backend/`: config, models, routes, controllers, middleware, tests
- `frontend/src/`: api, context, components, pages

## Setup
Requirements: Node.js and a MongoDB connection string.

    git clone https://github.com/KrupaliWayal/Job-Application-Tracker
    cd job-application-tracker
    cd backend
    npm install

Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET` and optionally `PORT=5000`.

    cd ../frontend
    npm install

## Run
Start the backend:

    cd backend
    npm run dev

Start the frontend in a second terminal:

    cd frontend
    npm run dev

Open http://localhost:5173

## Tests
    cd backend
    npm test

The tests use a temporary in-memory MongoDB. The first run downloads it.

8 API tests cover signup, login, access without a token, create, update, delete and blocking access by another user. All 8 pass.

Debugging note: the tests first failed to connect because of a Jest and MongoDB driver incompatibility. Passing Node's `os` module through `runtimeAdapters` fixed it.

## Screenshots
![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
![Add application](screenshots/form.png)

## AI development experience
I used Code0 mainly to explain and review my code. I checked its findings myself before changing anything. I also used ChatGPT and Claude: ChatGPT guided the backend, and Claude helped with fixes, the frontend, tests and this README.

Code0 tasks (full log in [AI_USAGE.md](AI_USAGE.md)):
1. Reviewed backend startup flow and moved database error handling to `server.js`.
2. Reviewed authentication and added login rate limiting and length limits.
3. Reviewed application APIs and added pagination, password checks and a user-exists check.
4. Reviewed the React frontend and prevented repeated delete requests.

## Known limitations
- Token is stored in localStorage, which is exposed if the site has an XSS flaw
- Logout is not synced between browser tabs
- An expired token is detected only on the next API call
- A saved date can be changed but not cleared
- No password reset or email verification
- Login rate limit is per IP and resets when the server restarts
- No automated frontend tests