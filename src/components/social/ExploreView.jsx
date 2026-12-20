import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, Heart, Image as ImageIcon, MessageCircle, Play, Sparkles, Compass } from 'lucide-react'
import { ExploreSkeleton } from '../ui/Skeletons.jsx'
import { timeAgo } from '../../utils/formatters.js'

const FILTERS = [
  { id: 'all', label: 'All', icon: Sparkles },
  { id: 'trending', label: 'Trending', icon: Flame },
  { id: 'photos', label: 'Photos', icon: ImageIcon },
  { id: 'reels', label: 'Reels', icon: Play },
]

export default function ExploreView({ posts = [], loading, search = '', onOpenPost }) {
  const [filter, setFilter] = useState('all')

  const items = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = posts.filter((post) => {
      if (!q) return true
      return `${post.name} ${post.user} ${post.caption} ${post.location}`.toLowerCase().includes(q)
    })

    if (filter === 'photos') {
      list = list.filter((p) => p.image && p.media_type !== 'video')
    } else if (filter === 'reels') {
      list = list.filter((p) => p.image && p.media_type === 'video')
    } else if (filter === 'trending') {
      list = [...list].sort((a, b) => (b.likes * 2 + b.comments) - (a.likes * 2 + a.comments))
    }

    return list
  }, [posts, search, filter])

  return (
    <motion.section
      className="explore-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="glass-panel explore-hero">
        <div>
          <h2>Explore the Vibe</h2>
          <p>Discover trending photography, reels, and moments from the community.</p>
        </div>

        <div className="filter-pills" role="tablist" aria-label="Explore filters">
          {FILTERS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filter === id}
              className={`filter-pill ${filter === id ? 'active' : ''}`}
              onClick={() => setFilter(id)}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <ExploreSkeleton count={9} />
      ) : items.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon"><Compass size={26} /></div>
          <h3>Nothing matches yet</h3>
          <p>Try a different filter or search term to discover more community moments.</p>
        </div>
      ) : (
        <div className="explore-masonry">
          {items.map((post, idx) => (
            <motion.button
              type="button"
              key={post.id}
              className="explore-tile"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.03, 0.36), duration: 0.32 }}
              onClick={() => onOpenPost?.(post)}
            >
              {!post.image ? (
                <div className="explore-tile-text">
                  <p>{post.caption}</p>
                  <small style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                    @{post.user} · {timeAgo(post.created_at)}
                  </small>
                </div>
              ) : post.media_type === 'video' ? (
                <>
                  <video src={post.image} muted playsInline preload="metadata" />
                  <span className="explore-tile-video-badge" aria-label="Video Reel">
                    <Play size={14} fill="currentColor" />
                  </span>
                </>
              ) : (
                <img src={post.image} alt={post.caption || 'Explore item'} loading="lazy" />
              )}

              <div className="explore-tile-overlay">
                <div className="explore-overlay-stats">
                  <span><Heart size={15} fill="currentColor" /> {post.likes}</span>
                  <span><MessageCircle size={15} fill="currentColor" /> {post.comments}</span>
                </div>
                <small style={{ fontSize: 12, opacity: 0.9 }}>@{post.user}</small>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </motion.section>
  )
}
