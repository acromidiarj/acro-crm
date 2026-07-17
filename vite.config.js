import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'assets/build',
    rollupOptions: {
      input: 'src/index.jsx',
      output: {
        format: 'iife',
        entryFileNames: 'acrocrm-app.js',
        assetFileNames: 'acrocrm-app.[ext]',
      },
    },
  },
});
