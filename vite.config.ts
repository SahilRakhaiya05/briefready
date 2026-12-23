import { defineConfig, type Connect } from "vite";
import handler from "./api/analyze.ts";
function mount(server: { middlewares: Connect.Server }) {
  server.middlewares.use("/api/analyze", handler);
}
export default defineConfig({
  plugins: [
    {
      name: "review-api",
      configureServer: mount,
      configurePreviewServer: mount,
    },
  ],
});
