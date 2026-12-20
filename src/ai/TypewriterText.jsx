import { memo, useEffect, useState } from 'react'
import { prefersReducedMotion } from './motion.js'

// Types, holds, erases and cycles through phrases, like an AI assistant "thinking out loud".
function TypewriterText({ phrases, speed = 52, pause = 1900 }) {
  const [reduced] = useState(prefersReducedMotion)
  const [step, setStep] = useState({ index: 0, count: 0, erasing: false })

  useEffect(() => {
    if (reduced || !phrases || phrases.length === 0) return undefined

    const phrase = phrases[step.index % phrases.length]
    let timer

    if (!step.erasing && step.count < phrase.length) {
      timer = setTimeout(() => setStep((s) => ({ ...s, count: s.count + 1 })), speed)
    } else if (!step.erasing) {
      timer = setTimeout(() => setStep((s) => ({ ...s, erasing: true })), pause)
    } else if (step.count > 0) {
      timer = setTimeout(() => setStep((s) => ({ ...s, count: s.count - 1 })), speed / 2)
    } else {
      timer = setTimeout(
        () => setStep((s) => ({ index: (s.index + 1) % phrases.length, count: 0, erasing: false })),
        260
      )
    }

    return () => clearTimeout(timer)
  }, [step, phrases, speed, pause, reduced])

  if (!phrases || phrases.length === 0) return null

  const phrase = phrases[step.index % phrases.length]
  const visible = reduced ? phrases[0] : phrase.slice(0, step.count)

  return (
    <span className="ai-typewriter">
      <span>{visible}</span>
      {!reduced && <i className="ai-caret" aria-hidden="true" />}
    </span>
  )
}

export default memo(TypewriterText)
