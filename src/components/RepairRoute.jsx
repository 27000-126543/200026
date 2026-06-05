import { useMemo } from 'react'
import * as THREE from 'three'

export default function RepairRoute({ startPosition, endPosition }) {
  const points = useMemo(() => {
    if (!startPosition || !endPosition) return null
    
    const start = new THREE.Vector3(...startPosition)
    const end = new THREE.Vector3(...endPosition)
    
    const mid1 = start.clone()
    mid1.x += (end.x - start.x) * 0.3
    mid1.z += (end.z - start.z) * 0.2
    
    const mid2 = start.clone()
    mid2.x += (end.x - start.x) * 0.7
    mid2.z += (end.z - start.z) * 0.8
    
    const curve = new THREE.CatmullRomCurve3([start, mid1, mid2, end])
    return curve.getPoints(100)
  }, [startPosition, endPosition])

  const lineGeometry = useMemo(() => {
    if (!points) return null
    return new THREE.BufferGeometry().setFromPoints(points)
  }, [points])

  if (!points || !lineGeometry) return null

  return (
    <group>
      <line>
        <primitive object={lineGeometry} attach="geometry" />
        <lineBasicMaterial
          color="#3b82f6"
          linewidth={4}
          transparent
          opacity={0.8}
        />
      </line>
      
      <line>
        <primitive object={lineGeometry} attach="geometry" />
        <lineDashedMaterial
          color="#60a5fa"
          linewidth={2}
          dashSize={2}
          gapSize={1}
          transparent
          opacity={0.6}
        />
      </line>

      <mesh position={endPosition.map((v, i) => i === 1 ? v + 1 : v)}>
        <cylinderGeometry args={[0.5, 0.5, 2, 8]} />
        <meshStandardMaterial color="#3b82f6" transparent opacity={0.6} />
      </mesh>
      <mesh position={endPosition.map((v, i) => i === 1 ? v + 2.5 : v)}>
        <coneGeometry args={[0.8, 1.5, 8]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
    </group>
  )
}
