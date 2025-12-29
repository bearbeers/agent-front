import React, { useState, useEffect, useCallback, useRef } from 'react'
import { post } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

interface WorkOrder {
  id: string
  urgencyLevel: 'urgent' | 'quick' | 'normal'
  category: string
  type: string
  waitingTime?: string
  date: string
  time: string
  responsibleUnit: string
  summary: string
  priority?: number
  ticketNumber: string
  collaborationType: string
  assistingUnit: string
  reportingChannel: string
  contactPhone: string
  location: string
  hotlineContact: string
  impactRange: string
  ticketCategory?: string // 工单分类
  severityLevel?: string // 严重程度
}

interface DispatchPageProps {
  workOrderId?: string
  workOrderData?: any
  onBack?: () => void
}

const DispatchPage: React.FC<DispatchPageProps> = ({ workOrderId, workOrderData, onBack }) => {
  const [generating, setGenerating] = useState(false)
  const [solution, setSolution] = useState<string>('')
  const [solutionData, setSolutionData] = useState<any>(null) // 存储解析后的结构化数据
  const [error, setError] = useState<string | null>(null)
  const [showNotifyModal, setShowNotifyModal] = useState(false) // 控制通知对话框显示
  const [selectedDepartments, setSelectedDepartments] = useState<Set<number>>(new Set([0])) // 选中的办件单位
  const [smsNotification, setSmsNotification] = useState(false) // 短信通知开关
  const [systemNotification, setSystemNotification] = useState(true) // 系统通知开关
  const [notifyProgress, setNotifyProgress] = useState(0) // 通知进度
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<any>(null)
  
  // 高德地图API密钥
  const AMAP_KEY = 'bba551c943de794259851bd64b9474c0'

  // 从props获取工单数据，如果没有则使用模拟数据
  // 解析时间
  let dateStr = ''
  let timeStr = ''
  if (workOrderData?.report_time) {
    const dateTime = workOrderData.report_time.split(' ')
    dateStr = dateTime[0] || ''
    timeStr = dateTime[1] ? dateTime[1].substring(0, 5) : ''
  } else if (workOrderData?.timestamp) {
    const dateTime = workOrderData.timestamp.split(' ')
    dateStr = dateTime[0] || ''
    timeStr = dateTime[1] ? dateTime[1].substring(0, 5) : ''
  }

  const workOrder: WorkOrder = workOrderData ? {
    id: workOrderId || workOrderData.ticket_number || workOrderData.ticketNumber || '1',
    urgencyLevel: workOrderData.work_order_level === '紧急类' || workOrderData.severityLevel === '紧急' ? 'urgent' : 
                  workOrderData.work_order_level === '快速处理类' ? 'quick' : 'normal',
    category: workOrderData.category || workOrderData.work_order_level || workOrderData.severityLevel || '紧急类',
    type: workOrderData.type || workOrderData.work_order_type || workOrderData.ticketType || '公交投诉类',
    waitingTime: workOrderData.waiting_time,
    date: dateStr || (workOrderData.timestamp ? workOrderData.timestamp.split(' ')[0] : '2025-12-12'),
    time: timeStr || (workOrderData.timestamp ? workOrderData.timestamp.split(' ')[1]?.substring(0, 5) || '12:23' : '12:23'),
    responsibleUnit: workOrderData.responsibleUnit || workOrderData.main_unit || workOrderData.department || '待分配',
    summary: workOrderData.work_content || workOrderData.event_summary || workOrderData.summary || workOrderData.issue_content || '',
    priority: workOrderData.priority || 99,
    ticketNumber: workOrderData.work_order_number || workOrderData.ticket_number || workOrderData.ticketNumber || 'ERROR-001',
    collaborationType: workOrderData.collaborationType || workOrderData.co_organizing_unit || '跨单位协同处置',
    assistingUnit: workOrderData.assistingUnit || workOrderData.co_organizing_unit || '待分配',
    reportingChannel: workOrderData.channel || workOrderData.reporting_channel || '热线电话/移动端',
    contactPhone: workOrderData.contact || workOrderData.contact_phone || '待补充',
    location: typeof workOrderData.location === 'string' 
      ? workOrderData.location 
      : (workOrderData.location?.road || workOrderData.location?.landmark || ''),
    hotlineContact: workOrderData.contact || workOrderData.hotline_contact || '待补充',
    impactRange: workOrderData.impactRange || workOrderData.impact_scope || workOrderData.work_content || workOrderData.event_summary || '',
    ticketCategory: workOrderData.ticketCategory || '候车时间长', // 工单分类
    severityLevel: workOrderData.severityLevel // 严重程度
  } as any : {
    id: workOrderId || '1',
    urgencyLevel: 'urgent',
    category: '紧急类',
    type: '公交投诉类',
    waitingTime: '候车时间长',
    date: '2025-12-12',
    time: '12:23',
    responsibleUnit: '遂宁发展公交',
    summary: '10月15日上午7点5分女士致电反映,在船山区滨江中路通泉街口站台等待18路B线路的公交车,公交车迟迟未到站,平时公交车6点50分左右到达站点。诉求:希望处理公交车迟迟未到站的问题。',
    priority: 99,
    ticketNumber: 'ERROR-001',
    collaborationType: '跨单位协同处置',
    assistingUnit: '遂宁发展公交',
    reportingChannel: '热线电话/移动端',
    contactPhone: '1369987879',
    location: '船山区滨江中路通泉街口站台',
    hotlineContact: '李玉',
    impactRange: '10月15日上午7点5分女士致电反映,在船山区滨江中路通泉街口站台等待18路B线路的公交车,公交车迟迟未到站,平时公交车6点50分左右到达站点。诉求:希望处理公交车迟迟未到站的问题。'
  }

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

        // 设置地图中心点
        mapInstanceRef.current.setCenter([lng, lat])
        mapInstanceRef.current.setZoom(16)

        // 清除旧标记
        if (markerRef.current) {
          mapInstanceRef.current.remove(markerRef.current)
          markerRef.current = null
        }

        // 创建自定义标记内容（红色圆形标记）
        const markerContent = document.createElement('div')
        markerContent.style.width = '32px'
        markerContent.style.height = '32px'
        markerContent.style.borderRadius = '50%'
        markerContent.style.backgroundColor = '#FF0000'
        markerContent.style.border = '3px solid #FFFFFF'
        markerContent.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)'
        markerContent.style.cursor = 'pointer'
        markerContent.style.position = 'relative'
        
        // 添加内部白色圆点
        const innerDot = document.createElement('div')
        innerDot.style.width = '12px'
        innerDot.style.height = '12px'
        innerDot.style.borderRadius = '50%'
        innerDot.style.backgroundColor = '#FFFFFF'
        innerDot.style.position = 'absolute'
        innerDot.style.top = '50%'
        innerDot.style.left = '50%'
        innerDot.style.transform = 'translate(-50%, -50%)'
        markerContent.appendChild(innerDot)

        // 添加新标记，使用自定义内容
        markerRef.current = new (window as any).AMap.Marker({
          position: [lng, lat],
          title: address,
          content: markerContent,
          map: mapInstanceRef.current,
          offset: new (window as any).AMap.Pixel(-16, -16)
        })

        // 添加信息窗体
        const infoWindow = new (window as any).AMap.InfoWindow({
          content: `
            <div style="padding: 10px; min-width: 200px;">
              <div style="font-weight: bold; margin-bottom: 5px; color: #333;">📍 事件发生地址</div>
              <div style="color: #666; font-size: 14px; line-height: 1.5;">${address}</div>
            </div>
          `,
          offset: new (window as any).AMap.Pixel(0, -30)
        })

        markerRef.current.on('click', () => {
          infoWindow.open(mapInstanceRef.current, [lng, lat])
        })

        setTimeout(() => {
          infoWindow.open(mapInstanceRef.current, [lng, lat])
        }, 500)

        console.log('标记添加成功')
      } else {
        console.error('地理编码失败:', status, result)
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setCenter([105.5929, 30.5328])
          mapInstanceRef.current.setZoom(13)
        }
      }
    })
  }, [])

  // 初始化地图
  const initMap = useCallback(() => {
    if (!mapRef.current) {
      console.warn('地图容器未准备好')
      return
    }

    if (!(window as any).AMap) {
      console.warn('高德地图API未加载')
      return
    }

    try {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy()
        mapInstanceRef.current = null
        markerRef.current = null
      }

      mapInstanceRef.current = new (window as any).AMap.Map(mapRef.current, {
        zoom: 13,
        center: [105.5929, 30.5328],
        viewMode: '3D'
      })
      console.log('地图初始化成功')
    } catch (error) {
      console.error('地图初始化失败:', error)
    }
  }, [])

  // 加载高德地图脚本
  useEffect(() => {
    if (!mapRef.current) return

    const timer = setTimeout(() => {
      if (!mapRef.current) {
        console.warn('地图容器ref未设置')
        return
      }

      if ((window as any).AMap) {
        initMap()
        return
      }

      if (document.querySelector(`script[src*="webapi.amap.com"]`)) {
        const checkAMap = setInterval(() => {
          if ((window as any).AMap) {
            clearInterval(checkAMap)
            initMap()
          }
        }, 100)
        return () => clearInterval(checkAMap)
      }

      const script = document.createElement('script')
      script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}&callback=initAMap`
      script.async = true
      script.onerror = () => {
        console.error('高德地图脚本加载失败')
      }
      ;(window as any).initAMap = () => {
        initMap()
      }
      document.head.appendChild(script)
    }, 200)

    return () => {
      clearTimeout(timer)
      if ((window as any).initAMap) {
        delete (window as any).initAMap
      }
    }
  }, [initMap])

  // 当地址变化时更新地图
  useEffect(() => {
    if (!mapInstanceRef.current || !workOrder?.location) return

    const address = workOrder.location
    if (address && address.trim() !== '') {
      console.log('更新地图位置，地址:', address)
      updateMapLocation(address)
    } else {
      console.warn('地址为空或无效')
    }
  }, [workOrder?.location, updateMapLocation])

  const handleGenerateSolution = async () => {
    try {
      setGenerating(true)
      setError(null)
      setSolution('')

      // 构建工单内容，用于生成处置方案
      const workOrderContent = [
        `工单编号: ${workOrder.ticketNumber}`,
        `工单类型: ${workOrder.type}`,
        `工单等级: ${workOrder.category}`,
        `事件摘要: ${workOrder.summary}`,
        `影响范围: ${workOrder.impactRange || workOrder.summary}`,
        `地点: ${workOrder.location}`,
        `主办单位: ${workOrder.responsibleUnit}`,
        `协办单位: ${workOrder.assistingUnit}`,
      ].filter(Boolean).join('\n')

      // 使用FormData提交工单内容
      const formData = new FormData()
      formData.append('work_order_content', workOrderContent)

      const response = await post(API_ENDPOINTS.getSolution, formData)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: '请求失败' }))
        throw new Error(errorData.error || `生成处置方案失败: ${response.status}`)
      }

      const data = await response.json()
      console.log('处置方案生成成功，返回数据:', data)
      console.log('数据类型:', typeof data)
      
      // 解析返回的JSON数据
      let parsedData: any = null
      let solutionText = '已生成处置方案' // 默认值，确保solution不为空
      
      try {
        // 尝试解析JSON字符串
        if (typeof data === 'string') {
          try {
            parsedData = JSON.parse(data)
            console.log('成功解析JSON字符串:', parsedData)
          } catch (e1) {
            // 如果不是JSON，尝试再次解析（可能是双重编码）
            try {
              const temp = JSON.parse(data)
              if (typeof temp === 'string') {
                parsedData = JSON.parse(temp)
                console.log('成功解析双重编码JSON:', parsedData)
              } else {
                parsedData = temp
                console.log('使用单次解析结果:', parsedData)
              }
            } catch (e2) {
              console.warn('无法解析为JSON，使用原始字符串:', e2)
              solutionText = data
            }
          }
        } else if (typeof data === 'object' && data !== null) {
          parsedData = data
          console.log('数据已经是对象:', parsedData)
        } else {
          console.warn('未知的数据类型:', typeof data, data)
          solutionText = String(data) || '已生成处置方案'
        }
        
        // 如果解析成功，提取结构化数据
        if (parsedData) {
          // 标准化数据结构，支持中英文字段名
          const planDetails = parsedData.处理方案 || parsedData.plan_details || parsedData.disposal_plan || parsedData.plan || {}
          
          const normalizedData: any = {
            // 执行时间和预计完成时间
            execution_time: parsedData.execution_time || parsedData.start_time || parsedData.执行时间 || parsedData['开始时间'],
            estimated_completion: parsedData.estimated_completion || parsedData.end_time || parsedData.预计完成 || parsedData['预计完成时间'],
            // 方案概要/处理方案
            summary: parsedData.summary || parsedData.plan_summary || parsedData.方案概要 || parsedData.content || parsedData.text || '',
            // 处置流程数组
            process: parsedData.process || parsedData.disposal_process || parsedData.处置流程 || parsedData.processes || [],
            // 处理方案详情（如果存在）
            plan_details: planDetails,
            // 问题类型
            problem_type: parsedData.问题类型 || parsedData.problem_type || parsedData.type || null,
            // 人员配置
            personnel: planDetails.人员配置 || planDetails.personnel || planDetails.人员 || parsedData.人员配置 || parsedData.personnel || null,
            // 资源清单/工具清单
            resources: planDetails.资源清单 || planDetails.工具清单 || planDetails.resources || planDetails.tools || planDetails.工具 || parsedData.资源清单 || parsedData.resources || [],
            // 质量要求
            quality_requirements: planDetails.质量要求 || planDetails.quality_requirements || planDetails.质量 || parsedData.质量要求 || parsedData.quality_requirements || null,
            // 注意事项
            notes: planDetails.注意事项 || planDetails.notes || planDetails.注意 || parsedData.注意事项 || parsedData.notes || []
          }
          
          console.log('标准化后的数据:', normalizedData)
          
          // 如果处置流程是数组，需要映射字段名
          if (Array.isArray(normalizedData.process)) {
            normalizedData.process = normalizedData.process.map((item: any, index: number) => ({
              sequence: index + 1,
              time_period: item.时段 || item.time_period || item.开始时间 || item.start_time || item.time || '',
              duration: item.持续时间 || item.duration || item.持续时间分钟 || item.duration_minutes || item['持续时间(分钟)'] || '',
              unit: item.办件单位 || item.unit || item.handling_unit || item.处理单位 || workOrder.responsibleUnit || '',
              contact: item.联系人 || item.contact || item.contact_person || item.联系人电话 || workOrder.hotlineContact || '',
              content: item.处理内容 || item.content || item.handling_content || item.步骤 || item.step || item.description || ''
            }))
          }
          
          setSolutionData(normalizedData)
          // 保存原始文本用于显示，确保不为空
          solutionText = normalizedData.summary || 
                        (Object.keys(parsedData).length > 0 ? JSON.stringify(parsedData, null, 2) : '已生成处置方案')
        } else {
          setSolutionData(null)
          solutionText = String(data) || '已生成处置方案'
        }
      } catch (parseError) {
        console.error('解析数据时发生错误:', parseError)
        setSolutionData(null)
        solutionText = typeof data === 'string' ? data : JSON.stringify(data, null, 2) || '已生成处置方案'
      }

      console.log('最终设置的solution:', solutionText)
      console.log('最终设置的solutionData:', solutionData)
      setSolution(solutionText)
    } catch (err) {
      console.error('生成处置方案失败:', err)
      setError(err instanceof Error ? err.message : '生成处置方案失败')
    } finally {
      setGenerating(false)
    }
  }

  const getUrgencyBadgeStyle = (urgencyLevel: string) => {
    switch (urgencyLevel) {
      case 'urgent':
        return 'bg-red-50 text-red-600 border border-red-200'
      case 'quick':
        return 'bg-blue-50 text-blue-600 border border-blue-200'
      default:
        return 'bg-gray-50 text-gray-600 border border-gray-200'
    }
  }

  return (
    <div className="flex h-full w-full bg-gray-50 overflow-hidden">
      {/* 中间部分：工单信息 */}
      <div className="flex-1 overflow-y-auto bg-gray-50 min-w-0">
        <div className="w-full mx-auto p-4 lg:p-6">
          {/* 页面头部 */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-semibold text-gray-800">工单信息</h1>
            <button
              onClick={() => {
                console.log('点击返回按钮')
                if (onBack) {
                  onBack()
                }
              }}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              返回
            </button>
          </div>

          {/* 状态/分类栏 */}
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <span className={`px-2.5 py-1 rounded text-xs font-semibold ${getUrgencyBadgeStyle(workOrder.urgencyLevel)}`}>
              {workOrder.category}
            </span>
            <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
              {workOrder.type}
            </span>
            {workOrder.waitingTime && (
              <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
                {workOrder.waitingTime}
              </span>
            )}
            {workOrder.priority && (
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
              <div className="space-y-4 lg:space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">时间</label>
                  <input
                    type="text"
                    value={`${workOrder.date} ${workOrder.time}`}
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
                    value={workOrder.assistingUnit}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">上报渠道</label>
                  <input
                    type="text"
                    value={workOrder.reportingChannel}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">联系电话</label>
                  <input
                    type="text"
                    value={workOrder.contactPhone}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                  />
                </div>
              </div>

              {/* 右列 */}
              <div className="space-y-4 lg:space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">工单编号</label>
                  <input
                    type="text"
                    value={workOrder.ticketNumber}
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
                    value={workOrder.responsibleUnit}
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
                  value={workOrder.location}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">热线联系人</label>
                <input
                  type="text"
                  value={workOrder.hotlineContact}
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">位置地图</label>
              <div 
                ref={mapRef}
                className="w-full h-64 lg:h-80 rounded-lg border border-gray-300 overflow-hidden"
                style={{ minHeight: '256px' }}
              />
            </div>

            {/* 公司信息 */}
            <div className="pt-4 pb-2 mt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500 space-y-0.5">
                <div>深圳木卫科技有限公司</div>
                <div>广东省深圳市南山区科技园中区科苑路15号</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 右侧：AI处置方案 */}
      <div className="flex-1 flex-shrink-0 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden min-w-0">
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-800">AI处置方案</h2>
        </div>

        <div className="flex-1 overflow-y-auto flex flex-col min-h-0">
          {solution || solutionData ? (
            // 显示生成的处置方案（按照设计图样式）
            <div className="p-6 h-full flex flex-col">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-400 rounded-lg flex-shrink-0">
                  <div className="flex items-start">
                    <span className="text-red-500 mr-2">⚠️</span>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              )}
              
              <div className="flex-1 overflow-y-auto">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
                  {/* 一、方案概要 */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4">一、方案概要</h3>
                    <div className="space-y-4">
                      {/* 执行时间 */}
                      <div className="flex items-center">
                        <label className="text-sm font-medium text-gray-700 w-24 flex-shrink-0">执行时间：</label>
                        <span className="text-sm text-gray-800">
                          {solutionData?.execution_time || 
                           (workOrder.date && workOrder.time ? `${workOrder.date} ${workOrder.time}开始` : '待定')}
                        </span>
                      </div>
                      
                      {/* 预计完成 */}
                      <div className="flex items-center">
                        <label className="text-sm font-medium text-gray-700 w-24 flex-shrink-0">预计完成：</label>
                        <span className="text-sm text-gray-800">
                          {solutionData?.estimated_completion || '待定'}
                        </span>
                      </div>
                      
                      {/* 方案概要内容 */}
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">方案概要：</label>
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                          <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                            {solutionData?.summary || solution || '处置方案已生成，详细信息正在加载...'}
                          </div>
                        </div>
                      </div>
                      
                      {/* 人员配置 */}
                      {solutionData?.personnel && (
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">人员配置：</label>
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <div className="text-sm text-gray-800">
                              {(() => {
                                const personnel = solutionData.personnel
                                
                                // 如果是数字，直接显示人数
                                if (typeof personnel === 'number') {
                                  return `${personnel}人`
                                }
                                
                                // 如果是数组，遍历显示
                                if (Array.isArray(personnel)) {
                                  return personnel.map((item: any, index: number) => {
                                    // 如果是对象，格式化显示
                                    if (typeof item === 'object' && item !== null) {
                                      const department = item.办件部门 || item.department || item.部门 || '未知部门'
                                      const type = item.人员类型 || item.personnel_type || item.type || '未知类型'
                                      const count = item.人数 || item.count || item.数量 || ''
                                      const responsibility = item.职责 || item.responsibility || item.责任 || ''
                                      
                                      return (
                                        <div key={index} className="mb-3 last:mb-0 pb-3 last:pb-0 border-b last:border-b-0 border-gray-200">
                                          <div className="font-semibold text-gray-900 mb-1">{index + 1}. {department} - {type}</div>
                                          {count && <div className="ml-4 text-gray-700">人数：{count}</div>}
                                          {responsibility && <div className="ml-4 text-gray-700 mt-1">职责：{responsibility}</div>}
                                        </div>
                                      )
                                    }
                                    // 如果是字符串或数字，直接显示
                                    return (
                                      <div key={index} className="mb-1 last:mb-0">
                                        {index + 1}. {String(item)}
                                      </div>
                                    )
                                  })
                                }
                                
                                // 如果是单个对象
                                if (typeof personnel === 'object' && personnel !== null) {
                                  const department = personnel.办件部门 || personnel.department || personnel.部门 || '未知部门'
                                  const type = personnel.人员类型 || personnel.personnel_type || personnel.type || '未知类型'
                                  const count = personnel.人数 || personnel.count || personnel.数量 || ''
                                  const responsibility = personnel.职责 || personnel.responsibility || personnel.责任 || ''
                                  
                                  return (
                                    <div>
                                      <div className="font-semibold text-gray-900 mb-1">{department} - {type}</div>
                                      {count && <div className="ml-4 text-gray-700">人数：{count}</div>}
                                      {responsibility && <div className="ml-4 text-gray-700 mt-1">职责：{responsibility}</div>}
                                    </div>
                                  )
                                }
                                
                                // 其他情况，转换为字符串
                                return String(personnel)
                              })()}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* 资源清单 */}
                      {solutionData?.resources && Array.isArray(solutionData.resources) && solutionData.resources.length > 0 && (
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">资源清单：</label>
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <div className="text-sm text-gray-800">
                              {solutionData.resources.map((resource: any, index: number) => {
                                // 如果资源是对象，格式化显示
                                if (typeof resource === 'object' && resource !== null) {
                                  const deviceType = resource.设备类型 || resource.device_type || resource.type || '未知设备'
                                  const demand = resource.需求数量 || resource.demand || resource.需求 || ''
                                  const existing = resource.现有数量 || resource.existing || resource.现有 || ''
                                  const gap = resource.缺口数量 || resource.gap || resource.缺口 || ''
                                  const solution = resource.解决方案 || resource.solution || resource.解决 || ''
                                  
                                  return (
                                    <div key={index} className="mb-3 last:mb-0 pb-3 last:pb-0 border-b last:border-b-0 border-gray-200">
                                      <div className="font-semibold text-gray-900 mb-1">{index + 1}. {deviceType}</div>
                                      {demand && <div className="ml-4 text-gray-700">需求数量：{demand}</div>}
                                      {existing && <div className="ml-4 text-gray-700">现有数量：{existing}</div>}
                                      {gap && <div className="ml-4 text-gray-700">缺口数量：{gap}</div>}
                                      {solution && <div className="ml-4 text-gray-700 mt-1">解决方案：{solution}</div>}
                                    </div>
                                  )
                                }
                                // 如果资源是字符串，直接显示
                                return (
                                  <div key={index} className="mb-1 last:mb-0">
                                    {index + 1}. {String(resource)}
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* 质量要求 */}
                      {solutionData?.quality_requirements && (
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">质量要求：</label>
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                              {Array.isArray(solutionData.quality_requirements)
                                ? solutionData.quality_requirements.map((req: any, index: number) => {
                                    // 如果是对象，转换为字符串
                                    const reqText = typeof req === 'object' && req !== null 
                                      ? JSON.stringify(req, null, 2) 
                                      : String(req)
                                    return (
                                      <div key={index} className="mb-2 last:mb-0">
                                        {index + 1}. {reqText}
                                      </div>
                                    )
                                  })
                                : typeof solutionData.quality_requirements === 'object' && solutionData.quality_requirements !== null
                                  ? JSON.stringify(solutionData.quality_requirements, null, 2)
                                  : String(solutionData.quality_requirements)}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* 注意事项 */}
                      {solutionData?.notes && Array.isArray(solutionData.notes) && solutionData.notes.length > 0 && (
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">注意事项：</label>
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <div className="text-sm text-gray-800">
                              {solutionData.notes.map((note: any, index: number) => {
                                // 如果是对象，转换为字符串
                                const noteText = typeof note === 'object' && note !== null 
                                  ? JSON.stringify(note, null, 2) 
                                  : String(note)
                                return (
                                  <div key={index} className="mb-2 last:mb-0 flex items-start">
                                    <span className="text-blue-600 mr-2 mt-0.5">•</span>
                                    <span className="flex-1">{noteText}</span>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 二、处置流程 */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4">二、处置流程</h3>
                    {solutionData?.process && Array.isArray(solutionData.process) && solutionData.process.length > 0 ? (
                      // 如果有结构化数据，显示表格
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-gray-300 text-sm">
                          <thead>
                            <tr className="bg-gray-100">
                              <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">序号</th>
                              <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">时段</th>
                              <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">持续时间(分钟)</th>
                              <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">办件单位</th>
                              <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">联系人</th>
                              <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">处理内容</th>
                            </tr>
                          </thead>
                          <tbody>
                            {solutionData.process.map((item: any, index: number) => (
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="border border-gray-300 px-3 py-2 text-gray-700 text-center">{item.sequence || index + 1}</td>
                                <td className="border border-gray-300 px-3 py-2 text-gray-700">{item.time_period || ''}</td>
                                <td className="border border-gray-300 px-3 py-2 text-gray-700 text-center">{item.duration || ''}</td>
                                <td className="border border-gray-300 px-3 py-2 text-gray-700">{item.unit || workOrder.responsibleUnit || '待分配'}</td>
                                <td className="border border-gray-300 px-3 py-2 text-gray-700">{item.contact || workOrder.hotlineContact || '待补充'}</td>
                                <td className="border border-gray-300 px-3 py-2 text-gray-700">{item.content || ''}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      // 如果没有结构化数据，显示提示
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <p className="text-sm text-gray-600">处置流程信息待生成，请等待AI分析完成</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 底部按钮 */}
              <div className="mt-6 flex gap-3 flex-shrink-0">
                <button
                  onClick={() => {
                    setSolution('')
                    setSolutionData(null)
                    setError(null)
                  }}
                  className="flex-1 px-4 py-3 bg-white border-2 border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium text-sm"
                >
                  重新生成
                </button>
                <button
                  onClick={() => {
                    setShowNotifyModal(true)
                    setNotifyProgress(0)
                  }}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                >
                  立即通知办件单位
                </button>
                <button
                  onClick={() => {
                    // TODO: 实现效能评分功能
                    alert('效能评分功能待实现')
                  }}
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
                >
                  效能评分
                </button>
              </div>
            </div>
          ) : (
            // 显示初始界面或加载状态
            <>
              {generating ? (
                // 加载状态
                <div className="flex-1 flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="animate-spin text-4xl text-blue-500 mb-4">⏳</div>
                    <div className="text-sm text-gray-600">AI正在分析并生成处置方案...</div>
                  </div>
                </div>
              ) : (
                // 初始界面：Logo和按钮区域
                <div className="flex-1 flex flex-col items-center justify-center p-8 min-h-full">
                  {/* AI助手图标 */}
                  <div className="mb-8">
                    <div className="w-28 h-28 rounded-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-blue-500 via-blue-400 to-green-400">
                      <div className="relative z-10">
                        <span className="text-white text-5xl font-bold">IK</span>
                      </div>
                    </div>
                  </div>

                  {/* 问候语 */}
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">
                    你好,我是智能调度引擎
                  </h3>

                  {/* 描述文字 */}
                  <p className="text-sm text-gray-600 text-center leading-relaxed mb-10 max-w-xs">
                    我可以综合天气、社会因素与资源数据,为您生成最优处置流程与处理方案。
                  </p>

                  {/* 错误提示 */}
                  {error && (
                    <div className="w-full max-w-xs mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">{error}</p>
                    </div>
                  )}

                  {/* 生成处置方案按钮 */}
                  <button
                    onClick={handleGenerateSolution}
                    disabled={generating}
                    className="w-full max-w-xs py-4 bg-gradient-to-r from-blue-500 via-blue-400 to-green-500 text-white font-semibold text-base rounded-lg shadow-lg hover:shadow-xl hover:from-blue-600 hover:to-green-600 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {generating ? '正在生成处置方案...' : '智能生成处置方案'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 通知办件部门对话框 */}
      {showNotifyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-[600px] max-w-[90vw] max-h-[90vh] overflow-hidden flex flex-col">
            {/* 对话框头部 */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">通知办件部门</h2>
              <button
                onClick={() => setShowNotifyModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 对话框内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* 办件单位选择表格 */}
              <div className="mb-6">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 w-12"></th>
                      <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700">办件单位</th>
                      <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700">单位类型</th>
                      <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700">联系人</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* 从工单数据中获取办件单位，如果没有则使用默认数据 */}
                    {(() => {
                      const departments = []
                      // 主办单位
                      if (workOrder?.responsibleUnit) {
                        departments.push({
                          id: 0,
                          name: workOrder.responsibleUnit,
                          type: '主办单位',
                          contact: workOrder.contactPhone || '待补充'
                        })
                      }
                      // 协办单位
                      if (workOrder?.assistingUnit && workOrder.assistingUnit !== workOrder.responsibleUnit) {
                        departments.push({
                          id: 1,
                          name: workOrder.assistingUnit,
                          type: '协办单位',
                          contact: workOrder.contactPhone || '待补充'
                        })
                      }
                      // 如果没有数据，使用默认数据
                      if (departments.length === 0) {
                        departments.push(
                          { id: 0, name: '发展公交', type: '主办单位', contact: '李玉·18909990188' },
                          { id: 1, name: '发展公交', type: '主办单位', contact: '李玉·18909990188' }
                        )
                      }
                      return departments.map((dept) => (
                        <tr key={dept.id} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedDepartments.has(dept.id)}
                              onChange={(e) => {
                                const newSelected = new Set(selectedDepartments)
                                if (e.target.checked) {
                                  newSelected.add(dept.id)
                                } else {
                                  newSelected.delete(dept.id)
                                }
                                setSelectedDepartments(newSelected)
                              }}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                          </td>
                          <td className="border border-gray-200 px-4 py-3 text-sm text-gray-800">{dept.name}</td>
                          <td className="border border-gray-200 px-4 py-3 text-sm text-gray-800">{dept.type}</td>
                          <td className="border border-gray-200 px-4 py-3 text-sm text-gray-800">{dept.contact}</td>
                        </tr>
                      ))
                    })()}
                  </tbody>
                </table>
              </div>

              {/* 通知选项 */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">短信通知</label>
                  <button
                    type="button"
                    onClick={() => setSmsNotification(!smsNotification)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      smsNotification ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        smsNotification ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">系统通知</label>
                  <button
                    type="button"
                    onClick={() => setSystemNotification(!systemNotification)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      systemNotification ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        systemNotification ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* 进度指示器 */}
              <div className="flex justify-center mb-6">
                <div className="bg-gray-800 rounded-lg px-6 py-2">
                  <span className="text-white text-sm font-medium">{notifyProgress}%</span>
                </div>
              </div>
            </div>

            {/* 对话框底部按钮 */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowNotifyModal(false)
                  setSelectedDepartments(new Set([0]))
                  setSmsNotification(false)
                  setSystemNotification(true)
                  setNotifyProgress(0)
                }}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                取消
              </button>
              <button
                onClick={async () => {
                  // 模拟通知进度
                  setNotifyProgress(0)
                  for (let i = 0; i <= 96; i += 10) {
                    await new Promise(resolve => setTimeout(resolve, 100))
                    setNotifyProgress(i)
                  }
                  setNotifyProgress(96)
                  
                  // TODO: 调用后端API发送通知
                  // 这里可以添加实际的API调用
                  
                  // 延迟后关闭对话框
                  setTimeout(() => {
                    setShowNotifyModal(false)
                    setSelectedDepartments(new Set([0]))
                    setSmsNotification(false)
                    setSystemNotification(true)
                    setNotifyProgress(0)
                  }, 1000)
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DispatchPage

