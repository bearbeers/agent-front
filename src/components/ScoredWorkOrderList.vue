<template>
  <div class="flex-1 overflow-y-auto bg-white">
    <div class="max-w-6xl mx-auto p-8">
      <!-- 搜索栏 -->
      <div class="flex items-center justify-end mb-6">
        <div class="flex items-center gap-2">
          <div class="relative">
            <input
              type="text"
              :value="searchKeyword"
              @input="searchKeyword = ($event.target as HTMLInputElement).value"
              placeholder="输入搜索关键词"
              class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-64"
            />
            <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          </div>
          <button 
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            搜索
          </button>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="text-center py-12">
        <div class="animate-spin text-4xl text-blue-500 mb-4">⏳</div>
        <p class="text-gray-500 text-sm">加载中...</p>
      </div>

      <!-- 错误提示 -->
      <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
        <p class="text-red-600 text-sm">{{ error }}</p>
      </div>

      <!-- 工单列表 -->
      <div v-if="!loading && !error" class="space-y-4">
        <div
          v-for="order in filteredWorkOrders"
          :key="order.id"
          class="bg-white rounded-lg border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <!-- 工单头部 -->
          <div class="flex items-start justify-between mb-4 flex-wrap gap-3">
            <div class="flex items-center gap-2 flex-wrap">
              <!-- 紧急类标签 -->
              <span
                v-if="order.urgencyLevel === 'urgent'"
                :class="['px-2.5 py-1 rounded text-xs font-semibold', getUrgencyBadgeStyle(order.urgencyLevel)]"
              >
                {{ order.category }}
              </span>
              
              <!-- 类型标签 -->
              <span class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
                {{ order.type }}
              </span>
              
              <!-- 工单分类标签 -->
              <span
                v-if="order.ticketCategory"
                class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200"
              >
                {{ order.ticketCategory }}
              </span>

              <!-- 时钟图标 -->
              <span class="text-gray-400 text-base">🕐</span>
              
              <!-- 优先级火焰图标 -->
              <div v-if="order.priority && order.priority > 0" class="flex items-center gap-1">
                <span class="text-red-500 text-base">🔥</span>
                <span class="text-red-600 text-xs font-bold">{{ order.priority }}</span>
              </div>
            </div>

            <!-- 日期时间和效能评分 -->
            <div class="flex flex-col items-end gap-1">
              <div class="text-sm text-gray-700 font-medium">
                {{ formatDateTime(order.date, order.time) }}
              </div>
              <div v-if="order.efficiencyScore !== undefined" class="text-sm text-blue-600 font-semibold">
                效能评分: {{ order.efficiencyScore }}
              </div>
            </div>
          </div>

          <!-- 工单详情 -->
          <div class="space-y-3 pt-2 border-t border-gray-100">
            <!-- 主办单位 -->
            <div class="flex items-start gap-2">
              <span class="text-sm font-medium text-gray-600 whitespace-nowrap">主办单位:</span>
              <span class="text-sm text-gray-800">{{ order.responsibleUnit }}</span>
            </div>

            <!-- 事件摘要 -->
            <div class="flex items-start gap-2">
              <span class="text-sm font-medium text-gray-600 whitespace-nowrap">事件摘要:</span>
              <p class="text-sm text-gray-800 leading-relaxed flex-1">
                {{ order.summary }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && !error && filteredWorkOrders.length === 0" class="text-center py-12">
        <p class="text-gray-500 text-sm">
          {{ searchKeyword ? '未找到匹配的工单' : '暂无已评分工单' }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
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
  efficiencyScore?: number
  [key: string]: any
}

const searchKeyword = ref('')
const workOrders = ref<WorkOrder[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

// 模拟数据（用于演示）
const getMockData = (): WorkOrder[] => {
  return [
    {
      id: '1',
      work_order_number: 'WO-2025-001',
      urgencyLevel: 'urgent',
      category: '紧急类',
      type: '公交投诉类',
      ticketCategory: '候车时间长',
      date: '2025-12-12',
      time: '10:31',
      responsibleUnit: '发展公交',
      summary: '10月15日上午7点5分女士致电反映,在船山区滨江中路通泉街口站台等待18路B线路的公交车,公交车迟迟未到站,平时公交车6点50分左右到达站点。诉求:希望处理公交车迟迟未到站的问题。',
      priority: 99,
      efficiencyScore: 98
    },
    {
      id: '2',
      work_order_number: 'WO-2025-002',
      urgencyLevel: 'urgent',
      category: '紧急类',
      type: '公交投诉类',
      ticketCategory: '候车时间长',
      date: '2025-12-12',
      time: '10:31',
      responsibleUnit: '发展公交',
      summary: '10月15日上午7点5分女士致电反映,在船山区滨江中路通泉街口站台等待18路B线路的公交车,公交车迟迟未到站,平时公交车6点50分左右到达站点。诉求:希望处理公交车迟迟未到站的问题。内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容内容',
      priority: 99,
      efficiencyScore: 98
    }
  ]
}

// 过滤工单（根据搜索关键词）
const filteredWorkOrders = computed(() => {
  if (!searchKeyword.value.trim()) return workOrders.value
  
  const keyword = searchKeyword.value.toLowerCase()
  return workOrders.value.filter(order => (
    order.summary?.toLowerCase().includes(keyword) ||
    order.type?.toLowerCase().includes(keyword) ||
    order.responsibleUnit?.toLowerCase().includes(keyword) ||
    order.work_order_number?.toLowerCase().includes(keyword) ||
    order.ticketCategory?.toLowerCase().includes(keyword)
  ))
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

// 格式化日期时间
const formatDateTime = (date: string, time: string) => {
  if (!date) return ''
  const dateParts = date.split('-')
  if (dateParts.length === 3) {
    return `${dateParts[0]}年${dateParts[1]}月${dateParts[2]}日 ${time}`
  }
  return `${date} ${time}`
}

const fetchWorkOrders = async () => {
  try {
    loading.value = true
    error.value = null
    
    try {
      const response = await get(API_ENDPOINTS.getWorkOrderScored)
      console.log('已评分工单接口响应状态:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('已评分工单接口返回数据:', data)
        
        const scoredOrders = data.scored_orders || data.work_orders || []
        console.log('已评分工单数量:', scoredOrders.length)
        
        if (scoredOrders.length === 0) {
          console.log('没有已评分工单数据')
          workOrders.value = []
        } else {
          const orders: WorkOrder[] = scoredOrders.map((item: any) => {
            // 格式化时间
            let dateStr = ''
            let timeStr = ''
            if (item.report_time) {
              try {
                if (typeof item.report_time === 'string') {
                  if (item.report_time.includes(' ')) {
                    const parts = item.report_time.split(' ')
                    dateStr = parts[0]
                    timeStr = parts[1]?.substring(0, 5) || ''
                  } else if (item.report_time.includes('T')) {
                    const parts = item.report_time.split('T')
                    dateStr = parts[0]
                    timeStr = parts[1]?.substring(0, 5) || ''
                  }
                }
              } catch (e) {
                console.error('解析时间失败:', e)
              }
            }
            
            return {
              id: item.id || item.work_order_number || '',
              work_order_number: item.work_order_number,
              urgencyLevel: item.urgencyLevel || 'normal',
              category: item.category || '普通类',
              type: item.type || '问题类型',
              ticketCategory: item.ticketCategory || '',
              date: item.date || dateStr,
              time: item.time || timeStr,
              responsibleUnit: item.responsibleUnit || '待分配',
              summary: item.summary || item.work_content || '',
              priority: item.priority || 0,
              efficiencyScore: item.efficiencyScore || item.efficiency_score || item.work_form_score || 0,
              ...item
            }
          })
          console.log('转换后的工单数据:', orders)
          workOrders.value = orders
        }
      } else {
        const errorText = await response.text()
        console.error('获取已评分工单失败:', response.status, errorText)
        error.value = `获取工单列表失败: ${response.status}`
        workOrders.value = []
      }
    } catch (err) {
      console.error('获取已评分工单异常:', err)
      error.value = err instanceof Error ? err.message : '获取工单列表失败'
      workOrders.value = []
    }
  } catch (err) {
    console.error('获取已评分工单失败:', err)
    error.value = err instanceof Error ? err.message : '获取工单列表失败'
    workOrders.value = []
  } finally {
    loading.value = false
  }
}

let intervalId: number | null = null

onMounted(() => {
  fetchWorkOrders()
  intervalId = window.setInterval(fetchWorkOrders, 30000)
})

onUnmounted(() => {
  if (intervalId !== null) {
    clearInterval(intervalId)
  }
})
</script>

