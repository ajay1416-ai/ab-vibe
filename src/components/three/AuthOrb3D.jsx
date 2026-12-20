import { memo, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { prefersReducedMotion } from '../../ai/motion.js'

function SculpturalCore() {
  const coreRef = useRef(null)
  const ringARef = useRef(null)
  const ringBRef = useRef(null)
  const ringCRef = useRef(null)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.25
      coreRef.current.rotation.x = THREE.MathUtils.lerp(
        coreRef.current.rotation.x,
        state.pointer.y * 0.35,
        0.05
      )
      coreRef.current.position.x = THREE.MathUtils.lerp(
        coreRef.current.position.x,
        state.pointer.x * 0.25,
        0.05
      )
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.32
      ringARef.current.rotation.x = Math.PI * 0.36 + state.pointer.y * 0.16
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= dt * 0.28
      ringBRef.current.rotation.z += dt * 0.14
    }
    if (ringCRef.current) {
      ringCRef.current.rotation.x += dt * 0.2
      ringCRef.current.rotation.y += dt * 0.18
    }
  })

  return (
    <group ref={coreRef}>
      <Float speed={1.9} rotationIntensity={0.28} floatIntensity={0.5}>
        <mesh>
          <sphereGeometry args={[1.22, 64, 64]} />
          <MeshDistortMaterial
            color="#8b5cf6"
            emissive="#4c1d95"
            emissiveIntensity={0.55}
            roughness={0.14}
            metalness={0.85}
            distort={0.34}
            speed={2.1}
          />
        </mesh>

        {/* Inner glowing heart-energy halo */}
        <mesh scale={0.76}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial
            color="#f43f8e"
            emissive="#f43f8e"
            emissiveIntensity={1.2}
            wireframe
            transparent
            opacity={0.45}
          />
        </mesh>
      </Float>

      <mesh ref={ringARef} rotation={[Math.PI * 0.36, 0.2, 0]}>
        <torusGeometry args={[1.95, 0.028, 16, 100]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.3}
          roughness={0.15}
          metalness={0.9}
        />
      </mesh>

      <mesh ref={ringBRef} rotation={[Math.PI * 0.58, -0.5, 0.3]}>
        <torusGeometry args={[2.32, 0.022, 16, 100]} />
        <meshStandardMaterial
          color="#f43f8e"
          emissive="#f43f8e"
          emissiveIntensity={1.15}
          roughness={0.2}
          metalness={0.85}
        />
      </mesh>

      <mesh ref={ringCRef} rotation={[0.45, 0.8, 0.2]}>
        <torusGeometry args={[2.68, 0.014, 16, 100]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#a855f7"
          emissiveIntensity={0.8}
          transparent
          opacity={0.7}
        />
      </mesh>

      <Sparkles count={48} scale={5.5} size={2.4} speed={0.4} color="#22d3ee" opacity={0.8} />
      <Sparkles count={32} scale={4.2} size={1.8} speed={0.55} color="#f43f8e" opacity={0.75} />
    </group>
  )
}

function AuthOrb3D() {
  const reduced = useMemo(() => prefersReducedMotion(), [])

  if (reduced) {
    return <div className="auth-orb-fallback" aria-hidden="true" />
  }

  return (
    <div className="auth-orb-canvas" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 44 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} color="#e0e7ff" />
        <pointLight position={[-4, -2, 3]} intensity={14} color="#f43f8e" distance={12} />
        <pointLight position={[3, 2, 4]} intensity={16} color="#22d3ee" distance={12} />
        <SculpturalCore />
      </Canvas>
    </div>
  )
}

export default memo(AuthOrb3D)
