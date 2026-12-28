// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Primary production origin for canonical links, structured data, sitemap and OG images.
  site: 'https://strawberrybyfeya.uz',
  trailingSlash: 'ignore',
  build: {
    inlineStylesheets: 'auto',
  },
  image: {
    // Telegram originals are up to 2560 px; nothing on the page needs more than this.
    responsiveStyles: false,
  },
});
