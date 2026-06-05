import { useEffect, useState, useRef, useCallback } from 'react'
import { useGridStore } from '../store/gridStore'

export default function TimeoutAlert() {
  const timeoutAlerts = useGridStore(state => state.timeoutAlerts)
  const activeRepairOrder = useGridStore(state => state.activeRepairOrder)
  const repairOrders = useGridStore(state => state.repairOrders)
  const dismissTimeoutAlert = useGridStore(state => state.dismissTimeoutAlert)
  const [dismissedIds, setDismissedIds] = useState(new Set())
  const audioContextRef = useRef(null)

  useEffect(() => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      } catch (e) {}
    }
  }, [])

  const playAlertSound = useCallback(() => {
    if (!audioContextRef.current) return
    const ctx = audioContextRef.current
    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const playTone = (freq, startTime, duration) => {
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.frequency.value = freq
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime + startTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startTime + duration)

      oscillator.start(ctx.currentTime + startTime)
      oscillator.stop(ctx.currentTime + startTime + duration)
    }

    playTone(880, 0, 0.15)
    playTone(660, 0.2, 0.15)
    playTone(880, 0.4, 0.15)
    playTone(660, 0.6, 0.15)
    playTone(880, 0.8, 0.3)
  }, [])

  const [lastAlertCount, setLastAlertCount] = useState(0)

  useEffect(() => {
    const newAlerts = timeoutAlerts.filter(a => !dismissedIds.has(a.orderId))
    if (newAlerts.length > lastAlertCount) {
      playAlertSound()
    }
    setLastAlertCount(newAlerts.length)
  }, [timeoutAlerts.length, dismissedIds, playAlertSound])

  const handleDismiss = (orderId) => {
    dismissTimeoutAlert(orderId)
    setDismissedIds(prev => new Set([...prev, orderId]))
  }

  const visibleAlerts = timeoutAlerts.filter(a => !dismissedIds.has(a.orderId))

  if (visibleAlerts.length === 0) return null

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(255, 0, 0, 0.3)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      animation: 'fadeIn 0.3s ease-in'
    }}>
      {visibleAlerts.map((alert) => {
        const order = repairOrders.find(o => o.id === alert.orderId)
        if (!order) return null

        const lastProgress = order.progressUpdates && order.progressUpdates.length > 0
          ? order.progressUpdates[order.progressUpdates.length - 1]
          : null

        return (
          <div key={alert.orderId} style={{
            background: 'linear-gradient(135deg, #1a0a0a, #3d0000)',
            border: '4px solid #ff0000',
            borderRadius: '16px',
            padding: '40px',
            maxWidth: '500px',
            width: '90%',
            textAlign: 'center',
            boxShadow: '0 0 50px rgba(255, 0, 0, 0.8), 0 0 100px rgba(255, 0, 0, 0.4)',
            animation: 'pulse 1s infinite',
            margin: '10px'
          }}>
            <div style={{
              fontSize: '80px',
              marginBottom: '20px',
              animation: 'shake 0.5s infinite'
            }}>
              ⚠️
            </div>

            <h2 style={{
              color: '#ff0000',
              fontSize: '28px',
              margin: '0 0 20px 0',
              fontWeight: 'bold',
              textShadow: '0 0 20px rgba(255, 0, 0, 0.8)'
            }}>
              抢修进度超时提醒
            </h2>

            <div style={{
              background: 'rgba(255, 0, 0, 0.1)',
              border: '1px solid #ff4444',
              borderRadius: '8px',
              padding: '20px',
              marginBottom: '20px'
            }}>
              <div style={{ color: '#ffcccc', marginBottom: '12px', fontSize: '16px' }}>
                <strong>工单编号：</strong>
                <span style={{ color: '#ffffff' }}>{order.id}</span>
              </div>
              <div style={{ color: '#ffcccc', marginBottom: '12px', fontSize: '16px' }}>
                <strong>故障位置：</strong>
                <span style={{ color: '#ffffff' }}>{order.towerId}</span>
              </div>
              <div style={{ color: '#ffcccc', marginBottom: '12px', fontSize: '16px' }}>
                <strong>抢修队伍：</strong>
                <span style={{ color: '#ffffff' }}>{order.teamName}</span>
              </div>
              <div style={{ color: '#ffcccc', marginBottom: '12px', fontSize: '16px' }}>
                <strong>当前进度：</strong>
                <span style={{ color: '#ffcc00' }}>{lastProgress ? lastProgress.status : '已派单'}</span>
              </div>
              <div style={{ color: '#ffcccc', fontSize: '16px' }}>
                <strong>超时时间：</strong>
                <span style={{ color: '#ff0000', fontWeight: 'bold', fontSize: '18px' }}>
                  {Math.floor(alert.timeoutMinutes)}分{Math.floor((alert.timeoutMinutes % 1) * 60)}秒
                </span>
              </div>
            </div>

            <p style={{
              color: '#ffcc00',
              fontSize: '14px',
              marginBottom: '25px',
              lineHeight: '1.6'
            }}>
              ⚡ 抢修队已超过15分钟未更新进度！<br />
              请立即联系现场负责人确认抢修状况！
            </p>

            <button
              onClick={() => handleDismiss(alert.orderId)}
              style={{
                background: 'linear-gradient(135deg, #ff4444, #cc0000)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '15px 40px',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(255, 0, 0, 0.4)',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'scale(1.05)'
                e.target.style.boxShadow = '0 6px 20px rgba(255, 0, 0, 0.6)'
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'scale(1)'
                e.target.style.boxShadow = '0 4px 15px rgba(255, 0, 0, 0.4)'
              }}
            >
              我已知晓，立即处理
            </button>
          </div>
        )
      })}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  )
}
