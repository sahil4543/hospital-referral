import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5177,
    proxy: {
      "/api": {
        target: "http://192.168.1.38:8080",
        changeOrigin: true,
      },
      "/hms": {
        target: "http://192.168.1.38:4091",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/hms/, ""),
      },
    },
  },
});