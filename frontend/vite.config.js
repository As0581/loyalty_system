import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            "/api": "https://khbfv8hf-3000.eun1.devtunnels.ms/",
            // "/api": "http://localhost:3000",
        },
    },
})
