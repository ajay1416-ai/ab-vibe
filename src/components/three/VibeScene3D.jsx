import { memo, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import { prefersReducedMotion } from '../../ai/motion.js'

// Seeded PRNG so particle positions stay stable across re-renders (pure render)
function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function ParticleField({ count = 320, dark = true }) {
  const pointsRef = useRef(null)

  const { positions, colors } = useMemo(() => {
    const rand = mulberry32(42197)
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = [
      new THREE.Color('#a855f7'),
      new THREE.Color('#8b5cf6'),
      new THREE.Color('#22d3ee'),
      new THREE.Color('#f43f8e'),
    ]

    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rand() - 0.5) * 24
      pos[i * 3 + 1] = (rand() - 0.5) * 16
      pos[i * 3 + 2] = (rand() - 0.5) * 14 - 2

      const c = palette[i % palette.length]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }

    return { positions: pos, colors: col }
  }, [count])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    const dt = Math.min(delta, 0.05)
    pointsRef.current.rotation.y += dt * 0.025
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      state.pointer.y * 0.08,
      0.03
    )
    pointsRef.current.position.x = THREE.MathUtils.lerp(
      pointsRef.current.position.x,
      state.pointer.x * 0.4,
      0.03
    )
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={dark ? 0.065 : 0.05}
        vertexColors
        transparent
        opacity={dark ? 0.72 : 0.42}
        depthWrite={false}
        sizeAttenuation
        blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  )
}

function FloatingSculptures({ dark = true, subtle = false }) {
  const groupRef = useRef(null)
  const lightRef = useRef(null)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.06
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        state.pointer.y * 0.14,
        0.04
      )
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        state.pointer.x * 0.55,
        0.04
      )
    }
    if (lightRef.current) {
      lightRef.current.position.x = THREE.MathUtils.lerp(
        lightRef.current.position.x,
        state.pointer.x * 6,
        0.06
      )
      lightRef.current.position.y = THREE.MathUtils.lerp(
        lightRef.current.position.y,
        state.pointer.y * 4,
        0.06
      )
    }
  })

  const opacity = subtle ? (dark ? 0.18 : 0.12) : dark ? 0.34 : 0.22

  return (
    <>
      <pointLight
        ref={lightRef}
        position={[0, 1, 5]}
        intensity={dark ? 18 : 10}
        distance={16}
        color="#22d3ee"
      />
      <group ref={groupRef}>
        <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.9}>
          <mesh position={[-5.2, 2.1, -4.5]} scale={1.1}>
            <torusKnotGeometry args={[0.9, 0.24, 96, 18]} />
            <meshStandardMaterial
              color="#8b5cf6"
              metalness={0.75}
              roughness={0.18}
              transparent
              opacity={opacity}
              wireframe={subtle}
            />
          </mesh>
        </Float>

        <Float speed={1.1} rotationIntensity={0.35} floatIntensity={0.7}>
          <mesh position={[5.6, -1.8, -5.2]} scale={1.35}>
            <icosahedronGeometry args={[1.05, 1]} />
            <meshStandardMaterial
              color="#22d3ee"
              metalness={0.65}
              roughness={0.2}
              transparent
              opacity={opacity * 0.85}
              wireframe
            />
          </mesh>
        </Float>

        <Float speed={1.6} rotationIntensity={0.25} floatIntensity={1.1}>
          <mesh position={[3.8, 2.9, -6.2]}>
            <octahedronGeometry args={[0.7, 0]} />
            <meshStandardMaterial
              color="#f43f8e"
              metalness={0.7}
              roughness={0.15}
              transparent
              opacity={opacity * 0.9}
            />
          </mesh>
        </Float>
      </group>
    </>
  )
}

function VibeScene3D({ dark = true, subtle = false }) {
  const reduced = useMemo(() => prefersReducedMotion(), [])
  const pointerActive = useRef(true)

  useEffect(() => {
    const onVis = () => {
      pointerActive.current = !document.hidden
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  if (reduced) return null

  return (
    <div className={`vibe-scene-3d ${subtle ? 'is-subtle' : ''}`} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 48 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'low-power',
          preserveDrawingBuffer: false,
        }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <ambientLight intensity={dark ? 0.55 : 0.9} />
        <directionalLight position={[5, 5, 5]} intensity={1.1} color="#a855f7" />
        <directionalLight position={[-5, -3, 3]} intensity={0.7} color="#f43f8e" />
        <ParticleField count={subtle ? 210 : 340} dark={dark} />
        <FloatingSculptures dark={dark} subtle={subtle} />
      </Canvas>
    </div>
  )
}

export default memo(VibeScene3D)
