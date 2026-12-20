import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Clapperboard,
  Heart,
  MessageCircle,
  Music2,
  Play,
  Plus,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react'
import UserAvatar from './UserAvatar.jsx'

export default function ReelsView({
  posts = [],
  liked = [],
  onLike,
  onOpenComments,
  onShare,
  onOpenProfile,
  onCreateReel,
}) {
  const reels = posts.filter((post) => post.media_type === 'video' && post.image)
  const containerRef = useRef(null)
  const [muted, setMuted] = useState(true)
  const [pausedIds, setPausedIds] = useState([])

  useEffect(() => {
    const container = containerRef.current
    if (!container || reels.length === 0) return undefined

    const videos = container.querySelectorAll('video')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target
          if (entry.isIntersecting) {
            videos.forEach((other) => {
              if (other !== video) other.pause()
            })
            video.play().catch(() => {})
          } else {
            video.pause()
          }
        })
      },
      { root: container, threshold: 0.65 }
    )

    videos.forEach((video) => observer.observe(video))
    return () => {
      observer.disconnect()
      videos.forEach((video) => video.pause())
    }
  }, [reels.length])

  const togglePlay = (event, id) => {
    const video = event.currentTarget
    if (video.paused) {
      video.play().catch(() => {})
      setPausedIds((old) => old.filter((item) => item !== id))
    } else {
      video.pause()
      setPausedIds((old) => (old.includes(id) ? old : [...old, id]))
    }
  }

  return (
    <motion.section
      className="reels-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28 }}
    >
      <div className="reels-header">
        <div>
          <h2>Reels</h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Swipe through vertical moments
          </p>
        </div>
        <button type="button" className="btn-primary" style={{ height: 38 }} onClick={onCreateReel}>
          <Plus size={16} /> Create Reel
        </button>
      </div>

      {reels.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon"><Clapperboard size={26} /></div>
          <h3>No Reels yet</h3>
          <p>Upload a video post from Home and it will automatically stream here.</p>
          <button type="button" className="btn-primary" onClick={onCreateReel}>
            <Plus size={16} /> Upload your first Reel
          </button>
        </div>
      ) : (
        <div className="reels-feed" ref={containerRef}>
          {reels.map((post) => {
            const isLiked = liked.includes(post.id)
            const isPaused = pausedIds.includes(post.id)

            return (
              <article className="reel-card" key={post.id}>
                <video
                  className="reel-video"
                  src={post.image}
                  muted={muted}
                  playsInline
                  loop
                  preload="metadata"
                  onClick={(e) => togglePlay(e, post.id)}
                />

                <div className="reel-gradient" />

                {isPaused && (
                  <div className="reel-play-indicator">
                    <div className="reel-play-circle">
                      <Play size={28} fill="currentColor" />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="reel-sound-btn"
                  aria-label={muted ? 'Unmute reels' : 'Mute reels'}
                  onClick={() => setMuted((prev) => !prev)}
                >
                  {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>

                <div className="reel-info">
                  <button
                    type="button"
                    className="reel-creator-btn"
                    onClick={() => onOpenProfile?.(post.user_id)}
                  >
                    <UserAvatar src={post.avatar_url} name={post.name} size={34} />
                    <strong>@{post.user}</strong>
                  </button>
                  {post.caption && <p className="reel-caption">{post.caption}</p>}
                  <span className="reel-audio-tag">
                    <Music2 size={12} /> Original audio · A❤️B Vibe
                  </span>
                </div>

                <div className="reel-actions">
                  <button
                    type="button"
                    className={`reel-action-btn ${isLiked ? 'is-liked' : ''}`}
                    onClick={(e) => onLike(e, post.id)}
                  >
                    <span className="reel-action-icon">
                      <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
                    </span>
                    <span>{post.likes}</span>
                  </button>

                  <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() => onOpenComments?.(post)}
                  >
                    <span className="reel-action-icon">
                      <MessageCircle size={20} />
                    </span>
                    <span>{post.comments}</span>
                  </button>

                  <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() => onShare?.(post)}
                  >
                    <span className="reel-action-icon">
                      <Share2 size={19} />
                    </span>
                    <span>Share</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </motion.section>
  )
}
