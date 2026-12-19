import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode, isSsrBuild}) => {
  const env = loadEnv(mode, '.', '');
  const resolvedMapsKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_PLATFORM_KEY ||
    env.GOOGLE_MAPS_PLATFORM_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    env.GOOGLE_MAPS_API_KEY ||
    '';

  return {
    base: '/',
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GOOGLE_MAPS_PLATFORM_KEY': JSON.stringify(resolvedMapsKey),
      'import.meta.env.VITE_GOOGLE_MAPS_API_KEY': JSON.stringify(resolvedMapsKey),
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 1200,
      rollupOptions: isSsrBuild
        ? undefined
        : {
            output: {
              manualChunks(id) {
                if (!id.includes('node_modules')) return undefined;
                if (id.includes('firebase')) return 'vendor-firebase';
                if (id.includes('jspdf') || id.includes('html2canvas')) return 'vendor-pdf';
                if (
                  id.includes('recharts') ||
                  id.includes('d3-') ||
                  id.includes('react-simple-maps') ||
                  id.includes('world-atlas') ||
                  id.includes('topojson')
                ) {
                  return 'vendor-charts';
                }
                if (id.includes('motion') || id.includes('framer-motion')) return 'vendor-motion';
                if (id.includes('lucide-react')) return 'vendor-icons';
                if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
                  return 'vendor-react';
                }
                return undefined;
              },
            },
          },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

