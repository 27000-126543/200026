import { useState } from 'react'
import { useGridStore } from '../store/gridStore'
import { exportGridDailyReport, exportFaultStatistics } from '../utils/excelExport'

export default function ControlPanel() {
  const [expanded, setExpanded] = useState(true)
  const lines = useGridStore(state => state.lines)
  const towers = useGridStore(state => state.towers)
  const weather = useGridStore(state => state.weather)
  const loadTransferPlan = useGridStore(state => state.loadTransferPlan)
  const approveLoadTransfer = useGridStore(state => state.approveLoadTransfer)
  const triggerFault = useGridStore(state => state.triggerFault)
  const updateWeather = useGridStore(state => state.updateWeather)
  const deicingActive = useGridStore(state => state.deicingActive)
  const repairTeams = useGridStore(state => state.repairTeams)

  return (
    <div style={{
      position: 'absolute',
      top: '80px',
      right: '20px',
      width: '360px',
      background: 'rgba(15, 23, 42, 0.95)',
      border: '2px solid #4a90d9',
      borderRadius: '12px',
      color: 'white',
      boxShadow: '0 0 30px rgba(74, 144, 217, 0.3)',
      zIndex: 100,
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '12px 20px',
        background: 'linear-gradient(90deg, #1e3a5f, #0f2744)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer'
      }} onClick={() => setExpanded(!expanded)}>
        <h3 style={{ margin: 0, color: '#00ffff', fontSize: '16px' }}>
          ⚙️ 控制面板
        </h3>
        <span style={{ color: '#64748b' }}>{expanded ? '▼' : '▲'}</span>
      </div>

      {expanded && (
        <div style={{ padding: '16px', maxHeight: '70vh', overflowY: 'auto' }}>
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#4ade80', fontSize: '14px' }}>
              🌤️ 气象数据
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{
                background: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '8px',
                padding: '10px'
              }}>
                <div style={{ fontSize: '11px', color: '#64748b' }}>风速</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>
                  {weather.windSpeed} m/s
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  value={weather.windSpeed}
                  onChange={(e) => updateWeather({ windSpeed: Number(e.target.value) })}
                  style={{ width: '100%', marginTop: '8px' }}
                />
              </div>
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                padding: '10px'
              }}>
                <div style={{ fontSize: '11px', color: '#64748b' }}>覆冰厚度</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ef4444' }}>
                  {weather.iceThickness} mm
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={weather.iceThickness}
                  onChange={(e) => updateWeather({ iceThickness: Number(e.target.value) })}
                  style={{ width: '100%', marginTop: '8px' }}
                />
              </div>
              <div style={{
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                borderRadius: '8px',
                padding: '10px'
              }}>
                <div style={{ fontSize: '11px', color: '#64748b' }}>温度</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#fbbf24' }}>
                  {weather.temperature}°C
                </div>
              </div>
              <div style={{
                background: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '8px',
                padding: '10px'
              }}>
                <div style={{ fontSize: '11px', color: '#64748b' }}>湿度</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#22c55e' }}>
                  {weather.humidity}%
                </div>
              </div>
            </div>
            {deicingActive && (
              <div style={{
                marginTop: '10px',
                padding: '8px',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid #ef4444',
                borderRadius: '6px',
                textAlign: 'center',
                color: '#ef4444',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                🔥 直流融冰装置运行中
              </div>
            )}
          </div>

          {loadTransferPlan && loadTransferPlan.status === 'pending' && (
            <div style={{
              marginBottom: '20px',
              padding: '14px',
              background: 'rgba(251, 191, 36, 0.1)',
              border: '2px solid #fbbf24',
              borderRadius: '8px'
            }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#fbbf24', fontSize: '14px' }}>
                ⚡ 负荷转移方案待审批
              </h4>
              <div style={{ fontSize: '12px', color: '#cbd5e1', marginBottom: '10px' }}>
                <div>过载线路: {loadTransferPlan.overloadedLineId}</div>
                <div>转移线路: {loadTransferPlan.transferLineId}</div>
                <div>转移容量: {loadTransferPlan.transferAmount} MW</div>
                <div>预计负荷率: {loadTransferPlan.originalLoadRate}% → {loadTransferPlan.projectedLoadRate}%</div>
              </div>
              <button
                onClick={approveLoadTransfer}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: 'linear-gradient(90deg, #16a34a, #15803d)',
                  border: 'none',
                  borderRadius: '6px',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                ✓ 批准执行
              </button>
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#a855f7', fontSize: '14px' }}>
              🚗 抢修队伍状态
            </h4>
            <div style={{ display: 'grid', gap: '8px' }}>
              {repairTeams.map(team => (
                <div key={team.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  background: 'rgba(168, 85, 247, 0.1)',
                  border: '1px solid rgba(168, 85, 247, 0.3)',
                  borderRadius: '6px'
                }}>
                  <span style={{ fontWeight: 'bold' }}>{team.name}</span>
                  <span style={{
                    padding: '2px 10px',
                    borderRadius: '10px',
                    fontSize: '11px',
                    background: team.status === 'idle' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: team.status === 'idle' ? '#22c55e' : '#ef4444'
                  }}>
                    {team.status === 'idle' ? '待命' : '执行任务'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#f59e0b', fontSize: '14px' }}>
              🚨 模拟故障
            </h4>
            <div style={{ display: 'grid', gap: '8px' }}>
              {lines.slice(0, 4).map(line => (
                <button
                  key={line.id}
                  onClick={() => triggerFault(line.id)}
                  style={{
                    padding: '10px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '6px',
                    color: '#ef4444',
                    cursor: 'pointer',
                    fontSize: '12px',
                    textAlign: 'left'
                  }}
                >
                  触发 {line.id} 故障跳闸
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#0ea5e9', fontSize: '14px' }}>
              📊 数据导出
            </h4>
            <div style={{ display: 'grid', gap: '8px' }}>
              <button
                onClick={() => exportGridDailyReport(lines)}
                style={{
                  padding: '12px',
                  background: 'linear-gradient(90deg, #0ea5e9, #0284c7)',
                  border: 'none',
                  borderRadius: '6px',
                  color: 'white',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                📥 导出电网运行日报 Excel
              </button>
              <button
                onClick={() => exportFaultStatistics(towers)}
                style={{
                  padding: '12px',
                  background: 'linear-gradient(90deg, #8b5cf6, #7c3aed)',
                  border: 'none',
                  borderRadius: '6px',
                  color: 'white',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                📥 导出铁塔故障统计 Excel
              </button>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 12px 0', color: '#22d3ee', fontSize: '14px' }}>
              🔌 线路负荷监控
            </h4>
            <div style={{ display: 'grid', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
              {lines.map(line => (
                <div key={line.id} style={{
                  padding: '10px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid #334155',
                  borderRadius: '6px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 'bold' }}>{line.id}</span>
                    <span style={{
                      fontSize: '11px',
                      color: line.loadRate > 90 ? '#ef4444' : line.loadRate > 70 ? '#f59e0b' : '#22c55e'
                    }}>
                      {line.loadRate.toFixed(1)}%
                    </span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '6px',
                    background: '#1e293b',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${Math.min(line.loadRate, 100)}%`,
                      height: '100%',
                      background: line.loadRate > 90 ? '#ef4444' : line.loadRate > 70 ? '#f59e0b' : '#22c55e',
                      borderRadius: '3px',
                      transition: 'width 0.3s'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
