import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import PostCard from './PostCard.jsx'

export default function PostModal({
  post,
  onClose,
  ...postCardProps
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!post) return null

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="glass-panel-strong post-modal-card"
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="btn-icon post-modal-close"
          onClick={onClose}
          aria-label="Close post view"
        >
          <X size={18} />
        </button>

        <PostCard post={post} {...postCardProps} />
      </motion.div>
    </motion.div>
  )
}
