<template>
  <div class="w-[500px] bg-white border-l border-gray-100 flex flex-col h-full overflow-y-auto">
    <div class="p-5 border-b border-gray-100 flex-shrink-0">
      <h2 class="text-lg font-semibold text-gray-800">AI智能工单</h2>
    </div>

    <div v-if="workOrder" class="flex-1 overflow-y-auto p-4 lg:p-6 bg-gray-50">
      <!-- 状态/分类栏 -->
      <div class="flex items-center gap-2 mb-6 flex-wrap">
        <span :class="['px-2.5 py-1 rounded text-xs font-semibold border', getUrgencyBadgeStyle(workOrder.urgencyLevel)]">
          {{ workOrder.category || '工单等级' }}
        </span>
        <span class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
          {{ workOrder.type || '工单类型' }}
        </span>
        <div v-if="workOrder.priority !== undefined && workOrder.priority > 0" class="flex items-center gap-1">
          <span class="text-red-500 text-base">🔥</span>
          <span class="text-red-600 text-xs font-bold">{{ workOrder.priority }}</span>
        </div>
      </div>

      <!-- 表单区域 -->
      <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-4 lg:p-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-6">
          <!-- 左列 -->
          <div class="space-y-5">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">时间</label>
              <input
                type="text"
                :value="`${workOrder.date || ''} ${workOrder.time || ''}`"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">协同类型</label>
              <input
                type="text"
                :value="workOrder.collaborationType || '跨单位协同处置'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">协办单位</label>
              <input
                type="text"
                :value="workOrder.assistingUnit || '待分配'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">上报渠道</label>
              <input
                type="text"
                :value="workOrder.reportingChannel || '热线电话/移动端'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">联系电话</label>
              <input
                type="text"
                :value="workOrder.contactPhone || '待补充'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
          </div>

          <!-- 右列 -->
          <div class="space-y-5">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">工单编号</label>
              <input
                type="text"
                :value="workOrder.ticketNumber || 'ERROR-001'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm font-semibold"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">工单等级</label>
              <input
                type="text"
                :value="workOrder.category || workOrder.severityLevel || '紧急类'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">工单类型</label>
              <input
                type="text"
                :value="workOrder.type || '公交投诉类'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">工单分类</label>
              <input
                type="text"
                :value="workOrder.ticketCategory || '候车时间长'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">主办单位</label>
              <input
                type="text"
                :value="workOrder.responsibleUnit || '待分配'"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
          </div>
        </div>

        <!-- 地点和热线联系人 -->
        <div class="flex gap-4 mb-6">
          <div class="flex-1">
            <label class="block text-sm font-medium text-gray-700 mb-1.5">地点</label>
            <input
              type="text"
              :value="workOrder.location || ''"
              readonly
              class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
            />
          </div>
          <div class="flex-1">
            <label class="block text-sm font-medium text-gray-700 mb-1.5">热线联系人</label>
            <input
              type="text"
              :value="workOrder.hotlineContact || '待补充'"
              readonly
              class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
            />
          </div>
        </div>

        <!-- 事件摘要 -->
        <div class="mb-5">
          <label class="block text-sm font-medium text-gray-700 mb-1.5">事件摘要</label>
          <textarea
            :value="workOrder.summary || ''"
            readonly
            rows="6"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm resize-none leading-relaxed"
          />
        </div>

        <!-- 影响范围 -->
        <div class="mb-5">
          <label class="block text-sm font-medium text-gray-700 mb-1.5">影响范围</label>
          <textarea
            :value="workOrder.impactRange || workOrder.summary || ''"
            readonly
            rows="6"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm resize-none leading-relaxed"
          />
        </div>

        <!-- 位置地图 -->
        <div v-if="workOrder.location" class="mb-5">
          <label class="block text-sm font-medium text-gray-700 mb-1.5">位置地图</label>
          <div 
            ref="mapRef"
            class="w-full h-64 lg:h-80 rounded-lg border border-gray-300 overflow-hidden bg-gray-100"
            style="min-height: 256px"
          />
        </div>

        <!-- 公司信息 -->
        <div class="pt-4 pb-2 mt-4 border-t border-gray-100">
          <div class="text-xs text-gray-500 space-y-0.5">
            <div>深圳木卫科技有限公司</div>
            <div>广东省深圳市南山区科技园中区科苑路15号</div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="mt-6 flex gap-3">
        <button
          @click="handleRegenerate"
          :disabled="generating || !userContent.trim()"
          class="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          重新生成
        </button>
        <button
          v-if="onDispatch"
          @click="onDispatch(workOrder)"
          class="flex-1 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          调度处置
        </button>
      </div>
    </div>

    <!-- 显示默认界面 -->
    <div v-else class="flex-1 flex flex-col items-center justify-center p-8">
      <!-- AI助手图标 -->
      <div class="mb-8">
        <div class="ai-logo-container w-32 h-32 rounded-full flex items-center justify-center relative">
          <!-- 外圈光晕 -->
          <div class="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-100 via-blue-100 to-green-100 animate-pulse-slow"></div>
          <!-- 渐变圆环 -->
          <div class="absolute inset-2 rounded-full bg-gradient-to-br from-cyan-400 via-blue-400 to-green-400 p-[3px]">
            <div class="w-full h-full rounded-full bg-white flex items-center justify-center">
              <!-- 播放/暂停图标 -->
              <div class="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 to-green-400 flex items-center justify-center">
                <svg class="w-8 h-8 text-white ml-1" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5V19L19 12L8 5Z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 问候语 -->
      <h3 class="text-xl font-semibold text-gray-800 mb-3">
        你好，我是工单助手
      </h3>

      <!-- 描述文字 -->
      <p class="text-sm text-gray-500 text-center leading-relaxed mb-10 max-w-sm">
        我可以将原始诉求，智能生成标准化工单，并完成工单分派。
      </p>

      <!-- 错误提示 -->
      <div v-if="error" class="w-full max-w-sm mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
        <p class="text-sm text-red-600">{{ error }}</p>
      </div>

      <!-- 生成工单按钮 -->
      <button
        @click="handleGenerateWorkOrder"
        :disabled="generating || !userContent.trim()"
        class="w-full max-w-sm py-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-green-400 text-white font-semibold text-base rounded-full shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {{ generating ? '正在生成工单...' : '智能生成工单' }}
      </button>
      
      <!-- 内容提示 -->
      <p v-if="!userContent.trim()" class="mt-4 text-xs text-gray-400 text-center">
        请在左侧输入诉求内容
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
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

interface Props {
  onDispatch?: (workOrder: any) => void
  workOrderData?: WorkOrderData | null
}

const props = defineProps<Props>()

const userContent = ref('')
const generating = ref(false)
const error = ref<string | null>(null)
const workOrder = ref<any>(null)
const mapRef = ref<HTMLDivElement | null>(null)
const mapInstanceRef = ref<any>(null)
const markerRef = ref<any>(null)

// 高德地图API密钥
const AMAP_KEY = 'bba551c943de794259851bd64b9474c0'

// 监听内容更新事件
onMounted(() => {
  const handleContentUpdate = (event: Event) => {
    const customEvent = event as CustomEvent
    const content = customEvent.detail?.content || ''
    userContent.value = content
  }

  window.addEventListener('contentUpdate', handleContentUpdate)
  
  onUnmounted(() => {
    window.removeEventListener('contentUpdate', handleContentUpdate)
  })
})

// 监听工单数据更新
watch(() => props.workOrderData, (newData) => {
  if (newData) {
    // 解析时间
    let dateStr = ''
    let timeStr = ''
    if (newData.report_time) {
      const dateTime = newData.report_time.split(' ')
      dateStr = dateTime[0] || ''
      timeStr = dateTime[1] ? dateTime[1].substring(0, 5) : ''
    } else {
      const now = new Date()
      dateStr = now.toISOString().split('T')[0]
      timeStr = now.toTimeString().split(' ')[0].substring(0, 5)
    }
    
    // 将待受理工单数据转换为工单格式
    const order = {
      id: newData.id || '',
      urgencyLevel: newData.urgencyLevel || 'normal',
      category: newData.category || newData.severityLevel || '',
      type: newData.type || newData.ticketType || '问题类型',
      summary: newData.work_content || newData.fullDescription || newData.description || '',
      severityLevel: newData.severityLevel || '',
      priority: newData.priority || 0,
      date: dateStr,
      time: newData.time || timeStr,
      location: newData.location || '',
      ticketNumber: newData.work_order_number || `WO-${Date.now()}`,
      collaborationType: newData.collaborationType || '跨单位协同处置',
      responsibleUnit: newData.responsibleUnit || '待分配',
      assistingUnit: newData.assistingUnit || '待分配',
      reportingChannel: newData.channel || newData.reportingChannel || '热线电话/移动端',
      hotlineContact: newData.contact || newData.hotlineContact || '待补充',
      contactPhone: newData.contact || newData.contactPhone || '待补充',
      impactRange: newData.impactRange || newData.work_content || newData.fullDescription || newData.description || '',
      ticketCategory: newData.ticketCategory || '候车时间长',
      ...newData
    }
    workOrder.value = order
  } else {
    workOrder.value = null
  }
}, { immediate: true })

// 更新地图位置
const updateMapLocation = (address: string) => {
  if (!mapInstanceRef.value || !address || address.trim() === '') {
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
      if (markerRef.value) {
        mapInstanceRef.value.remove(markerRef.value)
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

      markerRef.value = marker
      mapInstanceRef.value.add(marker)
      mapInstanceRef.value.setCenter([lng, lat])
      mapInstanceRef.value.setZoom(16)

      // 创建信息窗口
      const infoWindow = new (window as any).AMap.InfoWindow({
        content: `<div style="padding: 8px; font-size: 12px;"><strong>${address}</strong></div>`,
        offset: new (window as any).AMap.Pixel(0, -30)
      })

      // 延迟打开信息窗口
      setTimeout(() => {
        infoWindow.open(mapInstanceRef.value, [lng, lat])
      }, 500)
    } else {
      console.error('地理编码失败:', status)
    }
  })
}

// 初始化地图
watch(() => workOrder.value?.location, (location) => {
  if (!location || !mapRef.value) return

  // 检查是否已加载高德地图API
  if (!(window as any).AMap) {
    // 动态加载高德地图API
    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}`
    script.async = true
    script.onload = () => {
      if (mapRef.value && !mapInstanceRef.value) {
        mapInstanceRef.value = new (window as any).AMap.Map(mapRef.value, {
          zoom: 13,
          center: [105.592, 30.532] // 遂宁市默认中心点
        })
        
        // 延迟更新地图位置，确保地图已完全加载
        setTimeout(() => {
          updateMapLocation(location)
        }, 200)
      }
    }
    document.head.appendChild(script)
  } else {
    // API已加载，直接初始化地图
    if (mapRef.value && !mapInstanceRef.value) {
      mapInstanceRef.value = new (window as any).AMap.Map(mapRef.value, {
        zoom: 13,
        center: [105.592, 30.532]
      })
      
      setTimeout(() => {
        updateMapLocation(location)
      }, 200)
    } else if (mapInstanceRef.value) {
      // 地图已初始化，直接更新位置
      updateMapLocation(location)
    }
  }
})

onUnmounted(() => {
  if (markerRef.value && mapInstanceRef.value) {
    mapInstanceRef.value.remove(markerRef.value)
    markerRef.value = null
  }
})

const handleGenerateWorkOrder = async () => {
  if (!userContent.value.trim()) {
    error.value = '请输入诉求内容'
    return
  }

  try {
    generating.value = true
    error.value = null

    // 调用 gen-form 接口生成工单
    const formData = new FormData()
    formData.append('user_content', userContent.value.trim())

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
      summary: workOrderData.summary || userContent.value.trim(),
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
    workOrder.value = generatedWorkOrder
    
    // 清空输入内容
    userContent.value = ''
    
  } catch (err) {
    console.error('生成工单失败:', err)
    error.value = err instanceof Error ? err.message : '生成工单失败'
  } finally {
    generating.value = false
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
  if (userContent.value.trim()) {
    handleGenerateWorkOrder()
  }
}
</script>

