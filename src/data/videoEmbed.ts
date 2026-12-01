// Parses a pasted video link or raw embed code into a safe embeddable iframe.
// Supports Facebook (reels/videos/watch), Instagram (reels/posts) and YouTube.

export type VideoEmbed = {
  src: string
  vertical: boolean
  provider: 'facebook' | 'instagram' | 'youtube'
  ratio?: number
  width?: number
}

const ALLOWED_HOSTS = [
  'www.facebook.com',
  'facebook.com',
  'www.instagram.com',
  'instagram.com',
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'youtu.be',
]

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return ''
  }
}

function facebookEmbed(pageUrl: string): VideoEmbed | null {
  const host = hostOf(pageUrl)
  if (!host.endsWith('facebook.com')) return null
  const src = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(pageUrl)}&show_text=false&width=560`
  const vertical = /\/reel\//i.test(pageUrl)
  return { src, vertical, provider: 'facebook' }
}

function instagramEmbed(pageUrl: string): VideoEmbed | null {
  const host = hostOf(pageUrl)
  if (!host.endsWith('instagram.com')) return null
  const match = pageUrl.match(/instagram\.com\/(reel|reels|p|tv)\/([\w-]+)/i)
  if (!match) return null
  return {
    src: `https://www.instagram.com/${match[1].replace('reels', 'reel')}/${match[2]}/embed`,
    vertical: true,
    provider: 'instagram',
  }
}

function youtubeEmbed(pageUrl: string): VideoEmbed | null {
  const host = hostOf(pageUrl)
  let id = ''
  if (host === 'youtu.be') {
    id = pageUrl.split('youtu.be/')[1]?.split(/[?&/]/)[0] ?? ''
  } else if (host.endsWith('youtube.com')) {
    try {
      const u = new URL(pageUrl)
      id = u.searchParams.get('v') ?? ''
      if (!id) {
        const m = u.pathname.match(/\/(embed|shorts|live)\/([\w-]+)/)
        if (m) id = m[2]
      }
    } catch {
      return null
    }
  } else {
    return null
  }
  if (!id) return null
  const vertical = /\/shorts\//.test(pageUrl)
  return {
    src: `https://www.youtube-nocookie.com/embed/${id}`,
    vertical,
    provider: 'youtube',
  }
}

export function parseVideoEmbed(input: string | undefined): VideoEmbed | null {
  if (!input) return null
  const value = input.trim()
  if (!value) return null

  // Raw embed code: trust only whitelisted iframe sources.
  const iframe = value.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i)
  if (iframe) {
    const src = iframe[1].replace(/&amp;/g, '&')
    if (!ALLOWED_HOSTS.includes(hostOf(src))) return null
    let decoded = src
    try {
      decoded = decodeURIComponent(src)
    } catch {
      // keep encoded
    }
    const vertical = (/instagram\.com/.test(decoded) || /\/reel[\/?]/i.test(decoded)) && !/youtube/.test(decoded)
    const wAttr = value.match(/<iframe[^>]*\swidth=["']?(\d+)/i)
    const hAttr = value.match(/<iframe[^>]*\sheight=["']?(\d+)/i)
    const ratio = wAttr && hAttr && Number(hAttr[1]) > 0 ? Number(wAttr[1]) / Number(hAttr[1]) : undefined
    const provider = src.includes('facebook.com')
      ? 'facebook'
      : src.includes('instagram.com')
        ? 'instagram'
        : 'youtube'
    return { src, vertical, provider, ratio, width: wAttr ? Number(wAttr[1]) : undefined }
  }

  if (!/^https?:\/\//i.test(value)) return null
  return facebookEmbed(value) ?? instagramEmbed(value) ?? youtubeEmbed(value)
}
