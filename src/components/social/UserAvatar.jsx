import { memo } from 'react'
import { initials } from '../../utils/formatters.js'

function UserAvatar({
  src,
  name = '',
  size = 42,
  online = false,
  showPresence = false,
  className = '',
}) {
  const fontSize = Math.max(11, Math.round(size * 0.34))

  const core = (
    <span
      className={`user-avatar ${className}`}
      style={{ width: size, height: size, fontSize }}
    >
      {src ? (
        <img src={src} alt={name || 'User avatar'} loading="lazy" />
      ) : (
        initials(name)
      )}
    </span>
  )

  if (!showPresence) return core

  return (
    <span className="user-avatar-wrap" style={{ width: size, height: size }}>
      {core}
      <span
        className={`presence-dot ${online ? '' : 'offline'}`}
        aria-label={online ? 'Online' : 'Offline'}
      />
    </span>
  )
}

export default memo(UserAvatar)
