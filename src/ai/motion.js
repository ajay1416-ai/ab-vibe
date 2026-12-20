// Small shared helpers for the AI-style motion layer.

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

let activeBursts = 0

// Spawns a short burst of hearts/sparkles at viewport coordinates.
export function burstHearts(x, y, count = 12) {
  if (typeof document === 'undefined' || prefersReducedMotion()) return
  if (activeBursts > 6) return

  activeBursts += 1
  const glyphs = ['♥', '✦', '♡', '✧']
  const wrap = document.createElement('div')
  wrap.className = 'ai-burst'
  wrap.style.left = `${x}px`
  wrap.style.top = `${y}px`
  wrap.setAttribute('aria-hidden', 'true')

  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5
    const distance = 42 + Math.random() * 56
    const piece = document.createElement('span')
    piece.textContent = glyphs[i % glyphs.length]
    piece.style.setProperty('--dx', `${Math.cos(angle) * distance}px`)
    piece.style.setProperty('--dy', `${Math.sin(angle) * distance - 26}px`)
    piece.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 120)}deg`)
    piece.style.setProperty('--size', `${12 + Math.round(Math.random() * 12)}px`)
    piece.style.color = i % 2 ? '#f04480' : '#9369df'
    wrap.appendChild(piece)
  }

  document.body.appendChild(wrap)
  window.setTimeout(() => {
    wrap.remove()
    activeBursts = Math.max(0, activeBursts - 1)
  }, 1000)
}

// Works for mouse clicks and keyboard activation (where clientX/Y are 0).
export function burstFromEvent(event) {
  const target = event?.currentTarget
  let x = event?.clientX || 0
  let y = event?.clientY || 0

  if ((!x && !y) && target?.getBoundingClientRect) {
    const rect = target.getBoundingClientRect()
    x = rect.left + rect.width / 2
    y = rect.top + rect.height / 2
  }

  burstHearts(x, y)
}
