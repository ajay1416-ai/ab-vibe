import { useEffect } from 'react'
import { prefersReducedMotion } from './motion.js'

const REVEAL = [
  '.post-card',
  '.story',
  '.suggestion',
  '.notification-item',
  '.chat-person',
  '.profile-post',
  '.stories-card',
  '.create-card',
  '.profile-card',
  '.suggestions-card',
].join(',')

const SPOTLIGHT = '.post-card, .stories-card, .create-card, .profile-card, .suggestions-card'

// Staggered "rise in" for cards as they scroll into view, plus a soft
// pointer-following glow on cards. Purely visual: it only toggles classes.
export default function useScrollReveal() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined

    const cleanups = []

    if (typeof IntersectionObserver !== 'undefined' && typeof MutationObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('ai-in')
              io.unobserve(entry.target)
            }
          })
        },
        { threshold: 0.06, rootMargin: '0px 0px -4% 0px' }
      )

      let batch = 0
      const prime = (el) => {
        if (el.dataset.aiReveal) return
        el.dataset.aiReveal = '1'
        el.style.setProperty('--ai-delay', `${(batch % 6) * 70}ms`)
        batch += 1
        el.classList.add('ai-reveal')
        io.observe(el)
      }

      const scan = (root) => {
        if (root.matches && root.matches(REVEAL)) prime(root)
        if (root.querySelectorAll) root.querySelectorAll(REVEAL).forEach(prime)
      }

      scan(document.body)

      const mo = new MutationObserver((mutations) => {
        batch = 0
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1) scan(node)
          })
        })
      })
      mo.observe(document.body, { childList: true, subtree: true })

      cleanups.push(() => {
        io.disconnect()
        mo.disconnect()
        document.querySelectorAll('.ai-reveal').forEach((el) => {
          el.classList.remove('ai-reveal', 'ai-in')
          delete el.dataset.aiReveal
        })
      })
    }

    let raf = 0
    const onMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return
      const card = event.target.closest ? event.target.closest(SPOTLIGHT) : null
      if (!card) return
      if (raf) return
      const { clientX, clientY } = event
      raf = window.requestAnimationFrame(() => {
        raf = 0
        const rect = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${clientX - rect.left}px`)
        card.style.setProperty('--my', `${clientY - rect.top}px`)
      })
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    cleanups.push(() => {
      window.removeEventListener('pointermove', onMove)
      if (raf) window.cancelAnimationFrame(raf)
    })

    return () => cleanups.forEach((fn) => fn())
  }, [])
}
