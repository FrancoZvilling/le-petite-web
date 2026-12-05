import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'firebase-core',
              test: /node_modules[\\/]@?firebase[\\/](app|auth|functions|storage|util)/,
            },
            {
              name: 'firebase-firestore',
              test: /node_modules[\\/]@?firebase[\\/]firestore/,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom)/,
            },
          ],
        },
      },
    },
  },
});
