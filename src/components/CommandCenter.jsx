import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useGridStore } from '../store/gridStore'

export default function CommandCenter() {
  const groupRef = useRef()
  const [showReminder, setShowReminder] = useState(false)
  const activeRepairOrder = useGridStore(state => state.activeRepairOrder)

  useFrame((state) => {
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.05

    if (activeRepairOrder) {
      const timeSinceUpdate = Date.now() - activeRepairOrder.lastUpdateTime
      if (timeSinceUpdate > 900000) {
        setShowReminder(true)
      }
    } else {
      setShowReminder(false)
    }
  })

  return (
    <group ref={groupRef} position={[50, 0, -20]}>
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 25]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[15, 10, 12]} />
        <meshStandardMaterial color="#334155" />
      </mesh>

      <mesh position={[0, 10.5, 0]}>
        <boxGeometry args={[16, 1, 13]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      <mesh position={[0, 12, 0]}>
        <cylinderGeometry args={[0.8, 1, 3, 8]} />
        <meshStandardMaterial color="#475569" />
      </mesh>

      <mesh position={[0, 14.5, 0]}>
        <sphereGeometry args={[0.6, 16, 16]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
      </mesh>

      <group position={[0, 5, 6.1]}>
        {[-5, -2, 1, 4].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]}>
            <boxGeometry args={[2, 6, 0.2]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.3} />
          </mesh>
        ))}
      </group>

      <mesh position={[0, 2, 6.1]}>
        <boxGeometry args={[4, 4, 0.2]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      <mesh position={[0, 4.1, 6.2]}>
        <boxGeometry args={[3.8, 0.1, 0.1]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} />
      </mesh>

      <mesh position={[-8, 8, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 8, 8]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>

      <mesh position={[-8, 13, 0]}>
        <boxGeometry args={[2, 0.5, 2]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>

      <mesh position={[-9, 13.5, 0]}>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.8} />
      </mesh>

      <mesh position={[-7, 13.5, 0]}>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.8} />
      </mesh>

      <mesh position={[0, 16, 0]}>
        <pointLight color="#ef4444" intensity={1} distance={50} />
      </mesh>

      <Html position={[0, 17, 0]} center distanceFactor={50}>
        <div style={{
          background: 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)',
          border: '2px solid #a78bfa',
          borderRadius: '8px',
          padding: '8px 16px',
          color: 'white',
          fontSize: '14px',
          fontWeight: 'bold',
          whiteSpace: 'nowrap',
          boxShadow: '0 0 20px rgba(167, 139, 250, 0.5)'
        }}>
          🏢 应急指挥中心
        </div>
      </Html>

      {showReminder && (
        <Html position={[0, 8, 8]} center distanceFactor={30}>
          <div style={{
            background: 'rgba(220, 38, 38, 0.95)',
            border: '2px solid #fca5a5',
            borderRadius: '8px',
            padding: '12px 20px',
            color: 'white',
            fontSize: '12px',
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
            boxShadow: '0 0 30px rgba(220, 38, 38, 0.8)',
            animation: 'pulse 1s infinite'
          }}>
            ⚠️ 抢修队已超过15分钟未更新进度！
          </div>
        </Html>
      )}
    </group>
  )
}
