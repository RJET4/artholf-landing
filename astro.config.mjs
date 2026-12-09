import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://work.artholfstudios.com',
  server: { port: 4321 },
  devToolbar: { enabled: false },
  // Prepare the 3D and animation libraries up front, so the lazily loaded
  // orbit never hits a stale dev cache and falls back to static circles.
  vite: { optimizeDeps: { include: ['three', 'gsap', 'gsap/ScrollTrigger', 'lenis'] } },
});
