import React, { useState, useEffect, useMemo } from 'react'
import { get } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

interface NavItem {
  id: string
  label: string
  icon: string
  active?: boolean
}

type UrgencyLevel = 'urgent' | 'quick' | 'normal'

interface PendingTask {
  id: string
  category: string
  type: string
  time: string
  description: string
  fullDescription?: string // 完整的问题描述，用于填充到诉求内容
  urgent?: boolean
  priority?: number
  icon: string
  urgencyLevel: UrgencyLevel
  severityLevel?: string // 后端返回的严重程度字段
}

interface SidebarProps {
  activePage: string
  onPageChange: (pageId: string) => void
  onTaskClick?: (task: PendingTask) => void
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, onPageChange, onTaskClick }) => {
  const [pendingTasks, setPendingTasks] = useState<PendingTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const navItems: NavItem[] = [
    { id: '1', label: '新热线诉求', icon: '✏️' },
    { id: '2', label: '待处置调度工单', icon: '📋' },
    { id: '3', label: '待评分工单', icon: '📋' },
    { id: '4', label: '已评分工单', icon: '⭐' },
  ]

  // 从后端获取待受理工单（使用hotspot-ranking接口）
  useEffect(() => {
    const fetchPendingWorkOrders = async () => {
      try {
        setLoading(true)
        setError(null)
        // 使用hotspot-ranking接口，获取更多数据（top_k=50），并强制刷新
        const response = await get(`${API_ENDPOINTS.hotspotRanking}?top_k=50&refresh=true`)
        
        if (!response.ok) {
          throw new Error(`获取工单列表失败: ${response.status}`)
        }
        
        const data = await response.json()
        
        // 转换hotspot-ranking数据格式为前端格式
        const tasks: PendingTask[] = (data.ranking || []).map((item: any, index: number) => {
          const issueText = item.issue || ''
          const severityLevel = item.severityLevel || '' // 从后端获取severityLevel
          
          // 调试日志
          if (severityLevel) {
            console.log('工单数据:', { 
              issue: issueText.substring(0, 30), 
              severityLevel,
              count: item.count 
            })
          }
          
          // 根据severityLevel判断紧急程度（优先使用severityLevel）
          let urgencyLevel: UrgencyLevel = 'normal'
          let category = ''
          let icon = '📄'
          
          if (severityLevel && severityLevel.trim() !== '') {
            const level = String(severityLevel).trim()
            const levelLower = level.toLowerCase()
            console.log('判断severityLevel:', { level, levelLower, includes紧急: level.includes('紧急'), includesurgent: levelLower.includes('urgent') })
            
            // 判断是否为紧急（包含"紧急"关键字）
            if (level.includes('紧急') || levelLower === 'urgent' || levelLower.includes('urgent')) {
              urgencyLevel = 'urgent'
              category = '紧急类'
              icon = '🔥'
              console.log('设置为紧急:', urgencyLevel)
            } else if (level.includes('快速') || levelLower === 'quick' || levelLower.includes('quick')) {
              urgencyLevel = 'quick'
              category = '快速处理类'
              icon = '⚡'
              console.log('设置为快速:', urgencyLevel)
            } else {
              console.log('未匹配到紧急或快速，使用默认normal')
            }
          } else {
            console.log('severityLevel为空，使用备用逻辑')
            // 如果没有severityLevel，根据count（热度）判断紧急程度（备用逻辑）
            const count = item.count || 0
            if (count >= 5) {
              urgencyLevel = 'urgent'
              category = '紧急类'
              icon = '🔥'
            } else if (count >= 3) {
              urgencyLevel = 'quick'
              category = '快速处理类'
              icon = '⚡'
            }
          }
          
          // 从问题文本中提取类型（简单处理）
          let type = '问题类型'
          if (issueText.includes('水管') || issueText.includes('供水') || issueText.includes('停水')) {
            type = '给排水'
          } else if (issueText.includes('燃气') || issueText.includes('泄漏')) {
            type = '燃气安全'
          } else if (issueText.includes('道路') || issueText.includes('交通')) {
            type = '道路交通'
          } else if (issueText.includes('路灯') || issueText.includes('照明')) {
            type = '市政照明'
          } else if (issueText.includes('垃圾')) {
            type = '环境卫生'
          }
          
          return {
            id: item.cluster_id || `cluster-${index}`,
            category: category,
            type: type,
            time: '', // hotspot-ranking接口不包含时间信息
            description: issueText.length > 50 ? issueText.substring(0, 50) + '...' : issueText,
            fullDescription: issueText, // 保存完整的问题文本
            urgent: urgencyLevel === 'urgent',
            priority: item.count || 0, // 使用count作为priority（热度）
            icon: icon,
            urgencyLevel: urgencyLevel,
            severityLevel: severityLevel, // 保存severityLevel用于颜色判断
          }
        })
        
        setPendingTasks(tasks)
      } catch (err) {
        console.error('获取待受理工单失败:', err)
        setError(err instanceof Error ? err.message : '获取工单列表失败')
        // 如果获取失败，使用空数组
        setPendingTasks([])
      } finally {
        setLoading(false)
      }
    }

    fetchPendingWorkOrders()
    
    // 每30秒刷新一次
    const interval = setInterval(fetchPendingWorkOrders, 30000)
    
    return () => clearInterval(interval)
  }, [])

  // 根据热度和严重程度排序（后端已排序，这里作为备用）
  const sortedPendingTasks = useMemo(() => {
    return [...pendingTasks].sort((a, b) => {
      // 首先按严重程度排序：urgent > quick > normal
      const urgencyOrder = { urgent: 3, quick: 2, normal: 1 }
      const urgencyDiff = urgencyOrder[b.urgencyLevel] - urgencyOrder[a.urgencyLevel]
      
      if (urgencyDiff !== 0) {
        return urgencyDiff
      }
      
      // 如果严重程度相同，按热度（priority）排序，数字越大越靠前
      const priorityA = a.priority || 0
      const priorityB = b.priority || 0
      return priorityB - priorityA
    })
  }, [pendingTasks])

  // 根据严重程度（severityLevel）获取样式类
  const getSeverityStyles = (severityLevel?: string) => {
    // 根据后端返回的 severityLevel 字段决定颜色
    if (!severityLevel || String(severityLevel).trim() === '') {
      // 如果没有 severityLevel，使用默认样式
      console.log('getSeverityStyles: severityLevel为空，返回灰色')
      return {
        container: 'bg-gray-50 border-l-4 border-gray-400 border-t border-r border-b border-gray-200',
        category: 'text-gray-600',
        description: 'text-gray-700',
        hover: 'hover:border-gray-500 hover:bg-gray-100 hover:shadow-sm',
        priority: 'text-gray-600',
      }
    }

    const level = String(severityLevel).trim()
    const levelLower = level.toLowerCase()
    
    console.log('getSeverityStyles判断:', { severityLevel, level, levelLower })
    
    // 紧急 - 红色（包含"紧急"关键字）
    if (level.includes('紧急') || levelLower === 'urgent' || levelLower.includes('urgent')) {
      console.log('返回红色样式')
      return {
        container: 'bg-red-50 border-l-4 border-red-600 border-t border-r border-b border-red-300 shadow-sm',
        category: 'text-red-700 font-semibold',
        description: 'text-red-900',
        hover: 'hover:border-red-500 hover:bg-red-100 hover:shadow-md',
        priority: 'text-red-700 font-bold',
      }
    }
    
    // 快速 - 橙色（包含"快速"关键字）
    if (level.includes('快速') || levelLower === 'quick' || levelLower.includes('quick')) {
      console.log('返回橙色样式')
      return {
        container: 'bg-orange-50 border-l-4 border-orange-500 border-t border-r border-b border-orange-200 shadow-sm',
        category: 'text-orange-700 font-semibold',
        description: 'text-orange-900',
        hover: 'hover:border-orange-400 hover:bg-orange-100 hover:shadow-md',
        priority: 'text-orange-700 font-bold',
      }
    }
    
    // 普通 - 灰色（其他情况）
    console.log('返回灰色样式（默认）')
    return {
      container: 'bg-gray-50 border-l-4 border-gray-400 border-t border-r border-b border-gray-200',
      category: 'text-gray-600',
      description: 'text-gray-700',
      hover: 'hover:border-gray-500 hover:bg-gray-100 hover:shadow-sm',
      priority: 'text-gray-600',
    }
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo and Title */}
      <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white text-xl font-bold">M</span>
            </div>
            <span className="text-base font-semibold text-gray-800">
              智慧政务中枢系统
            </span>
          </div>
      </div>

      {/* Navigation Menu */}
      <div className="p-4 space-y-2">
        {navItems.map((item) => (
          <div
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${
              activePage === item.id
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-sm font-medium">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Pending Tasks Section */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            待受理 {sortedPendingTasks.length}
          </h3>
          {loading && (
            <div className="text-center py-4 text-sm text-gray-500">
              加载中...
            </div>
          )}
          {error && (
            <div className="text-center py-4 text-sm text-red-500">
              {error}
            </div>
          )}
          {!loading && !error && (
            <div className="space-y-3">
              {sortedPendingTasks.length === 0 ? (
                <div className="text-center py-4 text-sm text-gray-500">
                  暂无待受理工单
                </div>
              ) : (
                sortedPendingTasks.map((task) => {
                  // 根据severityLevel决定颜色
                  const severityLevel = task.severityLevel || ''
                  console.log('渲染工单:', { 
                    id: task.id,
                    description: task.description.substring(0, 30),
                    severityLevel,
                    urgencyLevel: task.urgencyLevel
                  })
                  const styles = getSeverityStyles(severityLevel)
                  console.log('获取到的样式:', { 
                    container: styles.container.substring(0, 50),
                    isRed: styles.container.includes('red'),
                    isOrange: styles.container.includes('orange'),
                    isGray: styles.container.includes('gray')
                  })
                  return (
                    <div
                      key={task.id}
                      onClick={() => {
                        // 从列表中移除该工单
                        setPendingTasks(prevTasks => prevTasks.filter(t => t.id !== task.id))
                        // 调用回调函数，填充内容到诉求输入框
                        if (onTaskClick) {
                          onTaskClick(task)
                        }
                      }}
                      className={`rounded-lg p-3 ${styles.container} ${styles.hover} hover:shadow-sm transition-all cursor-pointer`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          {task.category && (
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-xs font-medium ${styles.category}`}>
                                {task.category}
                              </span>
                              {task.type && (
                                <>
                                  <span className="text-gray-400">•</span>
                                  <span className="text-xs text-gray-600">
                                    {task.type}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                          {!task.category && task.type && (
                            <span className="text-xs text-gray-600 mb-1 block">{task.type}</span>
                          )}
                        </div>
                        {task.time && (
                          <span className="text-xs text-gray-500 font-medium">{task.time}</span>
                        )}
                      </div>
                      <p className={`text-xs mb-2 line-clamp-2 leading-relaxed ${styles.description || 'text-gray-700'}`}>
                        {task.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{task.icon}</span>
                        {task.priority && (
                          <span className={`text-xs font-semibold ${styles.priority || 'text-gray-600'}`}>
                            热度: {task.priority}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Sidebar
