import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Send /api requests to the backend, so CORS is not needed in development
  server: { proxy: { "/api": "http://localhost:5000" } },
});
