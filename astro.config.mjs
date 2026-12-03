// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
    site: 'https://emiigarr.github.io',
    integrations: [mdx(), sitemap(), react()],
    fonts: [
        {
            // Display/headline voice — warm, soft-serif with real character
            // (its "wonk" optical-size axis leans slightly hand-drawn at
            // large sizes), standing in for the bingata direction's brush
            // quality without costuming as literal calligraphy.
            provider: fontProviders.google(),
            name: 'Fraunces',
            cssVariable: '--font-display',
            fallbacks: ['Georgia', 'serif'],
        },
        {
            // Body/data workhorse — legible at density for the site's real
            // information (stats, findings, project descriptions).
            provider: fontProviders.google(),
            name: 'Inter',
            cssVariable: '--font-body',
            fallbacks: ['system-ui', 'sans-serif'],
        },
    ],
});