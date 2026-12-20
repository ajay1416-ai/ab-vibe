import { memo } from 'react'

export const FeedSkeleton = memo(function FeedSkeleton({ count = 3 }) {
  return (
    <div className="skeleton-stack" role="status" aria-label="Loading posts">
      {Array.from({ length: count }, (_, i) => (
        <div className="skeleton-card glass-panel" key={i}>
          <div className="skel-row">
            <span className="skel skel-circle" />
            <div className="skel-col">
              <span className="skel skel-line w40" />
              <span className="skel skel-line w24" />
            </div>
          </div>
          <span className="skel skel-line w85" />
          <span className="skel skel-line w55" />
          <span className="skel skel-media" />
        </div>
      ))}
    </div>
  )
})

export const ExploreSkeleton = memo(function ExploreSkeleton({ count = 9 }) {
  return (
    <div className="explore-masonry" role="status" aria-label="Loading explore gallery">
      {Array.from({ length: count }, (_, i) => (
        <div
          className="skel skel-tile"
          style={{ height: i % 3 === 0 ? 320 : i % 2 === 0 ? 240 : 280 }}
          key={i}
        />
      ))}
    </div>
  )
})

export const ProfileSkeleton = memo(function ProfileSkeleton() {
  return (
    <div className="profile-skeleton" role="status" aria-label="Loading profile">
      <div className="skel skel-cover" />
      <div className="profile-skel-body">
        <span className="skel skel-circle lg" />
        <div className="skel-col wide">
          <span className="skel skel-line w40" />
          <span className="skel skel-line w24" />
          <span className="skel skel-line w65" />
        </div>
      </div>
      <div className="profile-skel-grid">
        {Array.from({ length: 6 }, (_, i) => (
          <span className="skel skel-square" key={i} />
        ))}
      </div>
    </div>
  )
})
