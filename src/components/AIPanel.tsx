import React, { useState, useEffect, useCallback, useRef } from 'react'
import { post } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

interface WorkOrderData {
  id?: string
  urgencyLevel?: 'urgent' | 'quick' | 'normal'
  category?: string
  type?: string
  description?: string
  fullDescription?: string
  severityLevel?: string
  priority?: number
  time?: string
  location?: string
  [key: string]: any
}

interface AIPanelProps {
  onDispatch?: (workOrder: any) => void
  workOrderData?: WorkOrderData | null
}

interface SubmitIssueResponse {
  message: string
  notification: {
    id: string
    type: string
    title: string
    content: string
    timestamp: string
    status: string
    report_idx: number
    hotspot_ranking?: Array<{
      issue: string
      count: number
      cluster_id: string
    }>
  }
  severityLevel?: string
}

const AIPanel: React.FC<AIPanelProps> = ({ onDispatch, workOrderData }) => {
  const [userContent, setUserContent] = useState('')
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [workOrder, setWorkOrder] = useState<any>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  
  // 高德地图API密钥
  const AMAP_KEY = 'bba551c943de794259851bd64b9474c0'

  // 监听内容更新事件
  useEffect(() => {
    const handleContentUpdate = (event: CustomEvent) => {
      const content = event.detail?.content || ''
      setUserContent(content)
    }

    window.addEventListener('contentUpdate', handleContentUpdate as EventListener)
    
    return () => {
      window.removeEventListener('contentUpdate', handleContentUpdate as EventListener)
    }
  }, [])

  // 监听工单数据更新
  useEffect(() => {
    if (workOrderData) {
      // 解析时间
      let dateStr = ''
      let timeStr = ''
      if (workOrderData.report_time) {
        const dateTime = workOrderData.report_time.split(' ')
        dateStr = dateTime[0] || ''
        timeStr = dateTime[1] ? dateTime[1].substring(0, 5) : ''
      } else {
        const now = new Date()
        dateStr = now.toISOString().split('T')[0]
        timeStr = now.toTimeString().split(' ')[0].substring(0, 5)
      }
      
      // 将待受理工单数据转换为工单格式，使用后端返回的完整数据
      const order = {
        id: workOrderData.id || '',
        urgencyLevel: workOrderData.urgencyLevel || 'normal',
        category: workOrderData.category || workOrderData.severityLevel || '',
        type: workOrderData.type || workOrderData.ticketType || '问题类型',
        summary: workOrderData.work_content || workOrderData.fullDescription || workOrderData.description || '',
        severityLevel: workOrderData.severityLevel || '',
        priority: workOrderData.priority || 0,
        date: dateStr,
        time: workOrderData.time || timeStr,
        location: workOrderData.location || '',
        ticketNumber: workOrderData.work_order_number || `WO-${Date.now()}`,
        collaborationType: workOrderData.collaborationType || '跨单位协同处置',
        responsibleUnit: workOrderData.responsibleUnit || '待分配',
        assistingUnit: workOrderData.assistingUnit || '待分配',
        reportingChannel: workOrderData.channel || workOrderData.reportingChannel || '热线电话/移动端',
        hotlineContact: workOrderData.contact || workOrderData.hotlineContact || '待补充',
        contactPhone: workOrderData.contact || workOrderData.contactPhone || '待补充',
        impactRange: workOrderData.impactRange || workOrderData.work_content || workOrderData.fullDescription || workOrderData.description || '',
        ticketCategory: workOrderData.ticketCategory || '候车时间长', // 工单分类
        ...workOrderData
      }
      setWorkOrder(order)
    } else {
      setWorkOrder(null)
    }
  }, [workOrderData])

  // 更新地图位置
  const updateMapLocation = useCallback((address: string) => {
    if (!mapInstanceRef.current || !address || address.trim() === '') {
      console.warn('地图实例不存在或地址为空')
      return
    }

    console.log('开始地理编码地址:', address)

    // 使用地理编码API将地址转换为坐标
    const geocoder = new (window as any).AMap.Geocoder()
    geocoder.getLocation(address, (status: string, result: any) => {
      if (status === 'complete' && result.geocodes && result.geocodes.length > 0) {
        const location = result.geocodes[0].location
        const lng = location.lng
        const lat = location.lat

        console.log('地理编码成功，坐标:', lng, lat)

        // 清除旧标记
        if (markerRef.current) {
          mapInstanceRef.current.remove(markerRef.current)
        }

        // 创建自定义标记
        const markerContent = document.createElement('div')
        markerContent.style.width = '24px'
        markerContent.style.height = '24px'
        markerContent.style.borderRadius = '50%'
        markerContent.style.border = '3px solid white'
        markerContent.style.backgroundColor = '#ef4444'
        markerContent.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)'
        markerContent.style.position = 'relative'
        
        const innerDot = document.createElement('div')
        innerDot.style.width = '10px'
        innerDot.style.height = '10px'
        innerDot.style.borderRadius = '50%'
        innerDot.style.backgroundColor = 'white'
        innerDot.style.position = 'absolute'
        innerDot.style.top = '50%'
        innerDot.style.left = '50%'
        innerDot.style.transform = 'translate(-50%, -50%)'
        markerContent.appendChild(innerDot)

        const marker = new (window as any).AMap.Marker({
          position: [lng, lat],
          content: markerContent,
          offset: new (window as any).AMap.Pixel(-12, -12),
          anchor: 'center'
        })

        markerRef.current = marker
        mapInstanceRef.current.add(marker)
        mapInstanceRef.current.setCenter([lng, lat])
        mapInstanceRef.current.setZoom(16)

        // 创建信息窗口
        const infoWindow = new (window as any).AMap.InfoWindow({
          content: `<div style="padding: 8px; font-size: 12px;"><strong>${address}</strong></div>`,
          offset: new (window as any).AMap.Pixel(0, -30)
        })

        // 延迟打开信息窗口
        setTimeout(() => {
          infoWindow.open(mapInstanceRef.current, [lng, lat])
        }, 500)
      } else {
        console.error('地理编码失败:', status)
      }
    })
  }, [])

  // 初始化地图
  useEffect(() => {
    if (!workOrder || !workOrder.location) return

    // 检查是否已加载高德地图API
    if (!(window as any).AMap) {
      // 动态加载高德地图API
      const script = document.createElement('script')
      script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}`
      script.async = true
      script.onload = () => {
        if (mapRef.current && !mapInstanceRef.current) {
          mapInstanceRef.current = new (window as any).AMap.Map(mapRef.current, {
            zoom: 13,
            center: [105.592, 30.532] // 遂宁市默认中心点
          })
          
          // 延迟更新地图位置，确保地图已完全加载
          setTimeout(() => {
            updateMapLocation(workOrder.location)
          }, 200)
        }
      }
      document.head.appendChild(script)
    } else {
      // API已加载，直接初始化地图
      if (mapRef.current && !mapInstanceRef.current) {
        mapInstanceRef.current = new (window as any).AMap.Map(mapRef.current, {
          zoom: 13,
          center: [105.592, 30.532]
        })
        
        setTimeout(() => {
          updateMapLocation(workOrder.location)
        }, 200)
      } else if (mapInstanceRef.current) {
        // 地图已初始化，直接更新位置
        updateMapLocation(workOrder.location)
      }
    }

    return () => {
      if (markerRef.current && mapInstanceRef.current) {
        mapInstanceRef.current.remove(markerRef.current)
        markerRef.current = null
      }
    }
  }, [workOrder?.location, updateMapLocation])

  const handleGenerateWorkOrder = async () => {
    if (!userContent.trim()) {
      setError('请输入诉求内容')
      return
    }

    try {
      setGenerating(true)
      setError(null)

      // 调用 gen-form 接口生成工单
      const formData = new FormData()
      formData.append('user_content', userContent.trim())

      const response = await post(API_ENDPOINTS.genForm, formData)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: '请求失败' }))
        throw new Error(errorData.error || `生成工单失败: ${response.status}`)
      }

      const data = await response.json()
      console.log('生成工单成功，返回数据:', data)
      
      // 解析返回的工单数据
      const workOrderData = data.ai_reply || data
      
      if (!workOrderData) {
        throw new Error('未获取到工单数据')
      }

      // 解析时间
      const now = new Date()
      let dateStr = ''
      let timeStr = ''
      if (workOrderData.reportTime) {
        const dateTime = workOrderData.reportTime.split('T')
        dateStr = dateTime[0] || ''
        timeStr = dateTime[1] ? dateTime[1].substring(0, 5) : ''
      } else {
        dateStr = now.toISOString().split('T')[0]
        timeStr = now.toTimeString().split(' ')[0].substring(0, 5)
      }
      
      // 判断紧急程度
      const severityLevel = workOrderData.severityLevel || ''
      let urgencyLevel: 'urgent' | 'quick' | 'normal' = 'normal'
      if (severityLevel.includes('紧急') || severityLevel === 'urgent') {
        urgencyLevel = 'urgent'
      } else if (severityLevel.includes('快速') || severityLevel === 'quick') {
        urgencyLevel = 'quick'
      }
      
      // 转换为前端工单格式
      const generatedWorkOrder = {
        id: workOrderData.ticketNumber || `WO-${Date.now()}`,
        urgencyLevel: urgencyLevel,
        category: workOrderData.severityLevel || '普通类',
        type: workOrderData.ticketType || '问题类型',
        summary: workOrderData.summary || userContent.trim(),
        severityLevel: workOrderData.severityLevel || '',
        priority: urgencyLevel === 'urgent' ? 99 : 0,
        date: dateStr,
        time: timeStr,
        location: workOrderData.location || '',
        ticketNumber: workOrderData.ticketNumber || '',
        collaborationType: workOrderData.collaborationType || '跨单位协同处置',
        responsibleUnit: workOrderData.responsibleUnit || '待分配',
        assistingUnit: Array.isArray(workOrderData.assistingUnit) 
          ? workOrderData.assistingUnit.join(', ') 
          : (workOrderData.assistingUnit || '待分配'),
        reportingChannel: workOrderData.channel || '热线电话/移动端',
        contactPhone: workOrderData.contact || '待补充',
        hotlineContact: workOrderData.contact || '待补充',
        impactRange: workOrderData.impactRange || '',
        ticketCategory: workOrderData.ticketCategory || '',
        report_time: `${dateStr} ${timeStr}`
      }
      
      console.log('生成的工单:', generatedWorkOrder)
      
      // 设置工单数据，显示工单信息
      setWorkOrder(generatedWorkOrder)
      
      // 清空输入内容
      setUserContent('')
      
    } catch (err) {
      console.error('生成工单失败:', err)
      setError(err instanceof Error ? err.message : '生成工单失败')
    } finally {
      setGenerating(false)
    }
  }

  // 获取紧急程度样式
  const getUrgencyBadgeStyle = (urgencyLevel?: string) => {
    switch (urgencyLevel) {
      case 'urgent':
        return 'bg-red-100 text-red-700 border-red-300'
      case 'quick':
        return 'bg-orange-100 text-orange-700 border-orange-300'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

  const handleRegenerate = () => {
    // 重新生成工单的逻辑
    if (userContent.trim()) {
      handleGenerateWorkOrder()
    }
  }

  return (
    <div className="w-[750px] bg-white border-l border-gray-200 flex flex-col h-full overflow-y-auto">
      <div className="p-6 border-b border-gray-200 flex-shrink-0">
        <h2 className="text-lg font-semibold text-gray-800">AI智能工单</h2>
      </div>

      {workOrder ? (
        // 显示工单信息（按照设计图样式）
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 bg-gray-50">
          {/* 状态/分类栏 */}
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <span className={`px-2.5 py-1 rounded text-xs font-semibold border ${getUrgencyBadgeStyle(workOrder.urgencyLevel)}`}>
              {workOrder.category || '工单等级'}
            </span>
            <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
              {workOrder.type || '工单类型'}
            </span>
            {workOrder.priority !== undefined && workOrder.priority > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-red-500 text-base">🔥</span>
                <span className="text-red-600 text-xs font-bold">{workOrder.priority}</span>
              </div>
            )}
          </div>

          {/* 表单区域 */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 lg:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-6">
              {/* 左列 */}
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">时间</label>
                  <input
                    type="text"
                    value={`${workOrder.date || ''} ${workOrder.time || ''}`}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">协同类型</label>
                  <input
                    type="text"
                    value={workOrder.collaborationType || '跨单位协同处置'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">协办单位</label>
                  <input
                    type="text"
                    value={workOrder.assistingUnit || '待分配'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">上报渠道</label>
                  <input
                    type="text"
                    value={workOrder.reportingChannel || '热线电话/移动端'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">联系电话</label>
                  <input
                    type="text"
                    value={workOrder.contactPhone || '待补充'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
              </div>

              {/* 右列 */}
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">工单编号</label>
                  <input
                    type="text"
                    value={workOrder.ticketNumber || 'ERROR-001'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">工单等级</label>
                  <input
                    type="text"
                    value={workOrder.category || workOrder.severityLevel || '紧急类'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">工单类型</label>
                  <input
                    type="text"
                    value={workOrder.type || '公交投诉类'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">工单分类</label>
                  <input
                    type="text"
                    value={workOrder.ticketCategory || '候车时间长'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">主办单位</label>
                  <input
                    type="text"
                    value={workOrder.responsibleUnit || '待分配'}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* 地点和热线联系人 - 占据整行 */}
            <div className="flex gap-4 mb-6">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">地点</label>
                <input
                  type="text"
                  value={workOrder.location || ''}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">热线联系人</label>
                <input
                  type="text"
                  value={workOrder.hotlineContact || '待补充'}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                />
              </div>
            </div>

            {/* 事件摘要 */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">事件摘要</label>
              <textarea
                value={workOrder.summary || ''}
                readOnly
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm resize-none leading-relaxed"
              />
            </div>

            {/* 影响范围 */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">影响范围</label>
              <textarea
                value={workOrder.impactRange || workOrder.summary || ''}
                readOnly
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm resize-none leading-relaxed"
              />
            </div>

            {/* 位置地图 */}
            {workOrder.location && (
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">位置地图</label>
                <div 
                  ref={mapRef}
                  className="w-full h-64 lg:h-80 rounded-lg border border-gray-300 overflow-hidden bg-gray-100"
                  style={{ minHeight: '256px' }}
                />
              </div>
            )}

            {/* 公司信息 */}
            <div className="pt-4 pb-2 mt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500 space-y-0.5">
                <div>深圳木卫科技有限公司</div>
                <div>广东省深圳市南山区科技园中区科苑路15号</div>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={handleRegenerate}
              disabled={generating || !userContent.trim()}
              className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              重新生成
            </button>
            {onDispatch && (
              <button
                onClick={() => onDispatch(workOrder)}
                className="flex-1 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                调度处置
              </button>
            )}
          </div>
        </div>
      ) : (
        // 显示默认界面
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          {/* AI助手图标 */}
          <div className="mb-8">
            <div className="ai-logo-container w-28 h-28 rounded-full flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-blue-400 to-green-400 rounded-full"></div>
              <div className="relative z-10">
                <span className="text-white text-5xl font-bold">K</span>
              </div>
            </div>
          </div>

          {/* 问候语 */}
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            你好,我是工单助手
          </h3>

          {/* 描述文字 */}
          <p className="text-sm text-gray-600 text-center leading-relaxed mb-10 max-w-xs">
            我可以将原始诉求,智能生成标准化工单,并完成工单分派。
          </p>

          {/* 错误提示 */}
          {error && (
            <div className="w-full mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* 生成工单按钮 */}
          <button
            onClick={handleGenerateWorkOrder}
            disabled={generating || !userContent.trim()}
            className="w-full max-w-xs py-4 bg-gradient-to-r from-blue-500 via-blue-400 to-green-500 text-white font-semibold text-base rounded-lg shadow-lg hover:shadow-xl hover:from-blue-600 hover:to-green-600 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {generating ? '正在生成工单...' : '智能生成工单'}
          </button>
          
          {/* 内容提示 */}
          {!userContent.trim() && (
            <p className="mt-4 text-xs text-gray-500 text-center">
              请在左侧输入诉求内容
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default AIPanel
