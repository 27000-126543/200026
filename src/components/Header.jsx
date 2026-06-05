import { useState, useEffect } from 'react'
import { useGridStore } from '../store/gridStore'

export default function Header() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const towers = useGridStore(state => state.towers)
  const lines = useGridStore(state => state.lines)
  const faultLines = useGridStore(state => state.faultLines)
  const deicingActive = useGridStore(state => state.deicingActive)
  const repairTeams = useGridStore(state => state.repairTeams)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const avgLoadRate = lines.reduce((sum, l) => sum + l.loadRate, 0) / lines.length
  const busyTeams = repairTeams.filter(t => t.status === 'busy').length

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '60px',
      background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.98) 0%, rgba(15, 23, 42, 0.8) 100%)',
      borderBottom: '2px solid #4a90d9',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 30px',
      zIndex: 1000,
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <h1 style={{
          margin: 0,
          fontSize: '22px',
          fontWeight: 'bold',
          background: 'linear-gradient(90deg, #00ffff, #4a90d9)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          ⚡ 3D智慧电网调度与应急抢修可视化平台
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>系统状态:</span>
          <span style={{
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 'bold',
            background: faultLines.length > 0 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)',
            color: faultLines.length > 0 ? '#ef4444' : '#22c55e'
          }}>
            {faultLines.length > 0 ? '有故障' : '运行正常'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>铁塔:</span>
          <span style={{ color: '#00ffff', fontWeight: 'bold' }}>{towers.length}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>线路:</span>
          <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>{lines.length}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>平均负荷:</span>
          <span style={{ 
            fontWeight: 'bold',
            color: avgLoadRate > 80 ? '#ef4444' : avgLoadRate > 60 ? '#f59e0b' : '#22c55e'
          }}>
            {avgLoadRate.toFixed(1)}%
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>抢修队伍:</span>
          <span style={{ color: '#a855f7', fontWeight: 'bold' }}>
            {busyTeams}/{repairTeams.length}
          </span>
        </div>

        {deicingActive && (
          <div style={{
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 'bold',
            background: 'rgba(239, 68, 68, 0.2)',
            color: '#ef4444',
            animation: 'pulse 1s infinite'
          }}>
            🔥 融冰运行中
          </div>
        )}

        <div style={{
          color: '#e2e8f0',
          fontSize: '14px',
          fontWeight: '500',
          fontFamily: 'monospace'
        }}>
          {currentTime.toLocaleString('zh-CN')}
        </div>
      </div>
    </div>
  )
}
