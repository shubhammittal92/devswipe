// Backend base URL. Set VITE_BASE_URL in a .env file for local development
// (e.g. VITE_BASE_URL=http://localhost:3000). Falls back to the deployed API.
export const BASE_URL =
  import.meta.env.VITE_BASE_URL || "https://devtinder-4-xzbi.onrender.com";
