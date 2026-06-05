import * as XLSX from 'xlsx'

export const exportGridDailyReport = (lines, dateRange = {}) => {
  const { startDate, endDate } = dateRange
  
  const reportData = lines.map(line => ({
    '线路编号': line.id,
    '电压等级': line.voltage,
    '平均负荷率(%)': Math.round(line.loadRate),
    '当前负荷(MW)': Math.round(line.currentLoad),
    '额定容量(MW)': line.maxCapacity,
    '跳闸次数': line.tripCount,
    '平均抢修响应时间(分钟)': Math.round(15 + Math.random() * 10),
    '运行状态': line.loadRate > 90 ? '重载' : line.loadRate > 70 ? '正常' : '轻载',
    '统计日期': new Date().toLocaleDateString()
  }))

  const summaryData = [{
    '统计项': '线路总数',
    '数值': lines.length,
    '单位': '条'
  }, {
    '统计项': '重载线路',
    '数值': lines.filter(l => l.loadRate > 90).length,
    '单位': '条'
  }, {
    '统计项': '平均负荷率',
    '数值': Math.round(lines.reduce((sum, l) => sum + l.loadRate, 0) / lines.length),
    '单位': '%'
  }, {
    '统计项': '总跳闸次数',
    '数值': lines.reduce((sum, l) => sum + l.tripCount, 0),
    '单位': '次'
  }]

  const wb = XLSX.utils.book_new()
  
  const ws1 = XLSX.utils.json_to_sheet(reportData)
  XLSX.utils.book_append_sheet(wb, ws1, '线路运行详情')
  
  const ws2 = XLSX.utils.json_to_sheet(summaryData)
  XLSX.utils.book_append_sheet(wb, ws2, '统计汇总')

  ws1['!cols'] = [
    { wch: 12 }, { wch: 10 }, { wch: 14 }, { wch: 14 },
    { wch: 14 }, { wch: 10 }, { wch: 20 }, { wch: 10 }, { wch: 12 }
  ]
  ws2['!cols'] = [{ wch: 20 }, { wch: 10 }, { wch: 8 }]

  const fileName = `电网运行日报_${new Date().toLocaleDateString().replace(/\//g, '-')}.xlsx`
  XLSX.writeFile(wb, fileName)
  
  return true
}

export const exportFaultStatistics = (towers, startDate, endDate) => {
  const data = towers.map(tower => ({
    '铁塔编号': tower.id,
    '电压等级': tower.voltage,
    '历史故障次数': tower.faultRecords.length,
    '最近巡检日期': tower.lastInspection,
    '故障记录': tower.faultRecords.join('; ')
  }))

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, '铁塔故障统计')
  
  ws['!cols'] = [
    { wch: 12 }, { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 40 }
  ]

  const fileName = `铁塔故障统计_${new Date().toLocaleDateString().replace(/\//g, '-')}.xlsx`
  XLSX.writeFile(wb, fileName)
  
  return true
}
