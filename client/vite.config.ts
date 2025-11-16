import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [["babel-plugin-react-compiler"]],
      },
    }),
  ],
  // Proxy backend during local development (keeps same-origin for fetch)
  server: {
    proxy: {
      "/data": "http://localhost:3000",
      "/api": "http://localhost:3000",
    },
  },
});
