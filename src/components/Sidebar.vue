<template>
  <div class="w-72 bg-white border-r border-gray-100 flex flex-col h-full">
    <!-- Logo and Title -->
    <div class="p-5 border-b border-gray-100">
      <div class="flex items-center gap-3">
        <!-- Logo - 绿色波浪形状 -->
        <div class="w-10 h-10 bg-gradient-to-br from-green-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-sm relative overflow-hidden">
          <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 12C2 12 5 8 8 12C11 16 14 8 17 12C20 16 22 12 22 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="text-base font-semibold text-gray-800">
          智慧政务中枢系统
        </span>
      </div>
    </div>

    <!-- Navigation Menu -->
    <div class="p-3 space-y-1">
      <div
        v-for="item in navItems"
        :key="item.id"
        @click="$emit('page-change', item.id)"
        :class="[
          'flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200',
          activePage === item.id
            ? 'nav-item-active text-blue-600'
            : 'text-gray-600 hover:bg-gray-50'
        ]"
      >
        <div :class="[
          'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
          activePage === item.id ? 'bg-blue-100' : 'bg-gray-100'
        ]">
          <!-- 编辑图标 -->
          <svg v-if="item.id === '1'" :class="['w-4 h-4', activePage === item.id ? 'text-blue-500' : 'text-gray-500']" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11 4H4C3.44772 4 3 4.44772 3 5V20C3 20.5523 3.44772 21 4 21H19C19.5523 21 20 20.5523 20 20V13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M18.5 2.5C18.8978 2.10217 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10217 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10217 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <!-- 文档图标 -->
          <svg v-else-if="item.id === '2'" :class="['w-4 h-4', activePage === item.id ? 'text-blue-500' : 'text-gray-500']" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M14 2V8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 13H8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 17H8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <!-- 剪贴板图标 -->
          <svg v-else-if="item.id === '3'" :class="['w-4 h-4', activePage === item.id ? 'text-blue-500' : 'text-gray-500']" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 5H7C6.46957 5 5.96086 5.21071 5.58579 5.58579C5.21071 5.96086 5 6.46957 5 7V19C5 19.5304 5.21071 20.0391 5.58579 20.4142C5.96086 20.7893 6.46957 21 7 21H17C17.5304 21 18.0391 20.7893 18.4142 20.4142C18.7893 20.0391 19 19.5304 19 19V7C19 6.46957 18.7893 5.96086 18.4142 5.58579C18.0391 5.21071 17.5304 5 17 5H15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M9 5C9 4.46957 9.21071 3.96086 9.58579 3.58579C9.96086 3.21071 10.4696 3 11 3H13C13.5304 3 14.0391 3.21071 14.4142 3.58579C14.7893 3.96086 15 4.46957 15 5C15 5.53043 14.7893 6.03914 14.4142 6.41421C14.0391 6.78929 13.5304 7 13 7H11C10.4696 7 9.96086 6.78929 9.58579 6.41421C9.21071 6.03914 9 5.53043 9 5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <!-- 星星图标 -->
          <svg v-else :class="['w-4 h-4', activePage === item.id ? 'text-blue-500' : 'text-gray-500']" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <span class="text-sm font-medium">{{ item.label }}</span>
        <!-- 活跃状态的渐变指示器 -->
        <div v-if="activePage === item.id" class="ml-auto w-5 h-5 rounded-full bg-gradient-to-r from-green-400 to-cyan-400 flex items-center justify-center">
          <svg class="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none">
            <path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- Pending Tasks Section -->
    <div class="flex-1 overflow-y-auto p-3">
      <div class="mb-4">
        <h3 class="text-sm font-medium text-blue-500 mb-3 flex items-center gap-2">
          待受理 
          <span class="text-blue-600 font-semibold">{{ sortedPendingTasks.length }}</span>
        </h3>
        <div v-if="loading" class="text-center py-4 text-sm text-gray-500">
          加载中...
        </div>
        <div v-else-if="error" class="text-center py-4 text-sm text-red-500">
          {{ error }}
        </div>
        <div v-else class="space-y-3">
          <div v-if="sortedPendingTasks.length === 0" class="text-center py-4 text-sm text-gray-500">
            暂无待受理工单
          </div>
          <div
            v-for="task in sortedPendingTasks"
            :key="task.id"
            @click="handleTaskClick(task)"
            :class="[
              'rounded-xl p-3 transition-all cursor-pointer mb-2',
              getSeverityStyles(task.severityLevel).container,
              getSeverityStyles(task.severityLevel).hover
            ]"
          >
            <div class="flex items-start justify-between mb-2">
              <div class="flex items-center gap-2 flex-wrap">
                <!-- 紧急程度标签 -->
                <span v-if="task.category" :class="[
                  'px-2 py-0.5 rounded text-xs font-semibold',
                  getSeverityStyles(task.severityLevel).badge
                ]">
                  {{ task.category }}
                </span>
                <!-- 类型标签 -->
                <span v-if="task.type" class="text-xs text-gray-500">
                  {{ task.type }}
                </span>
                <!-- 工单分类 -->
                <span class="text-xs text-gray-400">工单分类</span>
              </div>
              <span v-if="task.time" class="text-xs text-gray-400 font-medium whitespace-nowrap ml-2">{{ task.time }}</span>
            </div>
            <!-- 问题描述 -->
            <div class="flex items-start gap-2 mb-2">
              <div class="w-5 h-5 rounded bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg class="w-3 h-3 text-gray-400" viewBox="0 0 24 24" fill="none">
                  <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" stroke-width="2"/>
                  <path d="M12 8V12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  <circle cx="12" cy="16" r="1" fill="currentColor"/>
                </svg>
              </div>
              <p class="text-xs text-gray-600 line-clamp-2 leading-relaxed flex-1">
                {{ task.description }}
              </p>
            </div>
            <!-- 热度 -->
            <div v-if="task.priority" class="flex items-center gap-1">
              <span class="text-orange-500 text-sm">🔥</span>
              <span :class="['text-xs font-bold', getSeverityStyles(task.severityLevel).priority || 'text-orange-500']">
                {{ task.priority }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { get } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

type UrgencyLevel = 'urgent' | 'quick' | 'normal'

interface NavItem {
  id: string
  label: string
  icon: string
}

interface PendingTask {
  id: string
  category: string
  type: string
  time: string
  description: string
  fullDescription?: string
  urgent?: boolean
  priority?: number
  icon: string
  urgencyLevel: UrgencyLevel
  severityLevel?: string
}

interface Props {
  activePage: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'page-change': [pageId: string]
  'task-click': [task: PendingTask]
}>()

const pendingTasks = ref<PendingTask[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const navItems: NavItem[] = [
  { id: '1', label: '新热线诉求', icon: 'edit' },
  { id: '2', label: '待处置调度工单', icon: 'document' },
  { id: '3', label: '待评分工单', icon: 'clipboard' },
  { id: '4', label: '已评分工单', icon: 'star' },
]

// 根据热度和严重程度排序
const sortedPendingTasks = computed(() => {
  return [...pendingTasks.value].sort((a, b) => {
    const urgencyOrder = { urgent: 3, quick: 2, normal: 1 }
    const urgencyDiff = urgencyOrder[b.urgencyLevel] - urgencyOrder[a.urgencyLevel]
    
    if (urgencyDiff !== 0) {
      return urgencyDiff
    }
    
    const priorityA = a.priority || 0
    const priorityB = b.priority || 0
    return priorityB - priorityA
  })
})

// 根据严重程度获取样式类
const getSeverityStyles = (severityLevel?: string) => {
  if (!severityLevel || String(severityLevel).trim() === '') {
    return {
      container: 'bg-white border border-gray-100 shadow-sm',
      category: 'text-gray-600',
      description: 'text-gray-700',
      hover: 'hover:shadow-md hover:border-gray-200',
      priority: 'text-gray-600',
      badge: 'bg-gray-100 text-gray-600',
    }
  }

  const level = String(severityLevel).trim()
  const levelLower = level.toLowerCase()
  
  if (level.includes('紧急') || levelLower === 'urgent' || levelLower.includes('urgent')) {
    return {
      container: 'bg-red-50 border-l-4 border-l-red-500 border border-red-100 shadow-sm',
      category: 'text-red-700 font-semibold',
      description: 'text-red-900',
      hover: 'hover:shadow-md hover:bg-red-100',
      priority: 'text-orange-500 font-bold',
      badge: 'bg-red-500 text-white',
    }
  }
  
  if (level.includes('快速') || levelLower === 'quick' || levelLower.includes('quick')) {
    return {
      container: 'bg-orange-50 border-l-4 border-l-orange-400 border border-orange-100 shadow-sm',
      category: 'text-orange-700 font-semibold',
      description: 'text-orange-900',
      hover: 'hover:shadow-md hover:bg-orange-100',
      priority: 'text-orange-500 font-bold',
      badge: 'bg-orange-400 text-white',
    }
  }
  
  return {
    container: 'bg-white border border-gray-100 shadow-sm',
    category: 'text-gray-600',
    description: 'text-gray-700',
    hover: 'hover:shadow-md hover:border-gray-200',
    priority: 'text-gray-600',
    badge: 'bg-gray-100 text-gray-600',
  }
}

const fetchPendingWorkOrders = async () => {
  try {
    loading.value = true
    error.value = null
    
    const response = await get(`${API_ENDPOINTS.hotspotRanking}?top_k=50&refresh=true`)
    
    if (!response.ok) {
      throw new Error(`获取工单列表失败: ${response.status}`)
    }
    
    const data = await response.json()
    
    const tasks: PendingTask[] = (data.ranking || []).map((item: any, index: number) => {
      const issueText = item.issue || ''
      const severityLevel = item.severityLevel || ''
      
      let urgencyLevel: UrgencyLevel = 'normal'
      let category = ''
      let icon = '📄'
      
      if (severityLevel && severityLevel.trim() !== '') {
        const level = String(severityLevel).trim()
        const levelLower = level.toLowerCase()
        
        if (level.includes('紧急') || levelLower === 'urgent' || levelLower.includes('urgent')) {
          urgencyLevel = 'urgent'
          category = '紧急类'
          icon = '🔥'
        } else if (level.includes('快速') || levelLower === 'quick' || levelLower.includes('quick')) {
          urgencyLevel = 'quick'
          category = '快速处理类'
          icon = '⚡'
        }
      } else {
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
        time: '',
        description: issueText.length > 50 ? issueText.substring(0, 50) + '...' : issueText,
        fullDescription: issueText,
        urgent: urgencyLevel === 'urgent',
        priority: item.count || 0,
        icon: icon,
        urgencyLevel: urgencyLevel,
        severityLevel: severityLevel,
      }
    })
    
    pendingTasks.value = tasks
  } catch (err) {
    console.error('获取待受理工单失败:', err)
    error.value = err instanceof Error ? err.message : '获取工单列表失败'
    pendingTasks.value = []
  } finally {
    loading.value = false
  }
}

const handleTaskClick = (task: PendingTask) => {
  pendingTasks.value = pendingTasks.value.filter(t => t.id !== task.id)
  emit('task-click', task)
}

let intervalId: number | null = null

onMounted(() => {
  fetchPendingWorkOrders()
  intervalId = window.setInterval(fetchPendingWorkOrders, 30000)
})

onUnmounted(() => {
  if (intervalId !== null) {
    clearInterval(intervalId)
  }
})
</script>

