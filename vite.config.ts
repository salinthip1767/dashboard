import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Increase the warning limit to 1000kB (1MB) to accommodate heavy libraries
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          // Split React core
          'vendor-react': ['react', 'react-dom'],
          // Split Recharts (usually the largest dependency)
          'vendor-charts': ['recharts'],
          // Split AI SDK
          'vendor-genai': ['@google/genai'],
          // Split Icons
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});