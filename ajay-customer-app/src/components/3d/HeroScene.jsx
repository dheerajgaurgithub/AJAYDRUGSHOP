import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Environment, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

const GREEN = '#15803d'
const MID = '#22c55e'
const LIGHT = '#dcfce7'
const WHITE = '#ffffff'
const DARK = '#14532d'
const SKIN = '#e0ac84'

// One mesh: shape is 'box', 'sphere', 'capsule' or 'cylinder'
function Part({ shape, args, color, ...props }) {
  const Geometry = `${shape}Geometry`
  return (
    <mesh {...props}>
      <Geometry args={args} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  )
}

function Cross({ size = 1, color = GREEN, depth = 0.06, ...props }) {
  return (
    <group {...props}>
      <Part shape="box" args={[size * 0.32, size, depth]} color={color} />
      <Part shape="box" args={[size, size * 0.32, depth]} color={color} />
    </group>
  )
}

/* Running medicine courier (front and centre) */
function Runner() {
  const body = useRef()
  const hips = useRef([])
  const knees = useRef([])
  const arms = useRef([])
  const road = useRef([])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 8
    if (body.current) body.current.position.y = Math.abs(Math.cos(t)) * 0.12
    for (let i = 0; i < 2; i++) {
      const p = t + i * Math.PI
      if (hips.current[i]) hips.current[i].rotation.z = Math.sin(p) * 0.8
      if (knees.current[i]) knees.current[i].rotation.z = -0.25 - Math.max(0, Math.cos(p)) * 1.3
      if (arms.current[i]) arms.current[i].rotation.z = -Math.sin(p) * 0.8
    }
    road.current.forEach((dash, i) => {
      if (dash) dash.position.x = 1.8 - ((clock.elapsedTime * 2.5 + i * 0.9) % 3.6)
    })
  })

  return (
    <group position={[0, -0.2, 0.5]} rotation={[0, -0.4, 0]} scale={1.15}>
      <group ref={body}>
        <group rotation={[0, 0, -0.15]}>
          <Part shape="capsule" args={[0.27, 0.5, 8, 20]} color={GREEN} position={[0, 0.5, 0]} />
          <Part shape="sphere" args={[0.24, 24, 24]} color={SKIN} position={[0.05, 1.19, 0]} />
          <Part shape="sphere" args={[0.255, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} color={WHITE} position={[0.05, 1.23, 0]} />
          <Part shape="box" args={[0.2, 0.04, 0.3]} color={WHITE} position={[0.31, 1.24, 0]} />
          {/* medicine bag */}
          <Part shape="box" args={[0.35, 0.55, 0.5]} color={WHITE} position={[-0.4, 0.55, 0]} />
          <Cross size={0.28} position={[-0.4, 0.55, 0.28]} />
          {[-0.34, 0.34].map((z, i) => (
            <group key={z} ref={(el) => (arms.current[i] = el)} position={[0, 0.75, z]}>
              <Part shape="capsule" args={[0.08, 0.28, 6, 12]} color={GREEN} position={[0, -0.2, 0]} />
              <group position={[0, -0.4, 0]} rotation={[0, 0, 1.4]}>
                <Part shape="capsule" args={[0.07, 0.26, 6, 12]} color={SKIN} position={[0, -0.18, 0]} />
              </group>
            </group>
          ))}
        </group>
        {[-0.15, 0.15].map((z, i) => (
          <group key={z} ref={(el) => (hips.current[i] = el)} position={[0, 0.1, z]}>
            <Part shape="capsule" args={[0.11, 0.38, 6, 12]} color={DARK} position={[0, -0.27, 0]} />
            <group ref={(el) => (knees.current[i] = el)} position={[0, -0.55, 0]}>
              <Part shape="capsule" args={[0.09, 0.38, 6, 12]} color={DARK} position={[0, -0.25, 0]} />
              <Part shape="box" args={[0.3, 0.12, 0.17]} color={WHITE} position={[0.07, -0.52, 0]} />
            </group>
          </group>
        ))}
      </group>
      {Array.from({ length: 4 }).map((_, i) => (
        <group key={i} ref={(el) => (road.current[i] = el)}>
          <Part shape="box" args={[0.4, 0.03, 0.08]} color={MID} position={[0, -1.1, 0]} />
        </group>
      ))}
    </group>
  )
}

/* Doctor taking a sample from a patient */
function DoctorAndPatient() {
  const doctorArm = useRef()
  const patientArm = useRef()

  useFrame(({ clock }) => {
    const phase = (clock.elapsedTime % 4.5) / 4.5
    let ext = 0
    if (phase < 0.25) ext = 1 - Math.pow(1 - phase / 0.25, 3)
    else if (phase < 0.55) ext = 1
    else if (phase < 0.8) ext = 1 - Math.pow((phase - 0.55) / 0.25, 3)
    const flinch = phase > 0.28 && phase < 0.55 ? Math.sin(((phase - 0.28) / 0.27) * Math.PI) * 0.25 : 0
    if (doctorArm.current) doctorArm.current.rotation.z = -0.5 - ext * 0.9
    if (patientArm.current) patientArm.current.rotation.x = -0.9 - flinch
  })

  return (
    <>
      <group position={[2.1, -2, -2.6]} rotation={[0, -0.5, 0]}>
        <Part shape="capsule" args={[0.42, 0.9, 8, 20]} color={WHITE} position={[0, 0.55, 0]} />
        <Part shape="sphere" args={[0.32, 24, 24]} color={SKIN} position={[0, 1.5, 0]} />
        <Part shape="cylinder" args={[0.24, 0.26, 0.18, 20]} color={WHITE} position={[0, 1.85, 0]} />
        <Cross size={0.14} position={[0, 1.85, 0.27]} />
        <group ref={doctorArm} position={[0.48, 1.15, 0.15]}>
          <Part shape="capsule" args={[0.09, 0.6, 6, 12]} color={WHITE} position={[0.12, -0.35, 0]} rotation={[0, 0, -0.4]} />
          <Part shape="cylinder" args={[0.04, 0.04, 0.5, 12]} color={MID} position={[0.3, -0.8, 0]} rotation={[0, 0, 1]} />
        </group>
      </group>
      <group position={[0.9, -2.1, -3.1]} rotation={[0, 0.6, 0]}>
        <Part shape="capsule" args={[0.45, 0.8, 8, 20]} color={LIGHT} position={[0, 0.5, 0]} />
        <Part shape="sphere" args={[0.3, 24, 24]} color={SKIN} position={[0, 1.45, 0]} />
        <group ref={patientArm} position={[0.42, 1.05, 0.1]} rotation={[0, 0, -1.2]}>
          <Part shape="capsule" args={[0.08, 0.55, 6, 12]} color={LIGHT} position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
          <Part shape="sphere" args={[0.1, 16, 16]} color={SKIN} position={[0.65, 0, 0]} />
        </group>
      </group>
    </>
  )
}

// Same pointer tilt and scroll parallax as before
function Rig({ children }) {
  const group = useRef()
  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const { damp } = THREE.MathUtils
    g.rotation.y = damp(g.rotation.y, state.pointer.x * 0.15, 2, delta)
    g.rotation.x = damp(g.rotation.x, -state.pointer.y * 0.1, 2, delta)
    g.position.y = damp(g.position.y, -Math.min(window.scrollY / window.innerHeight, 1) * 1.2, 2.5, delta)
  })
  return <group ref={group}>{children}</group>
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0.4, 7], fov: 45 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }} className="!absolute inset-0">
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={1.1} />

      <Rig>
        <Runner />
        <Float speed={1.1} floatIntensity={0.25} rotationIntensity={0}>
          <DoctorAndPatient />
        </Float>
        {[[-3.4, 1.4, -1], [3, 2, -2.5], [-2.8, -1.8, -1]].map((pos, i) => (
          <Float key={i} speed={1.6} floatIntensity={0.8} rotationIntensity={1}>
            <Part shape="capsule" args={[0.16, 0.4, 8, 20]} color={i % 2 ? WHITE : MID} position={pos} rotation={[0.4, 0.3, 0.6]} />
          </Float>
        ))}
        {[[-4.2, -0.4, -2.8], [4.4, 1.1, -2.4]].map((pos, i) => (
          <Float key={i} speed={1.2} floatIntensity={0.6}>
            <Cross size={0.8} depth={0.25} color={MID} position={pos} />
          </Float>
        ))}
      </Rig>

      <ContactShadows position={[0, -3.6, 0]} opacity={0.18} scale={13} blur={2.4} far={5} />
      <Environment preset="city" />
    </Canvas>
  )
}