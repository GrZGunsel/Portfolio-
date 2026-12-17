import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { searchSpotify, type SpotifyEnv } from './src/server/spotify'
import projectsData from './src/data/projects.json'

function spotifySearchApi(): Plugin {
  return {
    name: 'portfolio-spotify-search',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (url.pathname !== '/api/spotify/search') return next()
        const env: SpotifyEnv = { ...loadEnv(server.config.mode, server.config.envDir, 'SPOTIFY_') }
        try {
          for (const line of readFileSync(`${server.config.envDir}/.dev.vars`, 'utf8').split(/\r?\n/)) {
            const match = /^\s*(SPOTIFY_CLIENT_ID|SPOTIFY_CLIENT_SECRET)\s*=\s*(.*?)\s*$/.exec(line)
            if (match) env[match[1] as keyof SpotifyEnv] = match[2].replace(/^(['"])(.*)\1$/, '$2')
          }
        } catch { /* Credentials can also come from .env.local or the shell. */ }
        env.SPOTIFY_CLIENT_ID ||= process.env.SPOTIFY_CLIENT_ID
        env.SPOTIFY_CLIENT_SECRET ||= process.env.SPOTIFY_CLIENT_SECRET
        try {
          const response = await searchSpotify(new Request(url, { method: req.method ?? 'GET' }), env)
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(await response.text())
        } catch { res.statusCode = 500; res.end('{"error":"Spotify search is unavailable."}') }
      })
    },
  }
}

function searchMetadata(siteUrl: string | undefined): Plugin {
  // Set SITE_URL to the public production origin. Preview builds can omit it.
  const home = siteUrl ? new URL(siteUrl) : undefined
  if (home && (home.protocol !== 'https:' || home.href !== `${home.origin}/`)) {
    throw new Error('SITE_URL must be the public HTTPS origin, without a path or query.')
  }
  const archive = home ? new URL('/projects/', home) : undefined

  return {
    name: 'portfolio-search-metadata',
    apply: 'build',
    transformIndexHtml(html, { path }) {
      // Project pages get their own metadata from projectPages().
      if (!home || path.startsWith('/work/')) return []
      // A 1200×630 share card: the size link previews (LinkedIn, X, Slack, iMessage) show as a large image.
      const card = new URL('/assets/og-card.jpg', home).href
      const cardAlt = 'Kshitiz Moktan Tamang, Senior UI/UX Designer and Lecturer in Lalitpur, Nepal'
      const image = [
        { tag: 'meta', attrs: { property: 'og:image', content: card } },
        { tag: 'meta', attrs: { property: 'og:image:type', content: 'image/jpeg' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: cardAlt } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: card } },
        { tag: 'meta', attrs: { name: 'twitter:image:alt', content: cardAlt } },
      ]
      if (path === '/projects/index.html' && archive) {
        const ldPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/
        const match = html.match(ldPattern)
        const updatedHtml = match
          ? html.replace(ldPattern, (_m, open: string, body: string, close: string) => {
              const ld = JSON.parse(body)
              ld.url = archive.href
              ld.author = { '@type': 'Person', '@id': `${home.href}#kshitiz-moktan-tamang`, name: 'Kshitiz Moktan Tamang' }
              return `${open}${JSON.stringify(ld)}${close}`
            })
          : html
        return {
          html: updatedHtml,
          tags: [
            { tag: 'link', attrs: { rel: 'canonical', href: archive.href } },
            { tag: 'meta', attrs: { property: 'og:url', content: archive.href } },
            ...image,
          ],
        }
      }

      // Give the homepage's JSON-LD absolute URLs so the Person entity resolves to this site.
      const ldPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/
      const match = html.match(ldPattern)
      if (!match) throw new Error('index.html is missing its JSON-LD block.')
      const ld = JSON.parse(match[2])
      ld.url = home.href
      ld.mainEntity = { ...ld.mainEntity, '@id': `${home.href}#kshitiz-moktan-tamang`, url: home.href, image: new URL('/assets/nav-clay-avatar.jpg', home).href }
      return {
        html: html.replace(ldPattern, (_m, open: string, _body: string, close: string) => `${open}${JSON.stringify(ld)}${close}`),
        tags: [
          { tag: 'link', attrs: { rel: 'canonical', href: home.href } },
          { tag: 'meta', attrs: { property: 'og:url', content: home.href } },
          ...image,
        ],
      }
    },
    generateBundle() {
      const sitemap = home ? `Sitemap: ${new URL('/sitemap.xml', home).href}\n` : ''
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${sitemap}` })
      if (home && archive) {
        const lastmod = new Date().toISOString().slice(0, 10)
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${home.href}</loc><lastmod>${lastmod}</lastmod></url>\n  <url><loc>${archive.href}</loc><lastmod>${lastmod}</lastmod></url>\n${projectsData.projects.map(p => `  <url><loc>${new URL(`/work/${p.id}/`, home).href}</loc><lastmod>${lastmod}</lastmod></url>\n`).join('')}</urlset>\n`,
        })
      }
    },
  }
}

type ProjectMeta = { id: string; name: string; category: string; description: string; preview: string; video?: { poster?: string } }

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/**
 * One static page per project: the built work/index.html is copied to work/<id>/index.html with that
 * project's title, description and share image, so every /work/<id>/ URL is a real page with its own
 * metadata. In dev, /work/<id>/ is served by work/index.html and the page reads the id from the URL.
 */
function projectPages(siteUrl: string | undefined): Plugin {
  const projects = projectsData.projects as ProjectMeta[]
  const home = siteUrl ? new URL(siteUrl) : undefined
  const pageFor = (template: string, project: ProjectMeta) => {
    const title = escapeAttr(`${project.name} | Kshitiz Moktan Tamang`)
    const description = escapeAttr(`${project.name} (${project.category}): ${project.description}`)
    let html = template
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")/g, `$1${description}$2`)
      .replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*(")/g, `$1${title}$2`)
    if (home) {
      const url = new URL(`/work/${project.id}/`, home).href
      const image = new URL(project.video?.poster ?? project.preview, home).href
      html = html.replace('</head>', `    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n    <meta property="og:image" content="${image}" />\n    <meta name="twitter:image" content="${image}" />\n  </head>`)
    }
    return html
  }
  return {
    name: 'portfolio-project-pages',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (/^\/work\/[^/]+\/?$/.test(url.pathname) && !url.pathname.endsWith('.html')) req.url = `/work/index.html${url.search}`
        next()
      })
    },
    writeBundle(options) {
      const outDir = options.dir ?? 'dist'
      const templatePath = `${outDir}/work/index.html`
      if (!existsSync(templatePath)) return
      const source = readFileSync(templatePath, 'utf8')
      for (const project of projects) {
        mkdirSync(`${outDir}/work/${project.id}`, { recursive: true })
        writeFileSync(`${outDir}/work/${project.id}/index.html`, pageFor(source, project))
      }
      // /work/ itself has no project; send it to the archive instead of an empty page.
      writeFileSync(templatePath, '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/projects/"><link rel="canonical" href="/projects/"><title>All projects</title><a href="/projects/">All projects</a>')
    },
  }
}

export default defineConfig(({ command, mode }) => ({
  plugins: [react(), tailwindcss(), spotifySearchApi(), searchMetadata(command === 'build' ? loadEnv(mode, '.', 'SITE_URL').SITE_URL : undefined), projectPages(command === 'build' ? loadEnv(mode, '.', 'SITE_URL').SITE_URL : undefined)],
  build: {
    rollupOptions: {
      input: { portfolio: 'index.html', projects: 'projects/index.html', work: 'work/index.html' },
      output: {
        // Libraries change far less often than the site, so they get their own files: browsers keep them cached
        // across deploys and download them in parallel with the site code.
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'motion'
          if (/node_modules\/(radix-ui|@radix-ui)\//.test(id)) return 'radix'
        },
      },
    },
  },
  resolve: {
    alias: { '@': decodeURIComponent(new URL('./src', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1') },
  },
}))
