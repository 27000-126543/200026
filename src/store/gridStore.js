import { create } from 'zustand'

const towersData = [
  { id: 'T-001', position: [-60, 0, -40], voltage: '500kV', temperature: 42, loadRate: 75, lastInspection: '2026-05-28', faultRecords: ['2025-12-15 绝缘子损坏', '2026-03-20 导线磨损'] },
  { id: 'T-002', position: [-30, 0, -20], voltage: '500kV', temperature: 38, loadRate: 82, lastInspection: '2026-05-30', faultRecords: ['2026-01-10 雷击跳闸'] },
  { id: 'T-003', position: [0, 0, 0], voltage: '220kV', temperature: 45, loadRate: 88, lastInspection: '2026-05-25', faultRecords: ['2025-09-05 螺栓松动', '2026-02-18 覆冰跳闸', '2026-04-10 异物缠绕'] },
  { id: 'T-004', position: [30, 0, 20], voltage: '220kV', temperature: 40, loadRate: 95, lastInspection: '2026-05-29', faultRecords: ['2026-04-05 鸟害跳闸'] },
  { id: 'T-005', position: [60, 0, 40], voltage: '110kV', temperature: 36, loadRate: 68, lastInspection: '2026-06-01', faultRecords: [] },
  { id: 'T-006', position: [-40, 0, 30], voltage: '110kV', temperature: 44, loadRate: 72, lastInspection: '2026-05-26', faultRecords: ['2025-11-20 树障跳闸'] },
  { id: 'T-007', position: [40, 0, -30], voltage: '500kV', temperature: 48, loadRate: 92, lastInspection: '2026-05-27', faultRecords: ['2026-03-15 大风倒塔隐患'] },
  { id: 'T-008', position: [-10, 0, 45], voltage: '220kV', temperature: 41, loadRate: 70, lastInspection: '2026-05-31', faultRecords: [] },
]

const breakersData = [
  { id: 'B-001', substationId: 'S-001', position: [-5, 2, -5], status: 'closed', operationCount: 9850, maxOperations: 10000 },
  { id: 'B-002', substationId: 'S-001', position: [5, 2, -5], status: 'open', operationCount: 5620, maxOperations: 10000 },
  { id: 'B-003', substationId: 'S-001', position: [-5, 2, 5], status: 'closed', operationCount: 8900, maxOperations: 10000 },
  { id: 'B-004', substationId: 'S-001', position: [5, 2, 5], status: 'closed', operationCount: 9680, maxOperations: 10000 },
]

const linesData = [
  { id: 'L-001', from: 'T-001', to: 'T-002', voltage: '500kV', loadRate: 75, maxCapacity: 1000, currentLoad: 750, tripCount: 2 },
  { id: 'L-002', from: 'T-002', to: 'T-003', voltage: '500kV', loadRate: 82, maxCapacity: 1000, currentLoad: 820, tripCount: 1 },
  { id: 'L-003', from: 'T-003', to: 'T-004', voltage: '220kV', loadRate: 88, maxCapacity: 500, currentLoad: 440, tripCount: 3 },
  { id: 'L-004', from: 'T-004', to: 'T-005', voltage: '220kV', loadRate: 95, maxCapacity: 500, currentLoad: 475, tripCount: 1 },
  { id: 'L-005', from: 'T-003', to: 'T-006', voltage: '110kV', loadRate: 72, maxCapacity: 300, currentLoad: 216, tripCount: 1 },
  { id: 'L-006', from: 'T-006', to: 'T-008', voltage: '110kV', loadRate: 70, maxCapacity: 300, currentLoad: 210, tripCount: 0 },
  { id: 'L-007', from: 'T-002', to: 'T-007', voltage: '500kV', loadRate: 92, maxCapacity: 1000, currentLoad: 920, tripCount: 1 },
  { id: 'L-008', from: 'T-007', to: 'T-004', voltage: '500kV', loadRate: 85, maxCapacity: 1000, currentLoad: 850, tripCount: 0 },
]

const repairTeamsData = [
  { id: 'RT-001', name: '抢修一队', position: [20, 0.5, -10], status: 'idle', currentTask: null },
  { id: 'RT-002', name: '抢修二队', position: [-20, 0.5, 25], status: 'idle', currentTask: null },
  { id: 'RT-003', name: '抢修三队', position: [10, 0.5, 35], status: 'idle', currentTask: null },
]

const weatherData = {
  windSpeed: 18,
  iceThickness: 12,
  temperature: 8,
  humidity: 75,
}

const TIMEOUT_SECONDS = 900

export const useGridStore = create((set, get) => ({
  towers: towersData,
  breakers: breakersData,
  lines: linesData,
  repairTeams: repairTeamsData,
  weather: weatherData,
  selectedTower: null,
  selectedBreaker: null,
  faultLines: [],
  loadTransferPlan: null,
  repairOrders: [],
  activeRepairOrder: null,
  deicingActive: false,
  deicingLines: [],
  alarms: [],
  dispatchNotifications: [],
  timeoutAlerts: [],

  selectTower: (towerId) => set({ selectedTower: towerId }),
  selectBreaker: (breakerId) => set({ selectedBreaker: breakerId }),
  clearSelection: () => set({ selectedTower: null, selectedBreaker: null }),

  updateLoadRates: () => set((state) => {
    const newTowers = state.towers.map(tower => ({
      ...tower,
      loadRate: Math.max(50, Math.min(100, tower.loadRate + (Math.random() - 0.5) * 5)),
      temperature: Math.max(30, Math.min(60, tower.temperature + (Math.random() - 0.5) * 2)),
    }))
    const newLines = state.lines.map(line => ({
      ...line,
      loadRate: Math.max(50, Math.min(100, line.loadRate + (Math.random() - 0.5) * 5)),
      currentLoad: Math.max(100, line.currentLoad + (Math.random() - 0.5) * 30),
    }))
    return { towers: newTowers, lines: newLines }
  }),

  checkLoadTransfer: () => {
    const state = get()
    const overloadedLines = state.lines.filter(line => line.loadRate > 90)

    if (overloadedLines.length === 0) {
      if (state.loadTransferPlan && state.loadTransferPlan.status === 'pending') {
        set({ loadTransferPlan: null })
      }
      return
    }

    for (const overloadedLine of overloadedLines) {
      if (state.loadTransferPlan && state.loadTransferPlan.overloadedLineId === overloadedLine.id && state.loadTransferPlan.status !== 'rejected') {
        continue
      }

      const relatedTowerIds = [overloadedLine.from, overloadedLine.to]

      const adjacentLines = state.lines.filter(line =>
        line.id !== overloadedLine.id &&
        (relatedTowerIds.includes(line.from) || relatedTowerIds.includes(line.to)) &&
        line.loadRate < 80
      )

      if (adjacentLines.length === 0) continue

      adjacentLines.sort((a, b) => (a.loadRate - b.loadRate))

      const transferLine = adjacentLines[0]
      const overloadAmount = overloadedLine.currentLoad - overloadedLine.maxCapacity * 0.8
      const transferLineRemaining = transferLine.maxCapacity * 0.85 - transferLine.currentLoad

      if (transferLineRemaining <= 0) continue

      const transferAmount = Math.min(
        Math.max(overloadAmount, overloadedLine.maxCapacity * 0.05),
        transferLineRemaining
      )

      set({
        loadTransferPlan: {
          overloadedLineId: overloadedLine.id,
          transferLineId: transferLine.id,
          transferAmount: Math.round(transferAmount),
          originalLoadRate: Math.round(overloadedLine.loadRate),
          projectedLoadRate: Math.round(((overloadedLine.currentLoad - transferAmount) / overloadedLine.maxCapacity) * 100),
          transferLineOriginalRate: Math.round(transferLine.loadRate),
          transferLineProjectedRate: Math.round(((transferLine.currentLoad + transferAmount) / transferLine.maxCapacity) * 100),
          status: 'pending',
          createdAt: Date.now()
        },
        dispatchNotifications: [...state.dispatchNotifications, {
          id: Date.now(),
          type: 'load_transfer',
          message: `线路 ${overloadedLine.id} 负荷率${Math.round(overloadedLine.loadRate)}%超过90%，建议转移至${transferLine.id}`,
          time: new Date().toLocaleTimeString()
        }],
        alarms: [...state.alarms, {
          id: Date.now() + 1,
          type: 'overload',
          level: 'warning',
          message: `线路 ${overloadedLine.id} 负荷率${Math.round(overloadedLine.loadRate)}%超限，已生成转移方案`,
          time: new Date().toLocaleTimeString()
        }]
      })
      return
    }
  },

  approveLoadTransfer: () => set((state) => {
    if (!state.loadTransferPlan || state.loadTransferPlan.status !== 'pending') return {}

    const { overloadedLineId, transferLineId, transferAmount } = state.loadTransferPlan
    const newLines = state.lines.map(line => {
      if (line.id === overloadedLineId) {
        const newLoad = line.currentLoad - transferAmount
        return {
          ...line,
          currentLoad: newLoad,
          loadRate: Math.round((newLoad / line.maxCapacity) * 100)
        }
      }
      if (line.id === transferLineId) {
        const newLoad = line.currentLoad + transferAmount
        return {
          ...line,
          currentLoad: newLoad,
          loadRate: Math.round((newLoad / line.maxCapacity) * 100)
        }
      }
      return line
    })

    return {
      lines: newLines,
      loadTransferPlan: { ...state.loadTransferPlan, status: 'approved' },
      alarms: [...state.alarms, {
        id: Date.now(),
        type: 'load_transfer_approved',
        level: 'info',
        message: `负荷转移方案已批准：${overloadedLineId}→${transferLineId}，转移${transferAmount}MW`,
        time: new Date().toLocaleTimeString()
      }]
    }
  }),

  triggerFault: (lineId) => set((state) => {
    const line = state.lines.find(l => l.id === lineId)
    if (!line) return {}

    const availableTeam = state.repairTeams.find(t => t.status === 'idle')

    const repairOrder = availableTeam ? {
      id: `RO-${Date.now()}`,
      lineId,
      towerId: line.from,
      teamId: availableTeam.id,
      teamName: availableTeam.name,
      faultType: '线路跳闸',
      status: 'dispatched',
      createdAt: new Date().toLocaleTimeString(),
      createdAtTimestamp: Date.now(),
      expectedArrival: '15分钟',
      progress: [],
      progressUpdates: [],
      lastUpdateTime: Date.now(),
      progressTimeout: false,
      timeoutMinutes: 0
    } : null

    const newRepairTeams = state.repairTeams.map(team =>
      team.id === availableTeam?.id
        ? { ...team, status: 'busy', currentTask: repairOrder?.id }
        : team
    )

    return {
      faultLines: [...new Set([...state.faultLines, lineId])],
      lines: state.lines.map(l => l.id === lineId ? { ...l, tripCount: l.tripCount + 1 } : l),
      repairOrders: repairOrder ? [...state.repairOrders, repairOrder] : state.repairOrders,
      repairTeams: newRepairTeams,
      activeRepairOrder: repairOrder,
      alarms: [...state.alarms, {
        id: Date.now(),
        type: 'fault',
        level: 'critical',
        message: `线路 ${lineId} 发生故障跳闸，已派单至${availableTeam?.name || '无可用队伍'}`,
        time: new Date().toLocaleTimeString()
      }]
    }
  }),

  updateRepairProgress: (orderId, status, photoUrl, description) => set((state) => {
    const order = state.repairOrders.find(o => o.id === orderId)
    if (!order) return {}

    const now = Date.now()
    const progressUpdate = {
      time: new Date().toLocaleTimeString(),
      timestamp: now,
      status,
      photoUrl: photoUrl || null,
      description: description || ''
    }

    const updatedProgressUpdates = [...(order.progressUpdates || []), progressUpdate]
    const updatedProgress = [...(order.progress || []), { status, time: new Date().toLocaleTimeString() }]

    const updatedOrder = {
      ...order,
      status,
      progressUpdates: updatedProgressUpdates,
      progress: updatedProgress,
      lastUpdateTime: now,
      progressTimeout: false,
      timeoutMinutes: 0
    }

    const updatedActiveRepairOrder = state.activeRepairOrder && state.activeRepairOrder.id === orderId
      ? updatedOrder
      : state.activeRepairOrder

    return {
      repairOrders: state.repairOrders.map(o => o.id === orderId ? updatedOrder : o),
      activeRepairOrder: updatedActiveRepairOrder,
      timeoutAlerts: state.timeoutAlerts.filter(a => a.orderId !== orderId)
    }
  }),

  completeRepair: (orderId) => set((state) => {
    const order = state.repairOrders.find(o => o.id === orderId)
    if (!order) return {}

    return {
      faultLines: state.faultLines.filter(id => id !== order.lineId),
      repairOrders: state.repairOrders.map(o =>
        o.id === orderId ? { ...o, status: 'completed', progressTimeout: false } : o
      ),
      repairTeams: state.repairTeams.map(team =>
        team.currentTask === orderId ? { ...team, status: 'idle', currentTask: null } : team
      ),
      activeRepairOrder: null,
      timeoutAlerts: state.timeoutAlerts.filter(a => a.orderId !== orderId),
      alarms: [...state.alarms, {
        id: Date.now(),
        type: 'repair_complete',
        level: 'info',
        message: `线路 ${order.lineId} 抢修完成，已恢复供电`,
        time: new Date().toLocaleTimeString()
      }]
    }
  }),

  checkProgressTimeout: () => {
    const state = get()
    const now = Date.now()
    let newTimeoutAlerts = [...state.timeoutAlerts]
    let updatedActiveRepairOrder = state.activeRepairOrder
    let updatedRepairOrders = state.repairOrders
    let newAlarms = [...state.alarms]
    let hasChanges = false

    const activeOrders = state.repairOrders.filter(o => o.status !== 'completed' && o.lastUpdateTime)

    for (const order of activeOrders) {
      const elapsedSeconds = (now - order.lastUpdateTime) / 1000

      if (elapsedSeconds > TIMEOUT_SECONDS && !order.progressTimeout) {
        hasChanges = true
        const timeoutMinutes = elapsedSeconds / 60

        updatedRepairOrders = updatedRepairOrders.map(o =>
          o.id === order.id ? { ...o, progressTimeout: true, timeoutMinutes } : o
        )

        if (updatedActiveRepairOrder && updatedActiveRepairOrder.id === order.id) {
          updatedActiveRepairOrder = { ...updatedActiveRepairOrder, progressTimeout: true, timeoutMinutes }
        }

        const existingAlert = newTimeoutAlerts.find(a => a.orderId === order.id)
        if (!existingAlert) {
          newTimeoutAlerts = [...newTimeoutAlerts, {
            id: Date.now() + Math.random(),
            orderId: order.id,
            teamName: order.teamName,
            towerId: order.towerId,
            timeoutMinutes,
            triggeredAt: now
          }]

          newAlarms = [...newAlarms, {
            id: Date.now() + 1,
            type: 'timeout',
            level: 'critical',
            message: `抢修队${order.teamName}已超过15分钟未更新进度！工单${order.id}`,
            time: new Date().toLocaleTimeString()
          }]
        }
      }
    }

    if (hasChanges) {
      set({
        repairOrders: updatedRepairOrders,
        activeRepairOrder: updatedActiveRepairOrder,
        timeoutAlerts: newTimeoutAlerts,
        alarms: newAlarms
      })
    }
  },

  dismissTimeoutAlert: (orderId) => set((state) => ({
    timeoutAlerts: state.timeoutAlerts.filter(a => a.orderId !== orderId),
    activeRepairOrder: state.activeRepairOrder && state.activeRepairOrder.id === orderId
      ? { ...state.activeRepairOrder, progressTimeout: false }
      : state.activeRepairOrder,
    repairOrders: state.repairOrders.map(o =>
      o.id === orderId ? { ...o, progressTimeout: false } : o
    )
  })),

  checkWeatherRisk: () => set((state) => {
    const { windSpeed, iceThickness } = state.weather
    let riskLevel = 'normal'
    let riskTowers = []

    if (windSpeed > 25 || iceThickness > 20) {
      riskLevel = 'red'
      riskTowers = state.towers.filter((_, i) => i % 2 === 0).map(t => t.id)
    } else if (windSpeed > 15 || iceThickness > 10) {
      riskLevel = 'yellow'
      riskTowers = state.towers.filter((_, i) => i % 3 === 0).map(t => t.id)
    }

    if (riskLevel === 'red' && !state.deicingActive) {
      const riskLineIds = state.lines
        .filter(l => riskTowers.includes(l.from) || riskTowers.includes(l.to))
        .map(l => l.id)

      return {
        weatherRisk: { level: riskLevel, towers: riskTowers },
        deicingActive: true,
        deicingLines: riskLineIds.length > 0 ? riskLineIds : ['L-001', 'L-002'],
        alarms: [...state.alarms, {
          id: Date.now(),
          type: 'weather_risk',
          level: 'red',
          message: '检测到严重线路舞动风险，已自动启动直流融冰装置',
          time: new Date().toLocaleTimeString()
        }]
      }
    }

    if (riskLevel !== 'red' && state.deicingActive) {
      return {
        weatherRisk: { level: riskLevel, towers: riskTowers },
        deicingActive: false,
        deicingLines: []
      }
    }

    return {
      weatherRisk: { level: riskLevel, towers: riskTowers }
    }
  }),

  updateWeather: (newWeather) => set((state) => ({
    weather: { ...state.weather, ...newWeather }
  })),

  toggleBreaker: (breakerId) => set((state) => ({
    breakers: state.breakers.map(b =>
      b.id === breakerId
        ? { ...b, status: b.status === 'closed' ? 'open' : 'closed', operationCount: b.operationCount + 1 }
        : b
    )
  })),

  dismissNotification: (id) => set((state) => ({
    dispatchNotifications: state.dispatchNotifications.filter(n => n.id !== id)
  })),

  dismissAlarm: (id) => set((state) => ({
    alarms: state.alarms.filter(a => a.id !== id)
  }))
}))
