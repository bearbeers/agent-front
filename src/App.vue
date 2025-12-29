<template>
  <!-- 如果正在显示调度页面 -->
  <div v-if="dispatchWorkOrderId" class="flex h-screen w-screen bg-gray-50 overflow-hidden fixed inset-0">
    <Sidebar 
      active-page="2" 
      @page-change="(pageId) => {
        if (pageId !== '2') {
          dispatchWorkOrderId = null
          dispatchWorkOrderData = null
          activePage = pageId
        }
      }" 
    />
    <div class="flex-1 flex overflow-hidden min-w-0 h-full">
      <DispatchPage
        :work-order-id="dispatchWorkOrderId"
        :work-order-data="dispatchWorkOrderData"
        @back="handleBackFromDispatch"
      />
    </div>
  </div>

  <!-- 如果正在显示评分页面 -->
  <div v-else-if="ratingWorkOrderId" class="flex h-screen w-screen bg-gray-50 overflow-hidden fixed inset-0">
    <Sidebar 
      active-page="3" 
      @page-change="(pageId) => {
        if (pageId !== '3') {
          ratingWorkOrderId = null
          ratingWorkOrderData = null
          activePage = pageId
        }
      }" 
    />
    <div class="flex-1 flex overflow-hidden min-w-0 h-full">
      <RatingPage
        :work-order-id="ratingWorkOrderId"
        :work-order-data="ratingWorkOrderData"
        @back="handleBackFromRating"
      />
    </div>
  </div>

  <!-- 主页面 -->
  <div v-else class="flex h-screen bg-gray-50">
    <Sidebar 
      :active-page="activePage" 
      @page-change="activePage = $event"
      @task-click="handleTaskClick"
    />
    <MainContent 
      v-if="activePage === '1'"
      :content="appealContent"
      @content-change="appealContent = $event"
    />
    <AIPanel 
      v-if="activePage === '1'"
      @dispatch="handleDispatchFromAIPanel"
      :work-order-data="selectedWorkOrderData"
    />
    <WorkOrderList 
      v-else-if="activePage === '2'"
      @dispatch="handleNavigateToDispatch" 
    />
    <RatingWorkOrderList 
      v-else-if="activePage === '3'"
      @rate="(workOrderId, workOrderData) => {
        console.log('点击效能评分，工单ID:', workOrderId, '工单数据:', workOrderData)
        ratingWorkOrderId = workOrderId
        ratingWorkOrderData = workOrderData
      }" 
    />
    <ScoredWorkOrderList v-else-if="activePage === '4'" />
    <div v-else class="flex-1 flex items-center justify-center">
      <p class="text-gray-500">页面开发中...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Sidebar from './components/Sidebar.vue'
import MainContent from './components/MainContent.vue'
import AIPanel from './components/AIPanel.vue'
import WorkOrderList from './components/WorkOrderList.vue'
import DispatchPage from './components/DispatchPage.vue'
import RatingWorkOrderList from './components/RatingWorkOrderList.vue'
import RatingPage from './components/RatingPage.vue'
import ScoredWorkOrderList from './components/ScoredWorkOrderList.vue'
import { get } from './services/api'
import { API_ENDPOINTS } from './config/api'

const activePage = ref<string>('1') // '1' = 新热线诉求, '2' = 待处置调度工单
const dispatchWorkOrderId = ref<string | null>(null)
const dispatchWorkOrderData = ref<any>(null)
const ratingWorkOrderId = ref<string | null>(null)
const ratingWorkOrderData = ref<any>(null)
const appealContent = ref<string>('')
const selectedWorkOrderData = ref<any>(null) // 选中的待受理工单数据

const handleBackFromDispatch = () => {
  dispatchWorkOrderId.value = null
  dispatchWorkOrderData.value = null
}

const handleBackFromRating = () => {
  ratingWorkOrderId.value = null
  ratingWorkOrderData.value = null
}

const handleNavigateToDispatch = (workOrderId: string, workOrderData?: any) => {
  console.log('导航到调度页面，工单ID:', workOrderId, '工单数据:', workOrderData)
  dispatchWorkOrderId.value = workOrderId
  dispatchWorkOrderData.value = workOrderData // 传递完整的工单数据
  activePage.value = '2'
}

const handleDispatchFromAIPanel = (workOrder: any) => {
  console.log('从AIPanel跳转到调度页面，工单数据:', workOrder)
  const workOrderId = workOrder.ticket_number || workOrder.ticketNumber || `workorder-${Date.now()}`
  dispatchWorkOrderId.value = workOrderId
  dispatchWorkOrderData.value = workOrder
  activePage.value = '2'
}

const handleTaskClick = async (task: any) => {
  console.log('点击待受理工单:', task)
  // 将工单的完整描述内容填充到诉求内容中
  const contentToFill = task.fullDescription || task.description || ''
  appealContent.value = contentToFill
  
  // 从后端获取完整的工单信息
  try {
    const issue = task.fullDescription || task.description || ''
    if (issue) {
      const response = await get(`${API_ENDPOINTS.getWorkOrderByIssue}?issue=${encodeURIComponent(issue)}`)
      if (response.ok) {
        const workOrderData = await response.json()
        console.log('获取到完整工单信息:', workOrderData)
        // 合并待受理工单数据和完整工单数据
        selectedWorkOrderData.value = {
          ...task,
          ...workOrderData,
          // 保留原有的字段
          id: task.id,
          category: task.category,
          type: task.type,
          urgencyLevel: task.urgencyLevel,
          severityLevel: workOrderData.severityLevel || task.severityLevel,
          priority: task.priority,
        }
      } else {
        console.warn('获取完整工单信息失败，使用基础数据')
        selectedWorkOrderData.value = task
      }
    } else {
      selectedWorkOrderData.value = task
    }
  } catch (error) {
    console.error('获取完整工单信息出错:', error)
    // 如果获取失败，使用基础数据
    selectedWorkOrderData.value = task
  }
  
  // 切换到新热线诉求页面
  activePage.value = '1'
}
</script>

