import { useGridStore } from '../store/gridStore'

export default function AlarmPanel() {
  const alarms = useGridStore(state => state.alarms)
  const dismissAlarm = useGridStore(state => state.dismissAlarm)

  if (alarms.length === 0) return null

  return (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      left: '20px',
      width: '380px',
      maxHeight: '300px',
      overflowY: 'auto',
      zIndex: 100
    }}>
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        border: '2px solid #ef4444',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 0 30px rgba(239, 68, 68, 0.3)'
      }}>
        <div style={{
          padding: '10px 16px',
          background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.3), rgba(127, 29, 29, 0.5))',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h3 style={{ margin: 0, color: '#ef4444', fontSize: '14px' }}>
            🚨 告警中心 ({alarms.length})
          </h3>
        </div>
        
        <div style={{ padding: '10px' }}>
          {alarms.slice().reverse().slice(0, 5).map(alarm => (
            <div key={alarm.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              padding: '10px',
              marginBottom: '8px',
              background: alarm.level === 'critical' 
                ? 'rgba(239, 68, 68, 0.1)' 
                : alarm.level === 'red'
                ? 'rgba(239, 68, 68, 0.15)'
                : 'rgba(59, 130, 246, 0.1)',
              border: `1px solid ${
                alarm.level === 'critical' ? 'rgba(239, 68, 68, 0.5)' : 
                alarm.level === 'red' ? 'rgba(239, 68, 68, 0.6)' :
                'rgba(59, 130, 246, 0.5)'
              }`,
              borderRadius: '8px'
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ 
                  fontSize: '12px', 
                  color: '#fff',
                  marginBottom: '4px'
                }}>
                  {alarm.message}
                </div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>
                  {alarm.time}
                </div>
              </div>
              <button
                onClick={() => dismissAlarm(alarm.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '2px 6px',
                  fontSize: '14px'
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
