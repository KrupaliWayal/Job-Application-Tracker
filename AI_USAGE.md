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

## Task 3: Security review of application APIs
- What I asked Code0: To check for cross-user access and missing validation, without changing code.
- What it produced: No confirmed cross-user issue; found missing pagination, password limits and a missing user check.
- What I changed: Added pagination, password type and length checks, and a user-exists check.
- Bug I found while testing: Pagination first had no effect because the code was in getApplicationById instead of getApplications. I fixed it.
- What I tested: limit=2 returned at most 2; a long password returned 400; a deleted user's token returned 401.
- Final outcome: All three fixes work.

## Task 4: Review of the React frontend
- What I asked Code0: To find bugs, missing loading or error states and token problems, without changing code.
- What it produced: No high-severity bug; some medium and low issues.
- What I changed: Added a "Deleting…" state and disabled Delete during the request.
- What I tested: With Slow 4G, the button showed "Deleting…", the item was deleted and the list reloaded.
- Known limitations: Token is stored in localStorage; logout is not synced between tabs; an expired token is detected only on the next API call; search and form inputs have no frontend length limits.
- Final outcome: Delete now shows progress while the request runs.