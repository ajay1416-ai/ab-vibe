import { memo, useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './motion.js'

// Counts smoothly to a new value (likes, followers, posts...).
function AnimatedNumber({ value, duration = 650 }) {
  const target = Number(value) || 0
  const [reduced] = useState(prefersReducedMotion)
  const [display, setDisplay] = useState(target)
  const shownRef = useRef(target)

  useEffect(() => {
    if (reduced) return undefined

    const from = shownRef.current
    if (from === target) return undefined

    let frame = 0
    const startedAt = performance.now()

    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(from + (target - from) * eased)
      shownRef.current = next
      setDisplay(next)
      if (progress < 1) frame = window.requestAnimationFrame(tick)
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [target, duration, reduced])

  return <>{reduced ? target : display}</>
}

export default memo(AnimatedNumber)
