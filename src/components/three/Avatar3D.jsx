import { memo, useRef } from 'react'
import { prefersReducedMotion } from '../../ai/motion.js'
import { initials } from '../../utils/formatters.js'

/**
 * 3D perspective-tilt avatar presentation with orbiting holographic rings,
 * depth specular highlight, and live online indicator.
 */
function Avatar3D({
  src,
  name = 'AB',
  size = 132,
  online = false,
  interactive = true,
  className = '',
  onClick,
  badge,
}) {
  const wrapRef = useRef(null)

  const handleMove = (event) => {
    if (!interactive || prefersReducedMotion() || event.pointerType !== 'mouse') return
    const el = wrapRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    el.style.setProperty('--rx', `${(-py * 22).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${(px * 22).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${((px + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${((py + 0.5) * 100).toFixed(1)}%`)
  }

  const handleLeave = () => {
    const el = wrapRef.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }

  return (
    <div
      ref={wrapRef}
      className={`avatar-3d ${interactive ? 'is-interactive' : ''} ${className}`}
      style={{ width: size, height: size, '--av-size': `${size}px` }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick(e) : undefined}
    >
      <div className="avatar-3d-stage">
        <span className="avatar-3d-orbit orbit-1" aria-hidden="true" />
        <span className="avatar-3d-orbit orbit-2" aria-hidden="true" />
        <div className="avatar-3d-ring">
          <div className="avatar-3d-core">
            {src ? (
              <img src={src} alt={name} />
            ) : (
              <span className="avatar-3d-initials">{initials(name)}</span>
            )}
            <span className="avatar-3d-gloss" aria-hidden="true" />
          </div>
        </div>
        {online && <span className="avatar-3d-online" title="Online now" />}
        {badge}
      </div>
    </div>
  )
}

export default memo(Avatar3D)
