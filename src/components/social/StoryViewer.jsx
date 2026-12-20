import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import UserAvatar from './UserAvatar.jsx'
import { timeAgo } from '../../utils/formatters.js'

export default function StoryViewer({ story, stories = [], onNavigate, onClose }) {
  const otherStories = stories.filter((s) => !s.own)
  const index = otherStories.findIndex((s) => s.id === story?.id)
  const hasPrev = index > 0
  const hasNext = index >= 0 && index < otherStories.length - 1

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && hasPrev) onNavigate(-1)
      if (e.key === 'ArrowRight' && hasNext) onNavigate(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hasPrev, hasNext, onClose, onNavigate])

  if (!story) return null

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="story-viewer-box"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="story-progress-track">
          <motion.div
            key={story.id}
            className="story-progress-fill"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: story.media_type === 'video' ? 15 : 6, ease: 'linear' }}
          />
        </div>

        <div className="story-viewer-head">
          <div className="story-viewer-user">
            <UserAvatar src={story.avatar_url} name={story.name} size={36} />
            <div>
              <strong>{story.name}</strong>
              <small>@{story.username} · {timeAgo(story.created_at)}</small>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon"
            style={{ background: 'rgba(8,8,18,0.65)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={onClose}
            aria-label="Close story"
          >
            <X size={18} />
          </button>
        </div>

        {hasPrev && (
          <button
            type="button"
            className="story-nav-btn prev"
            onClick={() => onNavigate(-1)}
            aria-label="Previous story"
          >
            <ChevronLeft size={20} />
          </button>
        )}

        {hasNext && (
          <button
            type="button"
            className="story-nav-btn next"
            onClick={() => onNavigate(1)}
            aria-label="Next story"
          >
            <ChevronRight size={20} />
          </button>
        )}

        {story.media_type === 'video' ? (
          <video
            key={story.id}
            className="story-viewer-media"
            src={story.media_url}
            controls
            autoPlay
            playsInline
          />
        ) : (
          <img
            key={story.id}
            className="story-viewer-media"
            src={story.media_url}
            alt={`${story.name}'s story`}
          />
        )}
      </motion.div>
    </motion.div>
  )
}
