## Task 1: Reviewing the backend startup flow
- Date: 22 December 2026
- What I asked Code0: To explain the startup flow, what happens if MongoDB fails, and suggest improvements without changing code.
- What it produced: It explained the flow and found that db.js exited the process itself, so the catch in server.js never handled connection errors.
- What I checked myself: I used a wrong database username. The app showed "MongoDB Connection Failed" and did not start.
- What I changed: Removed try/catch from db.js so server.js handles errors, and added a MONGO_URI check.
- Final outcome: With the wrong username, the app now shows "Startup failed: bad auth" and stops.