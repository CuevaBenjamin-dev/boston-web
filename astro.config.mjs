// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { legacyCanonicalPaths, normalizePath, siteUrl } from './src/utils/seo.mjs';

// https://astro.build/config
export default defineConfig({
	site: siteUrl,
	integrations: [sitemap({
		filter: (page) => !Object.hasOwn(legacyCanonicalPaths, normalizePath(new URL(page).pathname)),
	})],
	prefetch: true,
	build: { inlineStylesheets: 'always' },
	fonts: [
		{ provider: fontProviders.google(), name: 'Montserrat', cssVariable: '--astro-font-heading', styles: ['normal'], weights: ['600 900'], subsets: ['latin'] },
		{ provider: fontProviders.google(), name: 'Inter', cssVariable: '--astro-font-body', styles: ['normal'], weights: ['300 700'], subsets: ['latin'] },
	],
	vite: {
		environments: {
			astro: { optimizeDeps: { include: ['yaml', 'picomatch'] } },
			prerender: { optimizeDeps: { include: ['yaml', 'picomatch'] } },
		},
	},
});
