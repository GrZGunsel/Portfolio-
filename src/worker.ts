import { searchSpotify, type SpotifyEnv } from './server/spotify'

type Env = SpotifyEnv & { ASSETS: { fetch(request: Request): Promise<Response> } }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === '/api/spotify/search') return searchSpotify(request, env)
    return env.ASSETS.fetch(request)
  },
}
