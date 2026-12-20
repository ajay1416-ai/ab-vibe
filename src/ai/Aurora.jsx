import { memo } from 'react'

// Slow, blurred colour blobs that drift behind the whole app.
function Aurora() {
  return (
    <div className="ai-aurora" aria-hidden="true">
      <span className="ai-blob ai-blob-a" />
      <span className="ai-blob ai-blob-b" />
      <span className="ai-blob ai-blob-c" />
    </div>
  )
}

export default memo(Aurora)
