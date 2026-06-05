import { useState } from 'react'
import { Html } from '@react-three/drei'

export default function DistributionRoom() {
  const [hovered, setHovered] = useState(false)
  const boxArgs = [1.5, 2, 0.15]

  return (
    <group position={[-50, 0, 20]}>
      <mesh position={[0, 2, 0]}>
        <boxGeometry args={[12, 4, 8]} />
        <meshStandardMaterial color="#4a5568" />
      </mesh>

      <mesh position={[0, 4.5, 0]}>
        <boxGeometry args={[13, 1, 9]} />
        <meshStandardMaterial color="#2d3748" />
      </mesh>

      <mesh position={[0, 2, 4.1]}>
        <boxGeometry args={[4, 3, 0.2]} />
        <meshStandardMaterial color="#1a202c" />
      </mesh>

      {[-3, 3].map(function(x, i) {
        return (
          <mesh key={i} position={[x, 2, 4.1]}>
            <boxGeometry args={boxArgs} />
            <meshStandardMaterial color="#1e3a5f" emissive="#1e3a5f" emissiveIntensity={0.2} />
          </mesh>
        )
      })}

      <mesh position={[0, 6, -2]}>
        <cylinderGeometry args={[0.5, 0.5, 3, 8]} />
        <meshStandardMaterial color="#718096" />
      </mesh>

      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color="#374151" />
      </mesh>

      <group
        onPointerOver={function() {
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={function() {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[17, 0.2, 13]} />
          <meshBasicMaterial 
            color={hovered ? '#00ffff' : '#4ade80'} 
            wireframe={true} 
            transparent 
            opacity={hovered ? 0.5 : 0.2} 
          />
        </mesh>
      </group>

      <Html position={[0, 7, 0]} center distanceFactor={40}>
        <div style={{
          background: 'linear-gradient(135deg, #1e3a5f 0%, #0f2744 100%)',
          border: '2px solid #4ade80',
          borderRadius: '8px',
          padding: '8px 16px',
          color: 'white',
          fontSize: '14px',
          fontWeight: 'bold',
          whiteSpace: 'nowrap',
          boxShadow: '0 0 20px rgba(74, 222, 128, 0.5)'
        }}>
          城东配电房
        </div>
      </Html>
    </group>
  )
}
