import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	server: {
		proxy: {
			"/chat": "http://localhost:3000", // Proxy requests to the chat endpoint
		},
	},
	optimizeDeps: {
		exclude: ["lucide-react"],
	},
});
