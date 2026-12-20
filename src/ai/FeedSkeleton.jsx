import { memo } from 'react'

// Shimmering placeholder cards shown while the feed loads.
function FeedSkeleton({ count = 3 }) {
  return (
    <div className="ai-skeleton-list" role="status" aria-label="Loading your feed">
      {Array.from({ length: count }, (_, i) => (
        <div className="ai-skeleton-card" key={i}>
          <div className="ai-skel-row">
            <span className="ai-skel ai-skel-avatar" />
            <span className="ai-skel-col">
              <span className="ai-skel ai-skel-line w40" />
              <span className="ai-skel ai-skel-line w25" />
            </span>
          </div>
          <span className="ai-skel ai-skel-line w90" />
          <span className="ai-skel ai-skel-media" />
        </div>
      ))}
    </div>
  )
}

export default memo(FeedSkeleton)
