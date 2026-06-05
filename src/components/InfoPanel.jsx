import { useGridStore } from '../store/gridStore'

export default function InfoPanel() {
  const selectedTower = useGridStore(state => state.selectedTower)
  const towers = useGridStore(state => state.towers)
  const clearSelection = useGridStore(state => state.clearSelection)

  const tower = towers.find(t => t.id === selectedTower)

  if (!tower) return null

  return (
    <div style={{
      position: 'absolute',
      top: '80px',
      left: '20px',
      width: '320px',
      background: 'rgba(15, 23, 42, 0.95)',
      border: '2px solid #4a90d9',
      borderRadius: '12px',
      padding: '20px',
      color: 'white',
      boxShadow: '0 0 30px rgba(74, 144, 217, 0.3)',
      zIndex: 100
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ margin: 0, color: '#00ffff', fontSize: '18px' }}>
          🗼 铁塔详情
        </h3>
        <button
          onClick={clearSelection}
          style={{
            background: 'transparent',
            border: '1px solid #64748b',
            color: '#94a3b8',
            borderRadius: '4px',
            padding: '4px 12px',
            cursor: 'pointer'
          }}
        >
          ✕
        </button>
      </div>

      <div style={{ display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#94a3b8' }}>铁塔编号</span>
          <span style={{ fontWeight: 'bold', color: '#00ffff' }}>{tower.id}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#94a3b8' }}>电压等级</span>
          <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>{tower.voltage}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#94a3b8' }}>导线温度</span>
          <span style={{ 
            fontWeight: 'bold',
            color: tower.temperature > 45 ? '#ef4444' : '#22c55e'
          }}>
            {tower.temperature}°C
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#94a3b8' }}>实时负荷率</span>
          <span style={{ 
            fontWeight: 'bold',
            color: tower.loadRate > 90 ? '#ef4444' : tower.loadRate > 70 ? '#f59e0b' : '#22c55e'
          }}>
            {tower.loadRate.toFixed(1)}%
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#94a3b8' }}>最近巡检</span>
          <span>{tower.lastInspection}</span>
        </div>
      </div>

      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #334155' }}>
        <h4 style={{ margin: '0 0 12px 0', color: '#f59e0b' }}>
          📋 历史故障记录 ({tower.faultRecords.length})
        </h4>
        {tower.faultRecords.length > 0 ? (
          <div style={{ display: 'grid', gap: '8px', maxHeight: '150px', overflowY: 'auto' }}>
            {tower.faultRecords.map((record, i) => (
              <div key={i} style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '6px',
                padding: '8px 12px',
                fontSize: '12px'
              }}>
                {record}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: '#64748b', fontSize: '12px' }}>
            暂无故障记录
          </div>
        )}
      </div>
    </div>
  )
}
