import { memo, useEffect, useRef } from 'react'
import { prefersReducedMotion } from './motion.js'

// A soft "neural network" of drifting pink/purple nodes that link up
// when they get close to each other or to the pointer.
function NeuralBackground({ dark = false, className = 'ai-neural' }) {
  const canvasRef = useRef(null)
  const darkRef = useRef(dark)

  useEffect(() => {
    darkRef.current = dark
  }, [dark])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reduced = prefersReducedMotion()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const pointer = { x: -9999, y: -9999 }
    const LINK = 150
    let width = 0
    let height = 0
    let nodes = []
    let frame = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.max(18, Math.min(56, Math.floor((width * height) / 34000)))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: 1.2 + Math.random() * 1.8,
        purple: Math.random() > 0.55,
      }))
    }

    const draw = (animate) => {
      ctx.clearRect(0, 0, width, height)
      const isDark = darkRef.current
      const lineAlpha = isDark ? 0.34 : 0.2
      const dotAlpha = isDark ? 0.75 : 0.5

      for (const n of nodes) {
        if (animate) {
          n.x += n.vx
          n.y += n.vy
          if (n.x < -10) n.x = width + 10
          if (n.x > width + 10) n.x = -10
          if (n.y < -10) n.y = height + 10
          if (n.y > height + 10) n.y = -10
        }
      }

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i]

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < LINK) {
            ctx.strokeStyle = `rgba(214, 80, 150, ${(1 - dist / LINK) * lineAlpha})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }

        const px = a.x - pointer.x
        const py = a.y - pointer.y
        const pd = Math.sqrt(px * px + py * py)
        if (pd < 190) {
          ctx.strokeStyle = `rgba(147, 105, 223, ${(1 - pd / 190) * (lineAlpha + 0.18)})`
          ctx.lineWidth = 1.1
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }

        ctx.fillStyle = a.purple
          ? `rgba(147, 105, 223, ${dotAlpha})`
          : `rgba(240, 68, 128, ${dotAlpha})`
        ctx.beginPath()
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = () => {
      draw(true)
      frame = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (reduced || frame) return
      frame = window.requestAnimationFrame(loop)
    }

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }

    const onPointer = (event) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
    }

    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }

    resize()
    if (reduced) draw(false)
    else start()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}

export default memo(NeuralBackground)
