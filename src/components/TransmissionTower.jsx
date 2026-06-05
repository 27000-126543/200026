import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useGridStore } from '../store/gridStore'

export default function TransmissionTower({ tower, isSelected, isRisk }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const selectTower = useGridStore(state => state.selectTower)
  const clearSelection = useGridStore(state => state.clearSelection)

  useFrame((state) => {
    if (isRisk) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.02
      groupRef.current.scale.setScalar(scale)
    }
  })

  const lifePercent = tower.operationCount ? (tower.operationCount / tower.maxOperations) * 100 : 0
  const needsReplacement = lifePercent > 95

  const getBorderColor = () => {
    if (isRisk) return '#ff0000'
    if (needsReplacement) return '#ff8c00'
    if (isSelected) return '#00ffff'
    if (hovered) return '#ffff00'
    return '#4a90d9'
  }

  return (
    <group
      ref={groupRef}
      position={tower.position}
      onClick={(e) => {
        e.stopPropagation()
        if (isSelected) {
          clearSelection()
        } else {
          selectTower(tower.id)
        }
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      <mesh position={[0, 6, 0]}>
        <boxGeometry args={[0.8, 12, 0.8]} />
        <meshStandardMaterial color="#5a6c7d" metalness={0.6} roughness={0.3} />
      </mesh>

      <mesh position={[0, 12, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 4, 8]} />
        <meshStandardMaterial color="#ffd700" />
      </mesh>

      <mesh position={[0, 14, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#ffd700" emissive="#ffd700" emissiveIntensity={0.5} />
      </mesh>

      <group position={[0, 10, 0]}>
        {[-2, 2].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]}>
            <boxGeometry args={[3, 0.3, 0.3]} />
            <meshStandardMaterial color="#5a6c7d" metalness={0.6} />
          </mesh>
        ))}
      </group>

      <group position={[0, 7, 0]}>
        {[-2.5, 2.5].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]}>
            <boxGeometry args={[4, 0.3, 0.3]} />
            <meshStandardMaterial color="#5a6c7d" metalness={0.6} />
          </mesh>
        ))}
      </group>

      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[2, 0.3, 2]} />
        <meshStandardMaterial color="#3d4f5f" />
      </mesh>

      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[3, 1, 3]} />
        <meshStandardMaterial color="#4a5568" />
      </mesh>

      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[3.2, 1.2, 3.2]} />
        <meshBasicMaterial color={getBorderColor()} wireframe={true} transparent opacity={0.8} />
      </mesh>

      {(hovered || isSelected) && (
        <Html position={[0, 16, 0]} center distanceFactor={15}>
          <div style={{
            background: 'rgba(0, 20, 40, 0.95)',
            border: `2px solid ${getBorderColor()}`,
            borderRadius: '8px',
            padding: '12px',
            color: 'white',
            fontSize: '12px',
            minWidth: '180px',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.3)'
          }}>
            <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '8px', color: '#00ffff' }}>
              {tower.id}
            </div>
            <div style={{ display: 'grid', gap: '4px' }}>
              <div>电压等级: <span style={{ color: '#ffd700' }}>{tower.voltage}</span></div>
              <div>导线温度: <span style={{ color: tower.temperature > 45 ? '#ff4444' : '#44ff44' }}>{tower.temperature}°C</span></div>
              <div>实时负荷率: 
                <span style={{ 
                  color: tower.loadRate > 90 ? '#ff4444' : tower.loadRate > 70 ? '#ffaa00' : '#44ff44',
                  fontWeight: 'bold'
                }}> {tower.loadRate.toFixed(1)}%</span>
              </div>
              <div>最近巡检: <span style={{ color: '#aaa' }}>{tower.lastInspection}</span></div>
            </div>
            {isRisk && (
              <div style={{ marginTop: '8px', padding: '4px', background: 'rgba(255,0,0,0.3)', borderRadius: '4px', textAlign: 'center' }}>
                ⚠️ 舞动风险
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  )
}
