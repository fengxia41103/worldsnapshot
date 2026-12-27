import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

// Path aliases. Keep in sync with jsconfig.json and the import order in .prettierrc.json.
const alias = {
  "@Components": path.resolve(__dirname, "src/components"),
  "@Views": path.resolve(__dirname, "src/views"),
  "@Layouts": path.resolve(__dirname, "src/layouts"),
  "@Models": path.resolve(__dirname, "src/models"),
  "@": path.resolve(__dirname, "src"),
};

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  server: {
    host: "0.0.0.0",
    port: 3000,
    // Bind mounts on Linux Docker do not propagate inotify events into the container, so
    // HMR needs polling there. Opt in through the env var so native `npm run dev` stays efficient.
    watch: process.env.VITE_USE_POLLING
      ? { usePolling: true, interval: 300 }
      : undefined,
  },
  // Pre-bundle the chart libraries at startup. Otherwise Vite may find the map module only when
  // the lazy WorldMap chunk loads, re-bundle, and invalidate imports already in flight.
  optimizeDeps: {
    include: [
      "highcharts",
      "highcharts/modules/map",
      "highcharts-react-official",
    ],
  },
  preview: { host: "0.0.0.0", port: 3000 },
  build: { outDir: "build" },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.{test,spec}.{js,jsx}"],
    setupFiles: ["src/setupTests.js"],
    css: false,
  },
});
