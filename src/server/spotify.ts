export type SpotifyEnv = { SPOTIFY_CLIENT_ID?: string; SPOTIFY_CLIENT_SECRET?: string }

let tokenCache: { clientId: string; token: string; expires: number } | null = null

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...extraHeaders } })
}

async function accessToken(env: Required<SpotifyEnv>) {
  if (tokenCache?.clientId === env.SPOTIFY_CLIENT_ID && tokenCache.expires > Date.now()) return tokenCache.token
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error('Spotify authentication failed')
  const data = await response.json() as { access_token?: unknown; expires_in?: unknown }
  if (typeof data.access_token !== 'string' || typeof data.expires_in !== 'number') throw new Error('Invalid token response')
  tokenCache = { clientId: env.SPOTIFY_CLIENT_ID, token: data.access_token, expires: Date.now() + Math.max(0, data.expires_in - 60) * 1000 }
  return data.access_token
}

type SpotifyTrack = {
  id?: string; name?: string; artists?: { name?: string }[];
  album?: { name?: string; images?: { url?: string }[] };
}

export async function searchSpotify(request: Request, env: SpotifyEnv): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET' })
  const query = new URL(request.url).searchParams.get('q')?.trim() ?? ''
  if (query.length < 2 || query.length > 120) return json({ error: 'Search with 2–120 characters.' }, 400)
  if (!env.SPOTIFY_CLIENT_ID || !env.SPOTIFY_CLIENT_SECRET) return json({ code: 'SPOTIFY_NOT_CONFIGURED', error: 'Song search is not available yet. You can paste a Spotify link instead.' }, 503)
  const credentials = { SPOTIFY_CLIENT_ID: env.SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET: env.SPOTIFY_CLIENT_SECRET }
  try {
    const url = new URL('https://api.spotify.com/v1/search')
    const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? 'NP'
    const market = /^[A-Z]{2}$/.test(country) ? country : 'NP'
    url.search = new URLSearchParams({ q: query, type: 'track', limit: '10', market }).toString()
    const search = async (token: string) => fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10000) })
    let response = await search(await accessToken(credentials))
    if (response.status === 401) {
      tokenCache = null
      response = await search(await accessToken(credentials))
    }
    if (response.status === 429) {
      const retryAfter = Math.max(1, Math.min(3600, Number(response.headers.get('Retry-After')) || 30))
      return json({ error: 'Spotify is busy. Please try again shortly.' }, 429, { 'Retry-After': String(retryAfter) })
    }
    if (!response.ok) return json({ error: 'Spotify search is temporarily unavailable.' }, 502)
    const data = await response.json() as { tracks?: { items?: (SpotifyTrack | null)[] } }
    const tracks = (data.tracks?.items ?? []).filter((track): track is SpotifyTrack & { id: string; name: string } => Boolean(track && typeof track.id === 'string' && /^[a-zA-Z0-9]{22}$/.test(track.id) && typeof track.name === 'string')).map(track => {
      const image = track.album?.images?.at(-1)?.url
      return {
        id: track.id,
        name: track.name,
        artists: track.artists?.map(artist => artist.name).filter(Boolean).join(', ') ?? '',
        album: track.album?.name ?? '',
        image: image?.startsWith('https://i.scdn.co/') ? image : null,
        url: `https://open.spotify.com/track/${track.id}`,
      }
    })
    return json({ tracks })
  } catch {
    return json({ error: 'Couldn’t reach Spotify. Please try again.' }, 502)
  }
}
