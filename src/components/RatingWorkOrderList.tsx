import React, { useState, useEffect } from 'react'
import { get } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

interface WorkOrder {
  id: string
  work_order_number?: string
  urgencyLevel: 'urgent' | 'quick' | 'normal'
  category: string
  type: string
  ticketCategory?: string
  date: string
  time: string
  responsibleUnit: string
  summary: string
  priority?: number
  [key: string]: any
}

interface RatingWorkOrderListProps {
  onRate?: (workOrderId: string, workOrderData?: any) => void
}

const RatingWorkOrderList: React.FC<RatingWorkOrderListProps> = ({ onRate }) => {
  const [searchKeyword, setSearchKeyword] = useState('')
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 从后端获取待评分工单
  useEffect(() => {
    const fetchWorkOrders = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await get(API_ENDPOINTS.getWorkOrderNoScore)
        
        if (!response.ok) {
          throw new Error(`获取工单列表失败: ${response.status}`)
        }
        
        const data = await response.json()
        const orders: WorkOrder[] = (data.work_orders || []).map((item: any) => ({
          id: item.id || item.work_order_number || '',
          work_order_number: item.work_order_number,
          urgencyLevel: item.urgencyLevel || 'normal',
          category: item.category || '普通类',
          type: item.type || '问题类型',
          ticketCategory: item.ticketCategory || '候车时间长',
          date: item.date || '',
          time: item.time || '',
          responsibleUnit: item.responsibleUnit || '待分配',
          summary: item.summary || '',
          priority: item.priority || 0,
          ...item // 保留所有其他字段
        }))
        
        setWorkOrders(orders)
      } catch (err) {
        console.error('获取待评分工单失败:', err)
        setError(err instanceof Error ? err.message : '获取工单列表失败')
        setWorkOrders([])
      } finally {
        setLoading(false)
      }
    }

    fetchWorkOrders()
    
    // 每30秒刷新一次
    const interval = setInterval(fetchWorkOrders, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const handleRate = (workOrder: WorkOrder) => {
    console.log('点击效能评分按钮，工单:', workOrder)
    if (onRate) {
      const workOrderId = workOrder.work_order_number || workOrder.id
      onRate(workOrderId, workOrder)
    } else {
      console.warn('onRate 回调未定义')
    }
  }

  // 过滤工单（根据搜索关键词）
  const filteredWorkOrders = workOrders.filter(order => {
    if (!searchKeyword.trim()) return true
    const keyword = searchKeyword.toLowerCase()
    return (
      order.summary?.toLowerCase().includes(keyword) ||
      order.type?.toLowerCase().includes(keyword) ||
      order.responsibleUnit?.toLowerCase().includes(keyword) ||
      order.work_order_number?.toLowerCase().includes(keyword) ||
      order.location?.toLowerCase().includes(keyword)
    )
  })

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
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="max-w-6xl mx-auto p-8">
        {/* 页面标题和搜索栏 */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">待评分工单</h1>
          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="输入搜索关键词"
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-64"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            </div>
            <button 
              onClick={() => {
                // 搜索功能已通过filteredWorkOrders实现
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              搜索
            </button>
          </div>
        </div>

        {/* 加载状态 */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin text-4xl text-blue-500 mb-4">⏳</div>
            <p className="text-gray-500 text-sm">加载中...</p>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* 工单列表 */}
        {!loading && !error && (
          <div className="space-y-4">
            {filteredWorkOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              {/* 工单头部 */}
              <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* 紧急类标签 */}
                  {order.urgencyLevel === 'urgent' && (
                    <span className={`px-2.5 py-1 rounded text-xs font-semibold ${getUrgencyBadgeStyle(order.urgencyLevel)}`}>
                      {order.category}
                    </span>
                  )}
                  
                  {/* 类型标签 */}
                  <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
                    {order.type}
                  </span>
                  
                  {/* 工单分类标签 */}
                  {order.ticketCategory && (
                    <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
                      {order.ticketCategory}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  {/* 时钟图标 */}
                  <span className="text-gray-400 text-base">🕐</span>
                  
                  {/* 优先级火焰图标 */}
                  {order.priority && order.priority > 0 && (
                    <div className="flex items-center gap-1">
                      <span className="text-red-500 text-base">🔥</span>
                      <span className="text-red-600 text-xs font-bold">{order.priority}</span>
                    </div>
                  )}
                  
                  {/* 日期时间 */}
                  <div className="text-right">
                    <div className="text-sm text-gray-700 font-medium">
                      {order.date ? `${order.date.split('-')[0]}年${order.date.split('-')[1]}月${order.date.split('-')[2]}日` : ''}
                    </div>
                    <div className="text-xs text-gray-500">{order.time}</div>
                  </div>
                  
                  {/* 效能评分按钮 */}
                  <button
                    onClick={() => handleRate(order)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap shadow-sm"
                  >
                    效能评分
                  </button>
                </div>
              </div>

              {/* 工单详情 */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                {/* 主办单位 */}
                <div className="flex items-start gap-2">
                  <span className="text-sm font-medium text-gray-600 whitespace-nowrap">主办单位:</span>
                  <span className="text-sm text-gray-800">{order.responsibleUnit}</span>
                </div>

                {/* 事件摘要 */}
                <div className="flex items-start gap-2">
                  <span className="text-sm font-medium text-gray-600 whitespace-nowrap">事件摘要:</span>
                  <p className="text-sm text-gray-800 leading-relaxed flex-1">
                    {order.summary}
                  </p>
                </div>
              </div>
            </div>
            ))}
          </div>
        )}

        {/* 空状态 */}
        {!loading && !error && filteredWorkOrders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-sm">
              {searchKeyword ? '未找到匹配的工单' : '暂无待评分工单'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default RatingWorkOrderList

