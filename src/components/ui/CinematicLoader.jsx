import { motion } from 'framer-motion'

export default function CinematicLoader({ message = 'Entering your universe…' }) {
  return (
    <div className="cinematic-loader" role="status" aria-live="polite">
      <div className="loader-aurora" aria-hidden="true">
        <span className="loader-blob b1" />
        <span className="loader-blob b2" />
        <span className="loader-blob b3" />
      </div>

      <motion.div
        className="loader-stage"
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="loader-orbit-wrap" aria-hidden="true">
          <span className="loader-ring r1" />
          <span className="loader-ring r2" />
          <span className="loader-ring r3" />
          <div className="loader-emblem">
            <span className="brand-mark-lg">
              a<span className="heart-pulse">♥</span>b
            </span>
          </div>
        </div>

        <motion.div
          className="loader-title"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.45 }}
        >
          vibe<span className="dot">.</span>
        </motion.div>

        <div className="loader-bar" aria-hidden="true">
          <span className="loader-bar-fill" />
        </div>

        <p className="loader-msg">{message}</p>
      </motion.div>
    </div>
  )
}
