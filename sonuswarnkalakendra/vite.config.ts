import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Creates robots.txt and sitemap.xml with the live domain at build time
function seoFiles(siteUrl: string): Plugin {
  return {
    name: 'seo-files',
    generateBundle() {
      const valid = siteUrl.startsWith('https://') && !siteUrl.includes('your-production-domain');
      const robots = ['User-agent: *', 'Allow: /', 'Disallow: /admin'];
      if (valid) {
        const urls = ['/', '/products', '/gold-silver-rate']
          .map((path) => `<url><loc>${siteUrl}${path}</loc></url>`)
          .join('');
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
        });
        robots.push(`Sitemap: ${siteUrl}/sitemap.xml`);
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    seoFiles((loadEnv(mode, '.', 'VITE_').VITE_SITE_URL || '').replace(/\/+$/, '')),
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@supabase')) {
            return 'supabase';
          }
          if (id.includes('node_modules/react') || id.includes('react-router')) {
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
}));
