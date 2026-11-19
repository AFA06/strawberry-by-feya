// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Set this to the real domain once the owner has one; it is used for absolute OG image URLs.
  site: 'https://strawberry-by-feya.vercel.app',
  trailingSlash: 'ignore',
  build: {
    inlineStylesheets: 'auto',
  },
  image: {
    // Telegram originals are up to 2560 px; nothing on the page needs more than this.
    responsiveStyles: false,
  },
});
