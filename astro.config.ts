import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  output: 'static',
  // GitHub Pages serves the site from /DailyPan. Everywhere else it sits at the root.
  base: process.env['BASE_PATH'] || '/',
  devToolbar: { enabled: false }, // It covers the bottom buttons on phone sizes.
  vite: { plugins: [tailwindcss()] },
  // Self-hosted; Astro generates metric-matched fallbacks so text doesn't shift.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Source Serif 4',
      cssVariable: '--font-source-serif',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          {
            src: ['./node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-normal.woff2'],
            weight: '200 900',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Source Sans 3',
      cssVariable: '--font-source-sans',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2'],
            weight: '200 900',
            style: 'normal',
          },
        ],
      },
    },
  ],
});
