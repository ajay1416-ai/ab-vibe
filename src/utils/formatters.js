// Shared formatting & utility helpers for A❤️B Vibe

export function formatPost(post, person) {
  return {
    id: post.id,
    user_id: post.user_id,
    user: person?.username || 'friend',
    name: person?.full_name || person?.username || 'Community member',
    avatar: initials(person?.full_name || person?.username || 'CM'),
    avatar_url: person?.avatar_url || null,
    location: post.location || '',
    image: post.image_url || '',
    media_type: post.media_type || (post.image_url ? 'image' : null),
    caption: post.caption || '',
    likes: post.likes_count || 0,
    comments: post.comments_count || 0,
    created_at: post.created_at,
  }
}

export function initials(value = '') {
  return (
    value
      .trim()
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || '♡'
  )
}

export function firstName(value = '') {
  return value.trim().split(/\s+/)[0] || 'friend'
}

export function timeAgo(value) {
  const diffMs = Math.max(0, Date.now() - new Date(value || Date.now()).getTime())
  const minutes = Math.floor(diffMs / 60000)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  if (minutes < 10080) return `${Math.floor(minutes / 1440)}d ago`
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function formatClock(value) {
  if (!value) return ''
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function getUserDisplayFallback(user) {
  const metaName = user?.user_metadata?.full_name || ''
  const metaUser = user?.user_metadata?.username || ''
  const emailPrefix = (user?.email || '').split('@')[0] || 'member'
  return {
    full_name: metaName || metaUser || emailPrefix,
    username: metaUser || emailPrefix,
  }
}

export async function shareItem({ title = 'A❤️B Vibe', text = 'Check this out on A❤️B Vibe!', url = window.location.href }) {
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url })
      return { ok: true, method: 'share' }
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url)
      return { ok: true, method: 'clipboard' }
    }
    return { ok: false, error: 'Share not supported' }
  } catch (error) {
    if (error?.name === 'AbortError') return { ok: true, method: 'cancelled' }
    return { ok: false, error: error?.message || 'Could not share' }
  }
}

export function canUseWebGL() {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}
