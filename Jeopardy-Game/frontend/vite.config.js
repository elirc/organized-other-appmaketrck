import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Support different backend port for E2E tests
const BACKEND_PORT = process.env.VITE_BACKEND_PORT || 3001;

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            '/api': {
                target: `http://localhost:${BACKEND_PORT}`,
                changeOrigin: true,
            },
        },
    },
});
