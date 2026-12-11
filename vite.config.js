import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Serves (dev) and emits (build) the MediaPipe Hands engine + model files from
// node_modules, so hand tracking works with no third-party CDN.
function mediapipeHandsAssets() {
  const dir = resolve('node_modules/@mediapipe/hands');
  const list = () => (existsSync(dir) ? readdirSync(dir).filter((f) => !/\.(d\.ts|md|json)$/i.test(f)) : []);
  const typeOf = (f) => (f.endsWith('.wasm') ? 'application/wasm' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream');
  return {
    name: 'mediapipe-hands-assets',
    configureServer(server) {
      server.middlewares.use('/mediapipe/hands/', (req, res, next) => {
        const name = decodeURIComponent((req.url || '').split('?')[0].replace(/^\//, ''));
        if (!list().includes(name)) return next();
        res.setHeader('Content-Type', typeOf(name));
        res.end(readFileSync(join(dir, name)));
      });
    },
    generateBundle() {
      for (const f of list()) this.emitFile({ type: 'asset', fileName: `mediapipe/hands/${f}`, source: readFileSync(join(dir, f)) });
    },
  };
}

// Emits sw.js from sw-template.js with the list of core files to precache.
// Heavy studio files (Three.js, MediaPipe) are cached the first time the studio opens.
function serviceWorker() {
  return {
    name: 'xmas-service-worker',
    generateBundle(_, bundle) {
      const heavy = /(^|\/)(Studio|three)-|^mediapipe\//i;
      const files = Object.keys(bundle).filter((f) => !heavy.test(f) && !f.endsWith('.map'));
      const extra = ['/', '/index.html', '/offline.html', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png'];
      const precache = [...new Set([...extra, ...files.map((f) => '/' + f)])];
      const version = Date.now().toString(36);
      const src = readFileSync(resolve('sw-template.js'), 'utf8')
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(precache));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
    },
  };
}

export default defineConfig({
  plugins: [react(), mediapipeHandsAssets(), serviceWorker()],
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
        },
      },
    },
  },
});
