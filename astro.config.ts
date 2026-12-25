import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false }, // It covers the bottom buttons on phone sizes.
  vite: { plugins: [tailwindcss()] },
  fonts: [
    {
      // Self-hosted; Astro generates a metric-matched fallback so text doesn't shift.
      provider: fontProviders.local(),
      name: 'Libre Franklin',
      cssVariable: '--font-franklin',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: [
              './node_modules/@fontsource-variable/libre-franklin/files/libre-franklin-latin-wght-normal.woff2',
            ],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
  ],
});
