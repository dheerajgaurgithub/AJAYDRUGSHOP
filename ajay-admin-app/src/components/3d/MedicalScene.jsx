import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import { useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const Cross = ({ position = [0, 0, 0], scale = 1, color = '#38bdf8' }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[0.42, 1.1, 0.18]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.25} metalness={0.15} />
    </mesh>
    <mesh position={[0, -0.05, 0]}>
      <boxGeometry args={[1.25, 0.42, 0.18]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.25} metalness={0.15} />
    </mesh>
  </group>
)

const Capsule = ({ position = [0, 0, 0], color = '#22d3ee', accent = '#f8fafc', speed = 0.4 }) => {
  const reduced = useReducedMotion()
  const group = useRef()
  useFrame((_, delta) => {
    if (!reduced && group.current) group.current.rotation.y += delta * speed
  })
  return (
    <group ref={group} position={position} rotation={[0.2, 0.4, Math.PI / 2.4]}>
      <mesh>
        <cylinderGeometry args={[0.34, 0.34, 1.45, 32]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <sphereGeometry args={[0.34, 32, 32]} />
        <meshStandardMaterial color={accent} roughness={0.22} metalness={0.1} />
      </mesh>
      <mesh position={[0, -0.82, 0]}>
        <sphereGeometry args={[0.34, 32, 32]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.18, 0.345]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.345, 0.345, 0.18, 32, 1, true]} />
        <meshStandardMaterial color={accent} roughness={0.3} />
      </mesh>
    </group>
  )
}

const FloatingPills = ({ reduced }) => (
  <>
    <Float speed={reduced ? 0 : 1.4} rotationIntensity={reduced ? 0 : 0.4} floatIntensity={reduced ? 0 : 1.4}>
      <mesh position={[-2.2, 0.2, -0.5]} rotation={[0.4, 0.5, 0.3]}>
        <boxGeometry args={[0.55, 0.95, 0.32]} />
        <meshStandardMaterial color="#0ea5e9" roughness={0.3} />
      </mesh>
    </Float>
    <Float speed={reduced ? 0 : 1.1} rotationIntensity={reduced ? 0 : 0.3} floatIntensity={reduced ? 0 : 1.1}>
      <mesh position={[2.4, -0.3, -0.7]} rotation={[0.2, -0.6, 0.5]}>
        <cylinderGeometry args={[0.42, 0.42, 0.18, 32]} />
        <meshStandardMaterial color="#34d399" roughness={0.3} />
      </mesh>
    </Float>
    <Float speed={reduced ? 0 : 1.7} rotationIntensity={reduced ? 0 : 0.2} floatIntensity={reduced ? 0 : 1.2}>
      <mesh position={[1.4, 1.2, -1]}>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.25} />
      </mesh>
    </Float>
  </>
)

export const LoginHero3D = () => {
  const reduced = useReducedMotion()
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.7} />
      <pointLight position={[4, 5, 4]} intensity={80} color="#7dd3fc" />
      <pointLight position={[-4, -2, 3]} intensity={50} color="#34d399" />
      <Float speed={reduced ? 0 : 1.2} rotationIntensity={reduced ? 0 : 0.3} floatIntensity={reduced ? 0 : 1.2}>
        <Cross position={[0, 0.2, 0]} scale={1.15} />
      </Float>
      <Capsule position={[-2.2, -1.1, -0.5]} color="#0ea5e9" accent="#e0f2fe" speed={reduced ? 0 : 0.35} />
      <Capsule position={[2.1, 1.1, -0.8]} color="#34d399" accent="#ecfdf5" speed={reduced ? 0 : -0.3} />
      <Sparkles count={45} scale={[8, 5, 4]} size={2} speed={reduced ? 0 : 0.35} color="#38bdf8" opacity={0.7} />
    </Canvas>
  )
}

export const DashboardHero3D = () => {
  const reduced = useReducedMotion()
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.75} />
      <pointLight position={[5, 5, 5]} intensity={110} color="#7dd3fc" />
      <pointLight position={[-5, -2, 4]} intensity={70} color="#34d399" />
      <group position={[0, 0, 0]}>
        <Cross position={[-2.4, 0.4, -0.8]} scale={1.2} color="#0ea5e9" />
        <Capsule position={[0.3, -0.8, -0.4]} color="#22d3ee" accent="#f8fafc" speed={reduced ? 0 : 0.45} />
        <Capsule position={[2.4, 0.7, -1]} color="#34d399" accent="#ecfdf5" speed={reduced ? 0 : -0.4} />
        <FloatingPills reduced={reduced} />
      </group>
      <Sparkles count={80} scale={[10, 6, 5]} size={2.2} speed={reduced ? 0 : 0.3} color="#67e8f9" opacity={0.75} />
    </Canvas>
  )
}

export const ProductScene3D = ({ compact = false }) => {
  const reduced = useReducedMotion()
  return (
    <Canvas camera={{ position: [0, 0, compact ? 5.5 : 7], fov: 45 }} dpr={[1, 1.25]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.8} />
      <pointLight position={[3, 4, 4]} intensity={70} color="#7dd3fc" />
      <Capsule position={[0, 0, 0]} color="#0ea5e9" accent="#f8fafc" speed={reduced ? 0 : 0.5} />
      <Cross position={[1.8, -0.8, -0.5]} scale={0.7} color="#34d399" />
      <Sparkles count={30} scale={[6, 4, 3]} size={1.8} speed={reduced ? 0 : 0.4} color="#38bdf8" opacity={0.6} />
    </Canvas>
  )
}
