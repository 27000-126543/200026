import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

export default function LoadTransferPath({ loadTransferPlan, towers, lines }) {
  const pathRef = useRef()
  const arrowRef = useRef()

  const pathPoints = useMemo(() => {
    if (!loadTransferPlan || !towers || !lines) return null

    const overloadedLine = lines.find(l => l.id === loadTransferPlan.overloadedLineId)
    const transferLine = lines.find(l => l.id === loadTransferPlan.transferLineId)

    if (!overloadedLine || !transferLine) return null

    const overloadedEndTower = towers.find(t => t.id === overloadedLine.to)
    const transferStartTower = towers.find(t => t.id === transferLine.from)

    if (!overloadedEndTower || !transferStartTower) return null

    const ep = overloadedEndTower.position
    const sp = transferStartTower.position

    const start = new THREE.Vector3(ep[0], ep[1] + 12, ep[2])
    const end = new THREE.Vector3(sp[0], sp[1] + 12, sp[2])

    const mid1 = start.clone()
    mid1.y += 8
    mid1.x += (end.x - start.x) * 0.3

    const mid2 = end.clone()
    mid2.y += 8
    mid2.x -= (end.x - start.x) * 0.3

    const curve = new THREE.CubicBezierCurve3(start, mid1, mid2, end)
    return curve.getPoints(50)
  }, [loadTransferPlan, towers, lines])

  const tubeGeometry = useMemo(() => {
    if (!pathPoints) return null
    const curve = new THREE.CatmullRomCurve3(pathPoints)
    return new THREE.TubeGeometry(curve, 64, 0.2, 8, false)
  }, [pathPoints])

  const arrowPosition = useMemo(() => {
    if (!pathPoints || pathPoints.length < 3) return null
    return pathPoints[Math.floor(pathPoints.length / 2)]
  }, [pathPoints])

  useFrame((state) => {
    if (pathRef.current) {
      pathRef.current.material.opacity = 0.6 + Math.sin(state.clock.elapsedTime * 2) * 0.2
    }
    if (arrowRef.current) {
      arrowRef.current.rotation.y = state.clock.elapsedTime * 2
    }
  })

  if (!loadTransferPlan || !tubeGeometry || !arrowPosition) return null

  return (
    <group>
      <mesh ref={pathRef} geometry={tubeGeometry}>
        <meshBasicMaterial
          color="#00ff00"
          transparent
          opacity={0.7}
          wireframe={true}
        />
      </mesh>

      <mesh geometry={tubeGeometry.clone()}>
        <meshBasicMaterial
          color="#00ff00"
          transparent
          opacity={0.3}
        />
      </mesh>

      <group ref={arrowRef} position={arrowPosition}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.8, 1.5, 6]} />
          <meshBasicMaterial color="#00ff00" transparent opacity={0.9} />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.8, 1.5, 6]} />
          <meshBasicMaterial color="#00ff00" transparent opacity={0.9} />
        </mesh>
      </group>

      <Html position={[arrowPosition.x, arrowPosition.y + 3, arrowPosition.z]} center distanceFactor={25}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(0, 255, 0, 0.2), rgba(0, 150, 0, 0.3))',
          border: '2px solid #00ff00',
          borderRadius: '8px',
          padding: '10px 16px',
          color: 'white',
          fontSize: '12px',
          whiteSpace: 'nowrap',
          boxShadow: '0 0 20px rgba(0, 255, 0, 0.5)',
          fontWeight: 'bold'
        }}>
          <div style={{ color: '#00ff00', marginBottom: '4px' }}>⚡ 负荷转移中</div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            {loadTransferPlan.overloadedLineId} → {loadTransferPlan.transferLineId}
          </div>
          <div style={{ fontSize: '11px', color: '#ffcc00', marginTop: '2px' }}>
            转移: {loadTransferPlan.transferAmount} MW
          </div>
        </div>
      </Html>
    </group>
  )
}
