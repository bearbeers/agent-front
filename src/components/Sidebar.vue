<template>
  <div class="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
    <!-- Logo and Title -->
    <div class="p-6 border-b border-gray-200">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm">
          <span class="text-white text-xl font-bold">M</span>
        </div>
        <span class="text-base font-semibold text-gray-800">
          智慧政务中枢系统
        </span>
      </div>
    </div>

    <!-- Navigation Menu -->
    <div class="p-4 space-y-2">
      <div
        v-for="item in navItems"
        :key="item.id"
        @click="$emit('page-change', item.id)"
        :class="[
          'flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors',
          activePage === item.id
            ? 'bg-blue-50 text-blue-600'
            : 'text-gray-700 hover:bg-gray-50'
        ]"
      >
        <span class="text-xl">{{ item.icon }}</span>
        <span class="text-sm font-medium">{{ item.label }}</span>
      </div>
    </div>

    <!-- Pending Tasks Section -->
    <div class="flex-1 overflow-y-auto p-4">
      <div class="mb-4">
        <h3 class="text-sm font-semibold text-gray-700 mb-3">
          待受理 {{ sortedPendingTasks.length }}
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
              'rounded-lg p-3 transition-all cursor-pointer',
              getSeverityStyles(task.severityLevel).container,
              getSeverityStyles(task.severityLevel).hover,
              'hover:shadow-sm'
            ]"
          >
            <div class="flex items-start justify-between mb-2">
              <div class="flex-1">
                <div v-if="task.category" class="flex items-center gap-2 mb-1">
                  <span :class="['text-xs font-medium', getSeverityStyles(task.severityLevel).category]">
                    {{ task.category }}
                  </span>
                  <span v-if="task.type" class="text-gray-400">•</span>
                  <span v-if="task.type" class="text-xs text-gray-600">
                    {{ task.type }}
                  </span>
                </div>
                <span v-else-if="task.type" class="text-xs text-gray-600 mb-1 block">{{ task.type }}</span>
              </div>
              <span v-if="task.time" class="text-xs text-gray-500 font-medium">{{ task.time }}</span>
            </div>
            <p :class="['text-xs mb-2 line-clamp-2 leading-relaxed', getSeverityStyles(task.severityLevel).description || 'text-gray-700']">
              {{ task.description }}
            </p>
            <div class="flex items-center gap-2">
              <span class="text-sm">{{ task.icon }}</span>
              <span v-if="task.priority" :class="['text-xs font-semibold', getSeverityStyles(task.severityLevel).priority || 'text-gray-600']">
                热度: {{ task.priority }}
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
  { id: '1', label: '新热线诉求', icon: '✏️' },
  { id: '2', label: '待处置调度工单', icon: '📋' },
  { id: '3', label: '待评分工单', icon: '📋' },
  { id: '4', label: '已评分工单', icon: '⭐' },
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
      container: 'bg-gray-50 border-l-4 border-gray-400 border-t border-r border-b border-gray-200',
      category: 'text-gray-600',
      description: 'text-gray-700',
      hover: 'hover:border-gray-500 hover:bg-gray-100 hover:shadow-sm',
      priority: 'text-gray-600',
    }
  }

  const level = String(severityLevel).trim()
  const levelLower = level.toLowerCase()
  
  if (level.includes('紧急') || levelLower === 'urgent' || levelLower.includes('urgent')) {
    return {
      container: 'bg-red-50 border-l-4 border-red-600 border-t border-r border-b border-red-300 shadow-sm',
      category: 'text-red-700 font-semibold',
      description: 'text-red-900',
      hover: 'hover:border-red-500 hover:bg-red-100 hover:shadow-md',
      priority: 'text-red-700 font-bold',
    }
  }
  
  if (level.includes('快速') || levelLower === 'quick' || levelLower.includes('quick')) {
    return {
      container: 'bg-orange-50 border-l-4 border-orange-500 border-t border-r border-b border-orange-200 shadow-sm',
      category: 'text-orange-700 font-semibold',
      description: 'text-orange-900',
      hover: 'hover:border-orange-400 hover:bg-orange-100 hover:shadow-md',
      priority: 'text-orange-700 font-bold',
    }
  }
  
  return {
    container: 'bg-gray-50 border-l-4 border-gray-400 border-t border-r border-b border-gray-200',
    category: 'text-gray-600',
    description: 'text-gray-700',
    hover: 'hover:border-gray-500 hover:bg-gray-100 hover:shadow-sm',
    priority: 'text-gray-600',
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

