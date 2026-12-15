export type SpotifyContent = { type: string; id: string; url: string; embedUrl: string }
export type SpotifySearchTrack = { id: string; name: string; artists: string; album: string; image: string | null; url: string }

/** Only canonical Spotify URLs can become iframe sources. */
export function parseSpotifyContent(input: string): SpotifyContent | null {
  const value = input.trim()
  const uri = /^spotify:(track|album|playlist|episode|show):([a-zA-Z0-9]{22})$/.exec(value)
  let type = uri?.[1], id = uri?.[2]
  if (!uri) {
    try {
      const url = new URL(value.startsWith('open.spotify.com/') ? `https://${value}` : value)
      if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com' || url.port || url.username || url.password) return null
      const path = /^\/(?:intl-[a-zA-Z-]+\/)?(?:embed\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]{22})\/?$/.exec(url.pathname)
      type = path?.[1]
      id = path?.[2]
    } catch { return null }
  }
  if (!type || !id) return null
  return { type, id, url: `https://open.spotify.com/${type}/${id}`, embedUrl: `https://open.spotify.com/embed/${type}/${id}?theme=0` }
}
