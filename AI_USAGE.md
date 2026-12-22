## Task 1: Reviewing the backend startup flow
- Date: 22 December 2026
- What I asked Code0: To explain the startup flow, what happens if MongoDB fails, and suggest improvements without changing code.
- What it produced: It explained the flow and found that db.js exited the process itself, so the catch in server.js never handled connection errors.
- What I checked myself: I used a wrong database username. The app showed "MongoDB Connection Failed" and did not start.
- What I changed: Removed try/catch from db.js so server.js handles errors, and added a MONGO_URI check.
- Final outcome: With the wrong username, the app now shows "Startup failed: bad auth" and stops.

## Task 2: Security review of authentication
- What I asked Code0: To review signup, login and JWT middleware without changing code.
- What it produced: Two medium and four low-priority issues.
- What I checked myself: Read the findings against my route and model files.
- What I changed: Added a login rate limit and name/email length limits.
- What I tested: Long name returned 400, normal signup 201, wrong password attempts 1-5 returned 401 and the 6th returned 429.
- What I left for later: Token check for deleted users, stronger password rules, JWT claim checks, login timing.
- Final outcome: Both fixes work as expected.