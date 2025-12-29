<template>
  <div class="w-full h-full flex flex-col">
    <!-- 标题和刷新按钮 -->
    <div class="p-4 border-b border-gray-200 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-xl">🔥</span>
        <h3 class="text-base font-semibold text-gray-800">问题热度排行</h3>
      </div>
      <button
        @click="fetchRanking"
        :disabled="loading"
        class="text-sm text-blue-600 hover:text-blue-700 disabled:text-gray-400 transition-colors"
      >
        {{ loading ? '刷新中...' : '刷新' }}
      </button>
    </div>

    <!-- 内容区域 -->
    <div class="flex-1 overflow-y-auto p-4">
      <div v-if="error" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
        {{ error }}
      </div>

      <div v-if="loading && ranking.length === 0" class="flex items-center justify-center h-32">
        <div class="text-gray-400">加载中...</div>
      </div>
      <div v-else-if="ranking.length === 0" class="flex flex-col items-center justify-center h-32 text-gray-400">
        <span class="text-4xl mb-2">📭</span>
        <span class="text-sm">暂无热度数据</span>
      </div>
      <div v-else class="space-y-2">
        <div
          v-for="item in ranking"
          :key="item.cluster_id"
          :class="['rounded-lg p-3 border border-gray-200 hover:shadow-md transition-all cursor-pointer', getRankStyle(item.rank)]"
        >
          <div class="flex items-start gap-3">
            <!-- 排名 -->
            <div class="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-gray-200">
              <span class="text-sm font-semibold text-gray-700">
                {{ getRankBadge(item.rank) || item.rank }}
              </span>
            </div>
            
            <!-- 内容 -->
            <div class="flex-1 min-w-0">
              <p class="text-sm text-gray-800 leading-relaxed mb-1 line-clamp-2">
                {{ item.issue }}
              </p>
              <div class="flex items-center gap-3 mt-2">
                <span class="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                  热度: {{ item.count }}
                </span>
                <span v-if="getRankBadge(item.rank)" class="text-xs text-gray-500">
                  第{{ item.rank }}名
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div v-if="statistics" class="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <div class="grid grid-cols-3 gap-2 text-center">
          <div>
            <div class="text-lg font-semibold text-gray-800">
              {{ statistics.total_reports }}
            </div>
            <div class="text-xs text-gray-500">总上报数</div>
          </div>
          <div>
            <div class="text-lg font-semibold text-gray-800">
              {{ statistics.total_clusters }}
            </div>
            <div class="text-xs text-gray-500">问题类别</div>
          </div>
          <div>
            <div class="text-lg font-semibold text-gray-800">
              {{ statistics.avg_reports_per_cluster.toFixed(1) }}
            </div>
            <div class="text-xs text-gray-500">平均热度</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { get } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

interface HotspotItem {
  rank: number
  issue: string
  count: number
  cluster_id: number
}

interface Statistics {
  total_reports: number
  total_clusters: number
  avg_reports_per_cluster: number
}

interface HotspotRankingResponse {
  ranking: HotspotItem[]
  statistics: Statistics
}

const ranking = ref<HotspotItem[]>([])
const statistics = ref<Statistics | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const fetchRanking = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await get(`${API_ENDPOINTS.hotspotRanking}?top_k=10`)
    if (!response.ok) {
      throw new Error('获取热度排行榜失败')
    }
    const data: HotspotRankingResponse = await response.json()
    ranking.value = data.ranking
    statistics.value = data.statistics
  } catch (err) {
    error.value = err instanceof Error ? err.message : '未知错误'
    console.error('获取热度排行榜失败:', err)
  } finally {
    loading.value = false
  }
}

const getRankBadge = (rank: number) => {
  if (rank === 1) {
    return '🔥'
  } else if (rank <= 3) {
    return '⭐'
  }
  return null
}

const getRankStyle = (rank: number) => {
  if (rank === 1) {
    return 'bg-red-50 border-l-4 border-red-500'
  } else if (rank <= 3) {
    return 'bg-orange-50 border-l-4 border-orange-400'
  }
  return 'bg-white border-l-4 border-gray-300'
}

let intervalId: number | null = null

onMounted(() => {
  fetchRanking()
  // 每30秒自动刷新一次
  intervalId = window.setInterval(fetchRanking, 30000)
  
  // 监听问题提交事件，自动刷新排行榜
  const handleIssueSubmitted = () => {
    // 延迟500ms刷新，确保后端处理完成
    setTimeout(fetchRanking, 500)
  }
  window.addEventListener('issueSubmitted', handleIssueSubmitted)
  
  onUnmounted(() => {
    if (intervalId !== null) {
      clearInterval(intervalId)
    }
    window.removeEventListener('issueSubmitted', handleIssueSubmitted)
  })
})
</script>

