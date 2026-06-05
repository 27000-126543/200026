import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

export default function TransmissionLine({ line, towers, isFault, isDeicing, isTransferPath }) {
  const lineRef = useRef()
  const deicingRef = useRef()

  const fromTower = towers.find(t => t.id === line.from)
  const toTower = towers.find(t => t.id === line.to)

  const startPos = fromTower ? fromTower.position : null
  const endPos = toTower ? toTower.position : null

  const curve = useMemo(() => {
    if (!startPos || !endPos) return null

    const start = new THREE.Vector3(startPos[0], startPos[1] + 10, startPos[2])
    const end = new THREE.Vector3(endPos[0], endPos[1] + 10, endPos[2])

    const mid = start.clone().add(end).multiplyScalar(0.5)
    mid.y -= 3

    return new THREE.QuadraticBezierCurve3(start, mid, end)
  }, [startPos ? startPos[0] : null, startPos ? startPos[2] : null, endPos ? endPos[0] : null, endPos ? endPos[2] : null])

  const tubeGeometry = useMemo(() => {
    if (!curve) return null
    return new THREE.TubeGeometry(curve, 64, 0.15, 8, false)
  }, [curve])

  const midPoint = useMemo(() => {
    if (!curve) return null
    return curve.getPoint(0.5)
  }, [curve])

  const fromSpherePos = useMemo(() => {
    if (!startPos) return null
    return [startPos[0], startPos[1] + 10, startPos[2]]
  }, [startPos ? startPos[0] : null, startPos ? startPos[2] : null])

  const toSpherePos = useMemo(() => {
    if (!endPos) return null
    return [endPos[0], endPos[1] + 10, endPos[2]]
  }, [endPos ? endPos[0] : null, endPos ? endPos[2] : null])

  useFrame((state) => {
    if (isFault && lineRef.current) {
      lineRef.current.material.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 5) * 0.3
    }
    if (isDeicing && deicingRef.current) {
      deicingRef.current.material.opacity = 0.6 + Math.sin(state.clock.elapsedTime * 3) * 0.4
    }
  })

  if (!fromTower || !toTower || !tubeGeometry || !midPoint || !fromSpherePos || !toSpherePos) return null

  const getLineColor = () => {
    if (isFault) return '#ff3333'
    if (isTransferPath) return '#00ff00'
    if (line.loadRate > 90) return '#ff8800'
    if (line.loadRate > 70) return '#ffcc00'
    return '#6699ff'
  }

  const lineColor = getLineColor()

  return (
    <group>
      <mesh ref={lineRef} geometry={tubeGeometry}>
        <meshStandardMaterial
          color={lineColor}
          emissive={lineColor}
          emissiveIntensity={isFault ? 0.5 : 0.2}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      {isTransferPath && (
        <mesh geometry={tubeGeometry.clone()}>
          <meshBasicMaterial
            color="#00ff00"
            transparent
            opacity={0.6}
            wireframe={true}
          />
        </mesh>
      )}

      {isDeicing && (
        <mesh ref={deicingRef} geometry={tubeGeometry.clone()}>
          <meshBasicMaterial
            color="#ff0000"
            transparent
            opacity={0.8}
            wireframe={true}
          />
        </mesh>
      )}

      <mesh position={fromSpherePos}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial
          color={isFault ? '#ff0000' : '#00ff00'}
          emissive={isFault ? '#ff0000' : '#00ff00'}
          emissiveIntensity={0.5}
        />
      </mesh>

      <mesh position={toSpherePos}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial
          color={isFault ? '#ff0000' : '#00ff00'}
          emissive={isFault ? '#ff0000' : '#00ff00'}
          emissiveIntensity={0.5}
        />
      </mesh>

      <Html position={[midPoint.x, midPoint.y + 1, midPoint.z]} center distanceFactor={20}>
        <div style={{
          background: 'rgba(0, 20, 40, 0.9)',
          border: `1px solid ${lineColor}`,
          borderRadius: '4px',
          padding: '4px 8px',
          color: 'white',
          fontSize: '10px',
          whiteSpace: 'nowrap',
          boxShadow: `0 0 10px ${lineColor}40`
        }}>
          <div style={{ fontWeight: 'bold', color: lineColor }}>{line.id}</div>
          <div>{line.voltage} | {typeof line.loadRate === 'number' ? line.loadRate.toFixed(0) : line.loadRate}%</div>
        </div>
      </Html>
    </group>
  )
}
