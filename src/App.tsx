import { useState } from 'react'
import Sidebar from './components/Sidebar'
import MainContent from './components/MainContent'
import AIPanel from './components/AIPanel'
import WorkOrderList from './components/WorkOrderList'
import DispatchPage from './components/DispatchPage'
import RatingWorkOrderList from './components/RatingWorkOrderList'
import RatingPage from './components/RatingPage'
import ScoredWorkOrderList from './components/ScoredWorkOrderList'
import { get } from './services/api'
import { API_ENDPOINTS } from './config/api'

function App() {
  const [activePage, setActivePage] = useState<string>('1') // '1' = 新热线诉求, '2' = 待处置调度工单
  const [dispatchWorkOrderId, setDispatchWorkOrderId] = useState<string | null>(null)
  const [dispatchWorkOrderData, setDispatchWorkOrderData] = useState<any>(null)
  const [ratingWorkOrderId, setRatingWorkOrderId] = useState<string | null>(null)
  const [ratingWorkOrderData, setRatingWorkOrderData] = useState<any>(null)
  const [appealContent, setAppealContent] = useState<string>('')
  const [selectedWorkOrderData, setSelectedWorkOrderData] = useState<any>(null) // 选中的待受理工单数据

  const handleBackFromDispatch = () => {
    setDispatchWorkOrderId(null)
    setDispatchWorkOrderData(null)
  }

  const handleBackFromRating = () => {
    setRatingWorkOrderId(null)
    setRatingWorkOrderData(null)
  }

  const handleNavigateToDispatch = (workOrderId: string, workOrderData?: any) => {
    console.log('导航到调度页面，工单ID:', workOrderId, '工单数据:', workOrderData)
    setDispatchWorkOrderId(workOrderId)
    setDispatchWorkOrderData(workOrderData) // 传递完整的工单数据
    setActivePage('2')
  }

  const handleDispatchFromAIPanel = (workOrder: any) => {
    console.log('从AIPanel跳转到调度页面，工单数据:', workOrder)
    const workOrderId = workOrder.ticket_number || workOrder.ticketNumber || `workorder-${Date.now()}`
    setDispatchWorkOrderId(workOrderId)
    setDispatchWorkOrderData(workOrder)
    setActivePage('2')
  }

  const handleTaskClick = async (task: any) => {
    console.log('点击待受理工单:', task)
    // 将工单的完整描述内容填充到诉求内容中
    const contentToFill = task.fullDescription || task.description || ''
    setAppealContent(contentToFill)
    
    // 从后端获取完整的工单信息
    try {
      const issue = task.fullDescription || task.description || ''
      if (issue) {
        const response = await get(`${API_ENDPOINTS.getWorkOrderByIssue}?issue=${encodeURIComponent(issue)}`)
        if (response.ok) {
          const workOrderData = await response.json()
          console.log('获取到完整工单信息:', workOrderData)
          // 合并待受理工单数据和完整工单数据
          setSelectedWorkOrderData({
            ...task,
            ...workOrderData,
            // 保留原有的字段
            id: task.id,
            category: task.category,
            type: task.type,
            urgencyLevel: task.urgencyLevel,
            severityLevel: workOrderData.severityLevel || task.severityLevel,
            priority: task.priority,
          })
        } else {
          console.warn('获取完整工单信息失败，使用基础数据')
          setSelectedWorkOrderData(task)
        }
      } else {
        setSelectedWorkOrderData(task)
      }
    } catch (error) {
      console.error('获取完整工单信息出错:', error)
      // 如果获取失败，使用基础数据
      setSelectedWorkOrderData(task)
    }
    
    // 切换到新热线诉求页面
    setActivePage('1')
  }

  // 如果正在显示调度页面
  if (dispatchWorkOrderId) {
    return (
      <div className="flex h-screen w-screen bg-gray-50 overflow-hidden fixed inset-0">
        <Sidebar 
          activePage="2" 
          onPageChange={(pageId) => {
            if (pageId !== '2') {
              setDispatchWorkOrderId(null)
              setDispatchWorkOrderData(null)
              setActivePage(pageId)
            }
          }} 
        />
        <div className="flex-1 flex overflow-hidden min-w-0 h-full">
          <DispatchPage
            workOrderId={dispatchWorkOrderId}
            workOrderData={dispatchWorkOrderData}
            onBack={handleBackFromDispatch}
          />
        </div>
      </div>
    )
  }

  // 如果正在显示评分页面
  if (ratingWorkOrderId) {
    return (
      <div className="flex h-screen w-screen bg-gray-50 overflow-hidden fixed inset-0">
        <Sidebar 
          activePage="3" 
          onPageChange={(pageId) => {
            if (pageId !== '3') {
              setRatingWorkOrderId(null)
              setRatingWorkOrderData(null)
              setActivePage(pageId)
            }
          }} 
        />
        <div className="flex-1 flex overflow-hidden min-w-0 h-full">
          <RatingPage
            workOrderId={ratingWorkOrderId}
            workOrderData={ratingWorkOrderData}
            onBack={handleBackFromRating}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        activePage={activePage} 
        onPageChange={setActivePage}
        onTaskClick={handleTaskClick}
      />
      {activePage === '1' ? (
        <>
          <MainContent 
            content={appealContent}
            onContentChange={setAppealContent}
          />
          <AIPanel 
            onDispatch={handleDispatchFromAIPanel}
            workOrderData={selectedWorkOrderData}
          />
        </>
      ) : activePage === '2' ? (
        <WorkOrderList onDispatch={handleNavigateToDispatch} />
      ) : activePage === '3' ? (
        <RatingWorkOrderList onRate={(workOrderId, workOrderData) => {
          console.log('点击效能评分，工单ID:', workOrderId, '工单数据:', workOrderData)
          setRatingWorkOrderId(workOrderId)
          setRatingWorkOrderData(workOrderData)
        }} />
      ) : activePage === '4' ? (
        <ScoredWorkOrderList />
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">页面开发中...</p>
        </div>
      )}
    </div>
  )
}

export default App




