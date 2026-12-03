import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function cloudflareSpa404Plugin() {
  return {
    name: 'cloudflare-spa-404',
    closeBundle() {
      const distIndex = resolve('dist', 'index.html');
      const dist404 = resolve('dist', '404.html');
      if (existsSync(distIndex)) {
        copyFileSync(distIndex, dist404);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), cloudflareSpa404Plugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/react-dom') ||
            id.includes('node_modules/lenis')
          ) {
            return 'vendor-react';
          }
        },
      },
    },
  },
});
