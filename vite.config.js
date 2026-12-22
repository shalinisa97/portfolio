import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function renameDevHtmlToIndex() {
  return {
    name: 'rename-dev-html-to-index',
    enforce: 'post',
    generateBundle(_options, bundle) {
      if (bundle['index.dev.html']) {
        bundle['index.dev.html'].fileName = 'index.html';
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), renameDevHtmlToIndex()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: 'index.dev.html',
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
