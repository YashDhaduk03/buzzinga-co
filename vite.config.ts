import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const imageBaseUrl = (env.VITE_IMAGE_BASE_URL || env.REACT_APP_IMAGE_PATH || "https://nlrbv82h-3000.inc1.devtunnels.ms").replace(/\/+$/, "");

  return {
    plugins: [react()],
    // Expose REACT_APP_* vars (in addition to Vite's default VITE_*) to client
    // code through import.meta.env, so existing REACT_APP_ naming keeps working.
    envPrefix: ["VITE_", "REACT_APP_"],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "."),
      },
    },
    server: {
      proxy: {
        "/uploads": {
          target: imageBaseUrl,
          changeOrigin: true,
        },
      },
    },
  };
});
