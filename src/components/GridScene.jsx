import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sky, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { useGridStore } from '../store/gridStore'
import TransmissionTower from './TransmissionTower'
import TransmissionLine from './TransmissionLine'
import Substation from './Substation'
import DistributionRoom from './DistributionRoom'
import CommandCenter from './CommandCenter'
import RepairVehicle from './RepairVehicle'
import RepairRoute from './RepairRoute'
import LoadTransferPath from './LoadTransferPath'

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300, 50, 50]} />
      <meshStandardMaterial color="#1a202c" />
    </mesh>
  )
}

function GridFloor() {
  const planeRef = useRef()
  
  useFrame((state) => {
    if (planeRef.current) {
      planeRef.current.material.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1
    }
  })

  return (
    <group>
      <gridHelper args={[200, 50, 0x4a90d9, 0x2d3748]} />
      <mesh ref={planeRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.8} />
      </mesh>
    </group>
  )
}

function SceneContent() {
  const towers = useGridStore(state => state.towers)
  const lines = useGridStore(state => state.lines)
  const faultLines = useGridStore(state => state.faultLines)
  const loadTransferPlan = useGridStore(state => state.loadTransferPlan)
  const repairTeams = useGridStore(state => state.repairTeams)
  const deicingActive = useGridStore(state => state.deicingActive)
  const deicingLines = useGridStore(state => state.deicingLines)
  const activeRepairOrder = useGridStore(state => state.activeRepairOrder)
  const selectedTower = useGridStore(state => state.selectedTower)
  const weatherRisk = useGridStore(state => state.weatherRisk)

  const getTargetPosition = (order) => {
    if (!order) return null
    const tower = towers.find(t => t.id === order.towerId)
    return tower?.position
  }

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[50, 50, 50]} intensity={1} castShadow />
      <pointLight position={[0, 30, 0]} intensity={0.5} color="#4a90d9" />
      
      <Sky sunPosition={[100, 50, 100]} />
      <Stars radius={100} depth={50} count={3000} factor={4} />

      <Ground />
      <GridFloor />

      <Substation />

      {towers.map(tower => (
        <TransmissionTower
          key={tower.id}
          tower={tower}
          isSelected={selectedTower === tower.id}
          isRisk={weatherRisk?.towers?.includes(tower.id)}
        />
      ))}

      {lines.map(line => (
        <TransmissionLine
          key={line.id}
          line={line}
          towers={towers}
          isFault={faultLines.includes(line.id)}
          isDeicing={deicingActive && deicingLines.includes(line.id)}
          isTransferPath={loadTransferPlan?.transferLineId === line.id && loadTransferPlan?.status === 'approved'}
        />
      ))}

      <DistributionRoom />
      <CommandCenter />

      {repairTeams.map(team => (
        <RepairVehicle
          key={team.id}
          team={team}
          targetPosition={team.currentTask ? getTargetPosition(activeRepairOrder) : null}
        />
      ))}

      {activeRepairOrder && (() => {
        const team = repairTeams.find(t => t.id === activeRepairOrder.teamId)
        const target = getTargetPosition(activeRepairOrder)
        if (!team || !target) return null
        return (
          <RepairRoute
            startPosition={team.position}
            endPosition={target}
          />
        )
      })()}

      {loadTransferPlan && loadTransferPlan.status === 'approved' && (
        <LoadTransferPath
          loadTransferPlan={loadTransferPlan}
          towers={towers}
          lines={lines}
        />
      )}
    </>
  )
}

export default function GridScene() {
  return (
    <Canvas
      camera={{ position: [80, 60, 80], fov: 60 }}
      shadows
      gl={{ antialias: true }}
    >
      <SceneContent />
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        maxPolarAngle={Math.PI / 2.1}
        minDistance={20}
        maxDistance={200}
      />
    </Canvas>
  )
}
