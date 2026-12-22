import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base so GitHub Pages subpath hosting and local preview both work seamlessly
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    globals: true,
  },
});
