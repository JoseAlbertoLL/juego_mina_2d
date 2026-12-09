import { defineConfig } from 'vite';

export default defineConfig({
    base: '/juego_mina_2d/',
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    phaser: ['phaser']
                }
            }
        },
    },
    server: {
        port: 8080
    }
});
