import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useGridStore } from '../store/gridStore'

export default function CircuitBreaker({ breaker }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const toggleBreaker = useGridStore(state => state.toggleBreaker)
  const selectedBreaker = useGridStore(state => state.selectedBreaker)
  const selectBreaker = useGridStore(state => state.selectBreaker)
  const clearSelection = useGridStore(state => state.clearSelection)

  const isSelected = selectedBreaker === breaker.id
  const lifePercent = (breaker.operationCount / breaker.maxOperations) * 100
  const needsReplacement = lifePercent > 95

  useFrame((state) => {
    if (needsReplacement) {
      groupRef.current.children.forEach((child, i) => {
        if (i === groupRef.current.children.length - 1) {
          const material = child.material
          material.opacity = 0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.3
        }
      })
    }
  })

  const getStatusColor = () => {
    if (needsReplacement) return '#ff8c00'
    if (breaker.status === 'closed') return '#00ff00'
    return '#ff4444'
  }

  const getBorderColor = () => {
    if (isSelected) return '#00ffff'
    if (needsReplacement) return '#ff8c00'
    if (hovered) return '#ffff00'
    return '#6b7280'
  }

  return (
    <group
      ref={groupRef}
      position={breaker.position}
      onClick={(e) => {
        e.stopPropagation()
        if (isSelected) {
          clearSelection()
        } else {
          selectBreaker(breaker.id)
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
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.5, 1, 1.5]} />
        <meshStandardMaterial color="#374151" />
      </mesh>

      <mesh position={[0, 1.8, 0]}>
        <boxGeometry args={[1.2, 1.6, 1]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>

      <mesh position={[0, 2.8, 0]}>
        <cylinderGeometry args={[0.15, 0.15, (breaker.status === 'closed' ? 1.5 : 0.3), 8]} />
        <meshStandardMaterial color={getStatusColor()} emissive={getStatusColor()} emissiveIntensity={0.5} />
      </mesh>

      <mesh position={[0, 3.8, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.3, 8]} />
        <meshStandardMaterial color="#ffd700" />
      </mesh>

      <mesh position={[0, 1.8, 0.51]}>
        <boxGeometry args={[0.8, 0.6, 0.05]} />
        <meshStandardMaterial 
          color={breaker.status === 'closed' ? '#00aa00' : '#aa0000'} 
          emissive={breaker.status === 'closed' ? '#00aa00' : '#aa0000'} 
          emissiveIntensity={0.3} 
        />
      </mesh>

      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.7, 1.2, 1.7]} />
        <meshBasicMaterial color={getBorderColor()} wireframe={true} transparent opacity={0.8} />
      </mesh>

      {(hovered || isSelected) && (
        <Html position={[0, 5, 0]} center distanceFactor={15}>
          <div style={{
            background: 'rgba(0, 20, 40, 0.95)',
            border: `2px solid ${getBorderColor()}`,
            borderRadius: '8px',
            padding: '12px',
            color: 'white',
            fontSize: '12px',
            minWidth: '160px',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.3)'
          }}>
            <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '8px', color: '#00ffff' }}>
              断路器 {breaker.id}
            </div>
            <div style={{ display: 'grid', gap: '4px' }}>
              <div>状态: <span style={{ color: getStatusColor(), fontWeight: 'bold' }}>
                {breaker.status === 'closed' ? '合闸' : '分闸'}
              </span></div>
              <div>操作次数: <span style={{ color: needsReplacement ? '#ff8c00' : '#fff' }}>
                {breaker.operationCount} / {breaker.maxOperations}
              </span></div>
              <div>寿命剩余: <span style={{ 
                color: lifePercent > 90 ? '#ff4444' : lifePercent > 70 ? '#ffaa00' : '#44ff44' 
              }}>
                {(100 - lifePercent).toFixed(1)}%
              </span></div>
            </div>
            {needsReplacement && (
              <div style={{ 
                marginTop: '8px', 
                padding: '4px', 
                background: 'rgba(255,140,0,0.3)', 
                borderRadius: '4px', 
                textAlign: 'center',
                color: '#ff8c00',
                fontWeight: 'bold'
              }}>
                ⚠️ 建议更换
              </div>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleBreaker(breaker.id)
              }}
              style={{
                marginTop: '8px',
                width: '100%',
                padding: '6px',
                background: breaker.status === 'closed' ? '#dc2626' : '#16a34a',
                border: 'none',
                borderRadius: '4px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              {breaker.status === 'closed' ? '分闸' : '合闸'}
            </button>
          </div>
        </Html>
      )}
    </group>
  )
}
