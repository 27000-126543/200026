import { useState } from 'react'
import { useGridStore } from '../store/gridStore'

export default function RepairOrderPanel() {
  const activeRepairOrder = useGridStore(state => state.activeRepairOrder)
  const updateRepairProgress = useGridStore(state => state.updateRepairProgress)
  const completeRepair = useGridStore(state => state.completeRepair)
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progressDescription, setProgressDescription] = useState('')

  const progressSteps = [
    { id: 'traveling', label: '赶往现场' },
    { id: 'arrived', label: '到达现场' },
    { id: 'inspecting', label: '故障排查' },
    { id: 'repairing', label: '抢修作业' },
    { id: 'testing', label: '测试送电' }
  ]

  const getCurrentStepIndex = () => {
    if (!activeRepairOrder?.progressUpdates) return -1
    const lastUpdate = activeRepairOrder.progressUpdates[activeRepairOrder.progressUpdates.length - 1]
    if (!lastUpdate) return -1
    return progressSteps.findIndex(s => s.id === lastUpdate.status)
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setSelectedPhoto(url)
    }
  }

  const uploadFile = async (file) => {
    if (!file) return null
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('photo', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        setUploading(false)
        return data.url
      } else {
        setUploading(false)
        return URL.createObjectURL(file)
      }
    } catch (err) {
      setUploading(false)
      return URL.createObjectURL(file)
    }
  }

  const handleUpdateProgress = async (status) => {
    if (!activeRepairOrder) return
    let photoUrl = null
    if (selectedFile) {
      photoUrl = await uploadFile(selectedFile)
    }
    updateRepairProgress(
      activeRepairOrder.id,
      status,
      photoUrl,
      progressDescription || `已完成：${progressSteps.find(s => s.id === status)?.label}`
    )
    setSelectedPhoto(null)
    setSelectedFile(null)
    setProgressDescription('')
  }

  const handleComplete = () => {
    if (activeRepairOrder) {
      completeRepair(activeRepairOrder.id)
    }
  }

  if (!activeRepairOrder) {
    return (
      <div style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '380px',
        background: 'rgba(0, 20, 40, 0.95)',
        border: '1px solid #2d3748',
        borderRadius: '12px',
        padding: '20px',
        color: 'white'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#4a90d9', fontSize: '16px' }}>
          📋 抢修工单
        </h3>
        <div style={{ color: '#718096', textAlign: 'center', padding: '40px 20px' }}>
          当前无待处理抢修工单
        </div>
      </div>
    )
  }

  const currentStepIndex = getCurrentStepIndex()

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '400px',
      background: 'rgba(0, 20, 40, 0.95)',
      border: `2px solid ${activeRepairOrder.progressTimeout ? '#ff0000' : '#ff8800'}`,
      borderRadius: '12px',
      padding: '20px',
      color: 'white',
      boxShadow: activeRepairOrder.progressTimeout
        ? '0 0 20px rgba(255, 0, 0, 0.5)'
        : '0 0 20px rgba(255, 136, 0, 0.3)',
      maxHeight: '70vh',
      overflowY: 'auto'
    }}>
      <h3 style={{
        margin: '0 0 15px 0',
        color: activeRepairOrder.progressTimeout ? '#ff0000' : '#ff8800',
        fontSize: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        {activeRepairOrder.progressTimeout && '🚨'} 📋 抢修工单
      </h3>

      <div style={{
        background: 'rgba(255, 136, 0, 0.1)',
        border: '1px solid #ff8800',
        borderRadius: '8px',
        padding: '12px',
        marginBottom: '15px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ color: '#a0aec0' }}>工单编号：</span>
          <span style={{ fontWeight: 'bold' }}>{activeRepairOrder.id}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ color: '#a0aec0' }}>故障位置：</span>
          <span>{activeRepairOrder.towerId}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ color: '#a0aec0' }}>抢修队伍：</span>
          <span style={{ color: '#4a90d9' }}>{activeRepairOrder.teamName}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#a0aec0' }}>派单时间：</span>
          <span>{activeRepairOrder.createdAt}</span>
        </div>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontSize: '14px', color: '#a0aec0', marginBottom: '10px' }}>抢修进度：</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {progressSteps.map((step, index) => {
            const isCompleted = index <= currentStepIndex
            const isCurrent = index === currentStepIndex + 1
            return (
              <div key={step.id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                background: isCompleted ? 'rgba(0, 255, 0, 0.1)' : isCurrent ? 'rgba(255, 136, 0, 0.1)' : 'rgba(45, 55, 72, 0.5)',
                borderRadius: '6px',
                border: `1px solid ${isCompleted ? '#00ff00' : isCurrent ? '#ff8800' : '#2d3748'}`
              }}>
                <span style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: isCompleted ? '#00ff00' : isCurrent ? '#ff8800' : '#4a5568',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {isCompleted ? '✓' : index + 1}
                </span>
                <span style={{
                  color: isCompleted ? '#00ff00' : isCurrent ? '#ff8800' : '#718096',
                  fontWeight: isCurrent ? 'bold' : 'normal'
                }}>
                  {step.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {currentStepIndex < progressSteps.length - 1 && (
        <div style={{ marginBottom: '15px' }}>
          <div style={{ fontSize: '14px', color: '#a0aec0', marginBottom: '10px' }}>
            更新进度并上传现场照片：
          </div>

          <div style={{ marginBottom: '10px' }}>
            <textarea
              value={progressDescription}
              onChange={(e) => setProgressDescription(e.target.value)}
              placeholder="请输入进度描述..."
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #2d3748',
                background: 'rgba(0, 20, 40, 0.8)',
                color: 'white',
                fontSize: '13px',
                resize: 'vertical',
                minHeight: '60px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{
              display: 'block',
              padding: '10px',
              border: '2px dashed #4a90d9',
              borderRadius: '6px',
              textAlign: 'center',
              cursor: 'pointer',
              background: 'rgba(74, 144, 217, 0.1)',
              transition: 'all 0.3s'
            }}>
              {selectedPhoto ? (
                <div>
                  <img
                    src={selectedPhoto}
                    alt="上传预览"
                    style={{ maxWidth: '100%', maxHeight: '100px', borderRadius: '4px' }}
                  />
                  <div style={{ color: '#4a90d9', fontSize: '12px', marginTop: '5px' }}>点击更换图片</div>
                </div>
              ) : (
                <span style={{ color: '#4a90d9' }}>📷 点击上传现场照片</span>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          <button
            onClick={() => handleUpdateProgress(progressSteps[currentStepIndex + 1].id)}
            disabled={uploading}
            style={{
              width: '100%',
              padding: '12px',
              background: uploading ? '#4a5568' : 'linear-gradient(135deg, #4a90d9, #3182ce)',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: uploading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s'
            }}
          >
            {uploading ? '上传中...' : `更新至：${progressSteps[currentStepIndex + 1]?.label}`}
          </button>
        </div>
      )}

      {activeRepairOrder.progressUpdates && activeRepairOrder.progressUpdates.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <div style={{ fontSize: '14px', color: '#a0aec0', marginBottom: '10px' }}>进度记录：</div>
          <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
            {activeRepairOrder.progressUpdates.map((update, index) => (
              <div key={index} style={{
                padding: '10px',
                marginBottom: '8px',
                background: 'rgba(45, 55, 72, 0.5)',
                borderRadius: '6px',
                borderLeft: '3px solid #4a90d9'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span style={{ color: '#4a90d9', fontSize: '12px', fontWeight: 'bold' }}>
                    {update.status}
                  </span>
                  <span style={{ color: '#718096', fontSize: '11px' }}>{update.time}</span>
                </div>
                {update.description && (
                  <div style={{ color: '#e2e8f0', fontSize: '12px', marginBottom: '5px' }}>
                    {update.description}
                  </div>
                )}
                {update.photoUrl && (
                  <div>
                    <img
                      src={update.photoUrl}
                      alt="现场照片"
                      style={{
                        width: '60px',
                        height: '60px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                        border: '1px solid #4a90d9',
                        cursor: 'pointer'
                      }}
                      onClick={() => window.open(update.photoUrl, '_blank')}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {currentStepIndex === progressSteps.length - 1 && (
        <button
          onClick={handleComplete}
          style={{
            width: '100%',
            padding: '15px',
            background: 'linear-gradient(135deg, #00cc66, #00aa55)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(0, 204, 102, 0.4)'
          }}
        >
          ⚡ 恢复供电，完成抢修
        </button>
      )}
    </div>
  )
}
