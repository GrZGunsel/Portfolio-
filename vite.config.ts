import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function searchMetadata(siteUrl: string | undefined): Plugin {
  // Set SITE_URL to the public production origin. Preview builds can omit it.
  const home = siteUrl ? new URL(siteUrl) : undefined
  if (home && (home.protocol !== 'https:' || home.href !== `${home.origin}/`)) {
    throw new Error('SITE_URL must be the public HTTPS origin, without a path or query.')
  }

  return {
    name: 'portfolio-search-metadata',
    apply: 'build',
    transformIndexHtml() {
      if (!home) return []

      return [
        { tag: 'link', attrs: { rel: 'canonical', href: home.href } },
        { tag: 'meta', attrs: { property: 'og:url', content: home.href } },
        { tag: 'meta', attrs: { property: 'og:image', content: new URL('/assets/nav-clay-avatar.jpg', home).href } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'Clay portrait of Kshitiz Moktan Tamang' } },
      ]
    },
    generateBundle() {
      const sitemap = home ? `Sitemap: ${new URL('/sitemap.xml', home).href}\n` : ''
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${sitemap}` })
      if (home) {
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${home.href}</loc></url>\n</urlset>\n`,
        })
      }
    },
  }
}

export default defineConfig(({ command, mode }) => ({
  plugins: [react(), tailwindcss(), searchMetadata(command === 'build' ? loadEnv(mode, '.', 'SITE_URL').SITE_URL : undefined)],
  resolve: {
    alias: { '@': decodeURIComponent(new URL('./src', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1') },
  },
}))
