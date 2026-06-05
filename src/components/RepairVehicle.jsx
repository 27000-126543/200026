import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useGridStore } from '../store/gridStore'

export default function RepairVehicle({ team, targetPosition }) {
  const groupRef = useRef()
  const [currentPos, setCurrentPos] = useState(team.position)
  const [moving, setMoving] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (team.status === 'busy' && targetPosition) {
      setMoving(true)
      setProgress(0)
    }
  }, [team.status, targetPosition])

  useFrame((state, delta) => {
    if (moving && targetPosition && progress < 1) {
      const newProgress = Math.min(progress + delta * 0.05, 1)
      setProgress(newProgress)
      
      const start = new THREE.Vector3(...team.position)
      const end = new THREE.Vector3(...targetPosition)
      const current = start.clone().lerp(end, newProgress)
      setCurrentPos([current.x, current.y, current.z])

      if (newProgress >= 1) {
        setMoving(false)
      }
    }

    const light = groupRef.current.children.find(c => c.type === 'PointLight')
    if (light) {
      light.intensity = 0.5 + Math.sin(state.clock.elapsedTime * 5) * 0.5
    }
  })

  const getStatusColor = () => {
    if (team.status === 'busy') return '#ef4444'
    if (team.status === 'idle') return '#22c55e'
    return '#f59e0b'
  }

  return (
    <group ref={groupRef} position={currentPos}>
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[2.5, 1.5, 5]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>

      <mesh position={[0, 2.2, 0]}>
        <boxGeometry args={[2.3, 1, 3]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>

      <mesh position={[0, 2.8, -0.5]}>
        <boxGeometry args={[2, 0.8, 2]} />
        <meshStandardMaterial color="#1f2937" transparent opacity={0.5} />
      </mesh>

      {[-1, 1].map((side, i) => (
        <mesh key={i} position={[side * 1.3, 0.5, 1.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      ))}
      {[-1, 1].map((side, i) => (
        <mesh key={i + 2} position={[side * 1.3, 0.5, -1.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      ))}

      <mesh position={[0, 3.5, 0]}>
        <boxGeometry args={[0.2, 0.5, 4]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} />
      </mesh>

      <mesh position={[0, 3.8, 0]}>
        <pointLight color="#fbbf24" intensity={1} distance={20} />
      </mesh>

      <mesh position={[0, 2, -2.6]}>
        <boxGeometry args={[2, 0.8, 0.1]} />
        <meshStandardMaterial color="#1f2937" transparent opacity={0.7} />
      </mesh>

      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[2.7, 1.7, 5.2]} />
        <meshBasicMaterial color={getStatusColor()} wireframe={true} transparent opacity={0.5} />
      </mesh>

      <Html position={[0, 5, 0]} center distanceFactor={25}>
        <div style={{
          background: 'rgba(0, 0, 0, 0.85)',
          border: `2px solid ${getStatusColor()}`,
          borderRadius: '6px',
          padding: '6px 10px',
          color: 'white',
          fontSize: '11px',
          whiteSpace: 'nowrap'
        }}>
          <div style={{ fontWeight: 'bold' }}>{team.name}</div>
          <div style={{ fontSize: '10px', color: '#aaa' }}>
            {team.status === 'idle' ? '待命' : team.status === 'busy' ? '执行任务中' : '返回中'}
          </div>
          {moving && (
            <div style={{ fontSize: '10px', color: '#fbbf24' }}>
              到达进度: {(progress * 100).toFixed(0)}%
            </div>
          )}
        </div>
      </Html>
    </group>
  )
}
