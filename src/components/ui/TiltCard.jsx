import { useRef } from 'react'
import { prefersReducedMotion } from '../../ai/motion.js'

/**
 * Glassmorphic card with subtle 3D hover perspective tilt and pointer-following
 * ambient spotlight border sheen.
 */
export default function TiltCard({
  children,
  className = '',
  maxTilt = 4,
  as: Tag = 'div',
  spotlight = true,
  ...rest
}) {
  const ref = useRef(null)

  const handleMove = (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return
    if (prefersReducedMotion()) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const px = x / rect.width - 0.5
    const py = y / rect.height - 0.5

    if (spotlight) {
      el.style.setProperty('--mx', `${x.toFixed(0)}px`)
      el.style.setProperty('--my', `${y.toFixed(0)}px`)
    }
    if (maxTilt > 0) {
      el.style.setProperty('--tilt-x', `${(-py * maxTilt).toFixed(2)}deg`)
      el.style.setProperty('--tilt-y', `${(px * maxTilt).toFixed(2)}deg`)
    }
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
  }

  return (
    <Tag
      ref={ref}
      className={`tilt-card ${spotlight ? 'has-spotlight' : ''} ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {children}
    </Tag>
  )
}
