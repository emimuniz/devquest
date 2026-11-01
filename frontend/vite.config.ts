/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  build: {
    // O motor do jogo (Phaser) fica num chunk próprio, carregado só na rota /jogo.
    chunkSizeWarningLimit: 1500,
  },
  server: {
    // Mesma origem em desenvolvimento: o cookie de sessão e o de CSRF funcionam sem CORS.
    proxy: { '/api': process.env.API_URL ?? 'http://localhost:8080' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
