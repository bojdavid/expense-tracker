import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,      // Set your specific port here
    strictPort: true, // If 5173 is busy, the app will error instead of jumping to 5174
    host: true       // Optional: Expose to your local network (useful for mobile testing)
  }
})
