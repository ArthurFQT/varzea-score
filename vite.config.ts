import { execSync } from "node:child_process";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

function getCommitHash() {
  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    return "dev";
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(getCommitHash()),
  },
  server: {
    proxy: {
      "/api": "http://localhost:3001",
    },
    watch: {
      ignored: ["**/dist/**", "**/dist-server/**"],
    },
  },
});
