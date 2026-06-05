import { useEffect } from 'react'
import { useGridStore } from './store/gridStore'
import GridScene from './components/GridScene'
import Header from './components/Header'
import InfoPanel from './components/InfoPanel'
import ControlPanel from './components/ControlPanel'
import AlarmPanel from './components/AlarmPanel'
import RepairOrderPanel from './components/RepairOrderPanel'
import TimeoutAlert from './components/TimeoutAlert'

export default function App() {
  const updateLoadRates = useGridStore(state => state.updateLoadRates)
  const checkLoadTransfer = useGridStore(state => state.checkLoadTransfer)
  const checkWeatherRisk = useGridStore(state => state.checkWeatherRisk)
  const checkProgressTimeout = useGridStore(state => state.checkProgressTimeout)

  useEffect(() => {
    const loadInterval = setInterval(() => {
      updateLoadRates()
    }, 3000)

    const transferInterval = setInterval(() => {
      checkLoadTransfer()
    }, 5000)

    const weatherInterval = setInterval(() => {
      checkWeatherRisk()
    }, 5000)

    const timeoutInterval = setInterval(() => {
      checkProgressTimeout()
    }, 10000)

    checkWeatherRisk()

    return () => {
      clearInterval(loadInterval)
      clearInterval(transferInterval)
      clearInterval(weatherInterval)
      clearInterval(timeoutInterval)
    }
  }, [updateLoadRates, checkLoadTransfer, checkWeatherRisk, checkProgressTimeout])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <GridScene />
      <Header />
      <InfoPanel />
      <ControlPanel />
      <AlarmPanel />
      <RepairOrderPanel />
      <TimeoutAlert />

      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(15, 23, 42, 0.9)',
        border: '1px solid #334155',
        borderRadius: '8px',
        padding: '10px 20px',
        color: '#94a3b8',
        fontSize: '12px',
        zIndex: 100
      }}>
        鼠标左键旋转 | 滚轮缩放 | 右键平移 | 点击铁塔查看详情 | 使用右侧控制面板进行操作
      </div>
    </div>
  )
}
