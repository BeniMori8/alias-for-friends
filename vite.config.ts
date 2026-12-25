import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { roomApi } from './server/api.ts';

export default defineConfig({
    plugins: [
        react(),
        {
            name: 'benias-rooms',
            configureServer(server) {
                server.middlewares.use(roomApi());
            },
            configurePreviewServer(server) {
                server.middlewares.use(roomApi());
            },
        },
    ],
    server: { host: true },
});
