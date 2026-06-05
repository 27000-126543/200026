import { useState } from 'react'
import { Html } from '@react-three/drei'
import { useGridStore } from '../store/gridStore'
import CircuitBreaker from './CircuitBreaker'

export default function Substation() {
  const [hovered, setHovered] = useState(false)
  const breakers = useGridStore(state => state.breakers)

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#2d3748" />
      </mesh>

      <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[42, 42]} />
        <meshBasicMaterial color="#4a90d9" wireframe={true} transparent opacity={0.3} />
      </mesh>

      <group position={[-12, 0, -12]}>
        <mesh position={[0, 4, 0]}>
          <boxGeometry args={[10, 8, 8]} />
          <meshStandardMaterial color="#374151" />
        </mesh>
        <mesh position={[0, 8.5, 0]}>
          <boxGeometry args={[11, 1, 9]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
        <mesh position={[-4, 4, 4.1]}>
          <boxGeometry args={[3, 4, 0.2]} />
          <meshStandardMaterial color="#1e3a5f" emissive="#1e3a5f" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[4, 4, 4.1]}>
          <boxGeometry args={[3, 4, 0.2]} />
          <meshStandardMaterial color="#1e3a5f" emissive="#1e3a5f" emissiveIntensity={0.3} />
        </mesh>
        <Html position={[0, 10, 0]} center distanceFactor={30}>
          <div style={{
            background: 'rgba(0, 100, 200, 0.8)',
            padding: '4px 12px',
            borderRadius: '4px',
            color: 'white',
            fontSize: '12px',
            whiteSpace: 'nowrap'
          }}>
            主控楼
          </div>
        </Html>
      </group>

      <group position={[12, 0, -12]}>
        <mesh position={[0, 3, 0]}>
          <boxGeometry args={[8, 6, 6]} />
          <meshStandardMaterial color="#4b5563" />
        </mesh>
        {[-2.5, 0, 2.5].map((x, i) => (
          <mesh key={i} position={[x, 6, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 4, 8]} />
            <meshStandardMaterial color="#6b7280" />
          </mesh>
        ))}
        <Html position={[0, 9, 0]} center distanceFactor={30}>
          <div style={{
            background: 'rgba(100, 100, 100, 0.8)',
            padding: '4px 12px',
            borderRadius: '4px',
            color: 'white',
            fontSize: '12px',
            whiteSpace: 'nowrap'
          }}>
            变压器区
          </div>
        </Html>
      </group>

      <group position={[-12, 0, 12]}>
        <mesh position={[0, 2, 0]}>
          <boxGeometry args={[8, 4, 6]} />
          <meshStandardMaterial color="#374151" />
        </mesh>
        <Html position={[0, 5, 0]} center distanceFactor={30}>
          <div style={{
            background: 'rgba(0, 150, 100, 0.8)',
            padding: '4px 12px',
            borderRadius: '4px',
            color: 'white',
            fontSize: '12px',
            whiteSpace: 'nowrap'
          }}>
            电容器室
          </div>
        </Html>
      </group>

      {breakers.map(breaker => (
        <CircuitBreaker key={breaker.id} breaker={breaker} />
      ))}

      <group 
        position={[0, 0, 0]}
        onPointerOver={() => {
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[20, 20, 0.2, 32]} />
          <meshBasicMaterial 
            color={hovered ? '#00ffff' : '#4a90d9'} 
            wireframe={true} 
            transparent 
            opacity={hovered ? 0.5 : 0.2} 
          />
        </mesh>
      </group>

      <Html position={[0, 12, 0]} center distanceFactor={50}>
        <div style={{
          background: 'linear-gradient(135deg, #1e3a5f 0%, #0f2744 100%)',
          border: '2px solid #4a90d9',
          borderRadius: '8px',
          padding: '8px 16px',
          color: 'white',
          fontSize: '14px',
          fontWeight: 'bold',
          whiteSpace: 'nowrap',
          boxShadow: '0 0 20px rgba(74, 144, 217, 0.5)'
        }}>
          ⚡ 中心变电站 S-001
        </div>
      </Html>
    </group>
  )
}
