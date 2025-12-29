<template>
  <div class="flex-1 flex h-full overflow-hidden bg-gray-50">
    <!-- 中间列 - 工单详情和评分输入 -->
    <div class="flex-1 overflow-y-auto">
      <div class="max-w-4xl mx-auto p-8">
        <!-- 工单详情头部 -->
        <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-gray-800">工单编号</h2>
            <div class="flex items-center gap-4">
              <button
                @click="showDetailModal = true"
                class="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                工单详情 &gt;
              </button>
              <button
                v-if="onBack"
                @click="onBack"
                class="text-gray-600 hover:text-gray-700 text-sm font-medium"
              >
                返回
              </button>
            </div>
          </div>

          <!-- 工单标签和日期 -->
          <div class="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div class="flex items-center gap-2 flex-wrap">
              <span
                v-if="workOrderData?.category"
                :class="['px-2.5 py-1 rounded text-xs font-semibold', getUrgencyBadgeStyle(workOrderData.urgencyLevel, workOrderData.category)]"
              >
                {{ workOrderData.category }}
              </span>
              <span
                v-if="workOrderData?.type"
                class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200"
              >
                {{ workOrderData.type }}
              </span>
              <span
                v-if="workOrderData?.ticketCategory"
                class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200"
              >
                {{ workOrderData.ticketCategory }}
              </span>
              <span class="text-gray-400 text-base">🕐</span>
              <div v-if="workOrderData?.priority && workOrderData.priority > 0" class="flex items-center gap-1">
                <span class="text-red-500 text-base">🔥</span>
                <span class="text-red-600 text-xs font-bold">{{ workOrderData.priority }}</span>
              </div>
            </div>
            <div class="text-sm text-gray-700 font-medium">
              {{ formatDateTime(workOrderData?.date || '', workOrderData?.time || '') }}
            </div>
          </div>

          <!-- 主办单位 -->
          <div class="mb-4">
            <span class="text-sm font-medium text-gray-600">主办单位: </span>
            <span class="text-sm text-gray-800">{{ workOrderData?.responsibleUnit || '待分配' }}</span>
          </div>

          <!-- 事件摘要 -->
          <div>
            <span class="text-sm font-medium text-gray-600">事件摘要: </span>
            <p class="text-sm text-gray-800 leading-relaxed mt-1">
              {{ workOrderData?.summary || '暂无摘要' }}
            </p>
          </div>
        </div>

        <!-- 评分输入区域 -->
        <div class="space-y-6">
          <!-- 处置过程 -->
          <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <label class="block text-sm font-medium text-gray-700 mb-3">
              处置过程
              <span class="text-red-500 ml-1">*</span>
            </label>
            <textarea
              :value="processingProcess"
              @input="(e) => {
                processingProcess = (e.target as HTMLTextAreaElement).value
                if (error && processingProcess.trim() === '' && (e.target as HTMLTextAreaElement).value.trim() !== '') {
                  error = null
                }
              }"
              placeholder="请输入处置过程信息（必填）"
              :class="[
                'w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-h-[120px] resize-y',
                (!processingProcess || processingProcess.trim() === '') 
                  ? 'border-red-300 bg-red-50 placeholder-red-300'
                  : 'border-gray-300'
              ]"
            />
            <p v-if="!processingProcess || processingProcess.trim() === ''" class="mt-2 text-xs text-red-600 flex items-center gap-1">
              <span>⚠️</span>
              <span>处置过程为必填项，请填写后再生成评分</span>
            </p>
          </div>

          <!-- 处置结果 -->
          <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <label class="block text-sm font-medium text-gray-700 mb-3">
              处置结果
              <span class="text-red-500 ml-1">*</span>
            </label>
            <textarea
              :value="processingResult"
              @input="(e) => {
                processingResult = (e.target as HTMLTextAreaElement).value
                if (error && processingResult.trim() === '' && (e.target as HTMLTextAreaElement).value.trim() !== '') {
                  error = null
                }
              }"
              placeholder="请输入处置结果信息（必填）"
              :class="[
                'w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-h-[120px] resize-y',
                (!processingResult || processingResult.trim() === '') 
                  ? 'border-red-300 bg-red-50 placeholder-red-300'
                  : 'border-gray-300'
              ]"
            />
            <p v-if="!processingResult || processingResult.trim() === ''" class="mt-2 text-xs text-red-600 flex items-center gap-1">
              <span>⚠️</span>
              <span>处置结果为必填项，请填写后再生成评分</span>
            </p>
          </div>

          <!-- 群众回访 -->
          <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <label class="block text-sm font-medium text-gray-700 mb-3">
              群众回访
              <span class="text-red-500 ml-1">*</span>
            </label>
            <textarea
              :value="publicFeedback"
              @input="(e) => {
                publicFeedback = (e.target as HTMLTextAreaElement).value
                if (error && publicFeedback.trim() === '' && (e.target as HTMLTextAreaElement).value.trim() !== '') {
                  error = null
                }
              }"
              placeholder="请输入回访信息（必填）"
              :class="[
                'w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-h-[120px] resize-y',
                (!publicFeedback || publicFeedback.trim() === '') 
                  ? 'border-red-300 bg-red-50 placeholder-red-300'
                  : 'border-gray-300'
              ]"
            />
            <p v-if="!publicFeedback || publicFeedback.trim() === ''" class="mt-2 text-xs text-red-600 flex items-center gap-1">
              <span>⚠️</span>
              <span>群众回访为必填项，请填写后再生成评分</span>
            </p>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div class="flex items-center justify-center gap-3">
            <div class="animate-spin text-2xl text-blue-600">⏳</div>
            <p class="text-blue-700 font-medium">正在生成效能评分，请稍候...</p>
          </div>
        </div>

        <!-- 错误提示 -->
        <div v-if="error" class="error-message mt-6 bg-red-50 border-2 border-red-300 rounded-lg p-4 shadow-sm">
          <div class="flex items-start gap-2">
            <span class="text-red-500 text-lg flex-shrink-0">⚠️</span>
            <div class="flex-1">
              <p class="text-red-700 font-semibold mb-1">无法生成评分</p>
              <p class="text-red-600 text-sm">{{ error }}</p>
            </div>
            <button
              @click="error = null"
              class="text-red-400 hover:text-red-600 flex-shrink-0"
              aria-label="关闭提示"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧列 - AI效能评分 -->
    <div class="w-96 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
      <div class="p-6 border-b border-gray-200 flex-shrink-0">
        <h2 class="text-lg font-semibold text-gray-800">AI效能评分</h2>
      </div>
      <div class="flex-1 overflow-y-auto p-6">
        <div v-if="ratingResult" class="space-y-6">
          <!-- 总体评分 - 100分制 -->
          <div class="text-center">
            <div class="text-8xl font-bold text-blue-600 mb-3 leading-none">
              {{ Math.round(ratingResult.WorkOrderRating.OverallScore * 20) }}
            </div>
            <div :class="['text-xl font-semibold mb-2', scoreLevel.color]">{{ scoreLevel.level }}</div>
            <div class="text-sm text-gray-600 mb-4">{{ scoreLevel.description }}</div>
            <!-- 等级标签 -->
            <div class="flex justify-center items-center gap-2 text-xs text-gray-500">
              <span :class="score100 >= 90 ? 'font-semibold text-blue-600' : ''">优秀</span>
              <span class="text-gray-300">|</span>
              <span :class="score100 >= 80 && score100 < 90 ? 'font-semibold text-green-600' : ''">良好</span>
              <span class="text-gray-300">|</span>
              <span :class="score100 >= 60 && score100 < 80 ? 'font-semibold text-yellow-600' : ''">合格</span>
              <span class="text-gray-300">|</span>
              <span :class="score100 < 60 ? 'font-semibold text-gray-600' : ''">待改进</span>
            </div>
          </div>

          <!-- 雷达图 -->
          <div class="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <div class="relative w-full" style="padding-bottom: 100%">
              <svg viewBox="0 0 200 200" class="absolute inset-0 w-full h-full">
                <!-- 背景网格 -->
                <polygon
                  v-for="(scale, i) in [0.25, 0.5, 0.75, 1.0]"
                  :key="i"
                  points="100,20 180,100 100,180 20,100"
                  fill="none"
                  stroke="#e5e7eb"
                  stroke-width="0.5"
                  :transform="`translate(100, 100) scale(${scale}) translate(-100, -100)`"
                />
                
                <!-- 坐标轴和标签 -->
                <g v-for="(dim, index) in radarDimensions" :key="index">
                  <line
                    x1="100"
                    y1="100"
                    :x2="dim.x"
                    :y2="dim.y"
                    stroke="#d1d5db"
                    stroke-width="1"
                  />
                  <text
                    :x="dim.labelX"
                    :y="dim.labelY"
                    text-anchor="middle"
                    dominant-baseline="middle"
                    class="text-xs fill-gray-600"
                    font-size="9"
                  >
                    {{ dim.label }}
                  </text>
                  <circle
                    :cx="dim.pointX"
                    :cy="dim.pointY"
                    r="2.5"
                    fill="#3b82f6"
                  />
                </g>
                
                <!-- 数据多边形 -->
                <polygon
                  :points="radarPolygonPoints"
                  fill="rgba(59, 130, 246, 0.2)"
                  stroke="#3b82f6"
                  stroke-width="2"
                />
                
                <!-- 中心文字 -->
                <text
                  x="100"
                  y="100"
                  text-anchor="middle"
                  dominant-baseline="middle"
                  class="text-xs fill-gray-500"
                  font-size="10"
                >
                  计算中
                </text>
              </svg>
            </div>
          </div>

          <!-- 评分总结 -->
          <div v-if="ratingResult.EvaluationSummary" class="bg-white rounded-lg border border-gray-200 p-4">
            <h3 class="text-sm font-semibold text-gray-800 mb-3">一、评分总结</h3>
            <div class="space-y-2.5">
              <div
                v-for="(point, index) in evaluationPoints"
                :key="index"
                class="text-xs text-gray-700 leading-relaxed flex items-start"
              >
                <span class="mr-2 text-gray-400">•</span>
                <span>{{ point }}</span>
              </div>
            </div>
          </div>

          <!-- 评分因子 -->
          <div class="bg-white rounded-lg border border-gray-200 p-4">
            <h3 class="text-sm font-semibold text-gray-800 mb-3">二、评分因子</h3>
            <div class="space-y-4">
              <!-- 处置时效 -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium text-gray-700">处置时效</span>
                  <span class="text-xs font-bold text-blue-600">
                    {{ Math.round((ratingResult.WorkOrderRating.DimensionScore.ResponseTimeliness || 0) * 20) }}分
                  </span>
                </div>
                <div class="space-y-1.5 pl-3 border-l-2 border-gray-100">
                  <div class="text-xs text-gray-600">
                    ·响应速度: <span class="text-green-600 font-medium">+4.2分</span>
                  </div>
                  <div class="text-xs text-gray-600">
                    ·作业效率: <span class="text-red-600 font-medium">-3.8分</span>
                  </div>
                  <div class="text-xs text-gray-600">
                    ·协调效率: <span class="text-red-600 font-medium">-2.5分</span>
                  </div>
                </div>
              </div>
              
              <!-- 解决质量 -->
              <div>
                <div class="flex items-center justify-between">
                  <span class="text-xs font-medium text-gray-700">解决质量</span>
                  <span class="text-xs font-bold text-blue-600">
                    {{ Math.round((ratingResult.WorkOrderRating.DimensionScore.SolveQualityIssues || 0) * 20) }}分
                  </span>
                </div>
              </div>
              
              <!-- 群众满意度 -->
              <div>
                <div class="flex items-center justify-between">
                  <span class="text-xs font-medium text-gray-700">群众满意度</span>
                  <span class="text-xs font-bold text-blue-600">
                    {{ Math.round((ratingResult.WorkOrderRating.DimensionScore.UserSatisfaction || 0) * 20) }}分
                  </span>
                </div>
              </div>
              
              <!-- 工单复杂度 -->
              <div>
                <div class="flex items-center justify-between">
                  <span class="text-xs font-medium text-gray-700">工单复杂度</span>
                  <span class="text-xs font-bold text-blue-600">
                    {{ (ratingResult.WorkOrderRating.DimensionScore.ComplexityCoefficient || 1).toFixed(1) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 重新生成按钮 -->
          <button
            @click="() => { ratingResult = null; error = null }"
            class="w-full px-4 py-2 rounded-lg font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors border border-blue-200 text-sm"
          >
            重新生成评分
          </button>
        </div>

        <!-- 未生成评分时的界面 -->
        <div v-else class="text-center w-full h-full flex flex-col items-center justify-center">
          <!-- AI图标 -->
          <div class="relative w-32 h-32 mx-auto mb-6">
            <div class="w-full h-full bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
              <span class="text-white text-4xl font-bold">K</span>
            </div>
            <span class="absolute -right-2 top-1/2 transform -translate-y-1/2 text-white text-2xl">←</span>
          </div>

          <!-- 介绍文本 -->
          <p class="text-base text-gray-700 mb-2 font-medium">
            你好,我是效能评分专家
          </p>
          <p class="text-sm text-gray-600 mb-8 leading-relaxed">
            我可以根据处置结果与回访信息,自动生成可视化评分并提供优化建议。
          </p>

          <!-- 生成评分按钮 -->
          <button
            ref="buttonRef"
            @click="handleGenerateRating"
            :disabled="isFormValid === false || loading"
            type="button"
            :style="{ 
              pointerEvents: (isFormValid === false || loading) ? 'none' : 'auto',
              zIndex: 10,
              position: 'relative'
            }"
            :class="[
              'w-full px-6 py-3 rounded-lg font-medium text-white transition-colors',
              (isFormValid === false || loading)
                ? 'bg-gray-400 cursor-not-allowed opacity-50'
                : 'bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow-md active:bg-blue-800 cursor-pointer'
            ]"
            :title="isFormValid === false ? '请先填写处置过程、处置结果和群众回访' : ''"
          >
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <span class="animate-spin">⏳</span>
              生成中...
            </span>
            <span v-else>生成效能评分报告</span>
          </button>
          
          <p v-if="isFormValid === false && !loading" class="mt-2 text-xs text-orange-600 text-center flex items-center justify-center gap-1">
            <span>💡</span>
            <span>请先填写处置过程、处置结果和群众回访后再生成评分</span>
          </p>
        </div>
      </div>
    </div>

    <!-- 工单详情模态框 -->
    <div
      v-if="showDetailModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click.self="showDetailModal = false"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <!-- 模态框头部 -->
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 class="text-xl font-semibold text-gray-800">工单编号</h2>
          <button
            @click="showDetailModal = false"
            class="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <!-- 模态框内容 -->
        <div class="p-6 space-y-6">
          <!-- 工单状态指示器 -->
          <div class="flex items-center justify-between">
            <div
              v-for="(step, index) in statusSteps"
              :key="index"
              class="flex items-center flex-1"
            >
              <div class="flex flex-col items-center flex-1">
                <div :class="[
                  'w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold',
                  step.completed ? 'bg-blue-600' : 'bg-gray-300'
                ]">
                  {{ step.completed ? '✓' : index + 1 }}
                </div>
                <span class="mt-2 text-xs text-gray-600">{{ step.label }}</span>
              </div>
              <div
                v-if="index < 3"
                :class="[
                  'flex-1 h-0.5 mx-2',
                  step.completed ? 'bg-blue-600' : 'bg-gray-300'
                ]"
              />
            </div>
          </div>

          <!-- 工单标签 -->
          <div class="flex items-center gap-2 flex-wrap">
            <span
              v-if="workOrderData?.category"
              :class="['px-2.5 py-1 rounded text-xs font-semibold', getUrgencyBadgeStyle(workOrderData.urgencyLevel, workOrderData.category)]"
            >
              {{ workOrderData.category }}
            </span>
            <span
              v-if="workOrderData?.type"
              class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200"
            >
              {{ workOrderData.type }}
            </span>
            <span
              v-if="workOrderData?.ticketCategory"
              class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200"
            >
              {{ workOrderData.ticketCategory }}
            </span>
            <div v-if="workOrderData?.priority && workOrderData.priority > 0" class="flex items-center gap-1">
              <span class="text-red-500 text-base">🔥</span>
              <span class="text-red-600 text-xs font-bold">{{ workOrderData.priority }}</span>
            </div>
          </div>

          <!-- 事件摘要 -->
          <div>
            <h3 class="text-sm font-semibold text-gray-800 mb-2">事件摘要</h3>
            <p class="text-sm text-gray-700 leading-relaxed">
              {{ workOrderData?.summary || '暂无摘要' }}
            </p>
          </div>

          <!-- 效能评分（如果有） -->
          <div v-if="ratingResult" class="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <div class="text-center mb-6">
              <div class="text-7xl font-bold text-blue-600 mb-2">
                {{ Math.round(ratingResult.WorkOrderRating.OverallScore * 20) }}
              </div>
              <div class="flex justify-center gap-2 text-xs text-gray-500 mb-2">
                <span class="font-semibold text-blue-600">优秀</span>
                <span class="text-gray-300">|</span>
                <span>良好</span>
                <span class="text-gray-300">|</span>
                <span>合格</span>
                <span class="text-gray-300">|</span>
                <span>待改进</span>
              </div>
              <div class="text-sm text-gray-600">表现突出</div>
            </div>

            <!-- 雷达图 -->
            <div class="relative w-full mb-6" style="padding-bottom: 100%">
              <svg viewBox="0 0 200 200" class="absolute inset-0 w-full h-full">
                <polygon
                  v-for="(scale, i) in [0.25, 0.5, 0.75, 1.0]"
                  :key="i"
                  points="100,20 180,100 100,180 20,100"
                  fill="none"
                  stroke="#e5e7eb"
                  stroke-width="0.5"
                  :transform="`translate(100, 100) scale(${scale}) translate(-100, -100)`"
                />
                <g v-for="(dim, index) in radarDimensions" :key="index">
                  <line
                    x1="100"
                    y1="100"
                    :x2="dim.x"
                    :y2="dim.y"
                    stroke="#d1d5db"
                    stroke-width="1"
                  />
                  <text
                    :x="dim.labelX"
                    :y="dim.labelY"
                    text-anchor="middle"
                    dominant-baseline="middle"
                    class="text-xs fill-gray-600"
                    font-size="9"
                  >
                    {{ dim.label }}
                  </text>
                  <circle
                    :cx="dim.pointX"
                    :cy="dim.pointY"
                    r="2.5"
                    fill="#3b82f6"
                  />
                </g>
                <polygon
                  :points="radarPolygonPoints"
                  fill="rgba(59, 130, 246, 0.2)"
                  stroke="#3b82f6"
                  stroke-width="2"
                />
                <text
                  x="100"
                  y="100"
                  text-anchor="middle"
                  dominant-baseline="middle"
                  class="text-xs fill-gray-500"
                  font-size="10"
                >
                  计算中
                </text>
              </svg>
            </div>
          </div>

          <!-- 工单信息 -->
          <div class="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <h3 class="text-sm font-semibold text-gray-800 mb-4">工单信息</h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <span class="text-xs text-gray-600">时间:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ formatDateTime(workOrderData?.date || '', workOrderData?.time || '') }}
                </span>
              </div>
              <div>
                <span class="text-xs text-gray-600">工单编号:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.work_order_number || workOrderId || '未知' }}
                </span>
              </div>
              <div>
                <span class="text-xs text-gray-600">工单等级:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.category || '未知' }}
                </span>
              </div>
              <div>
                <span class="text-xs text-gray-600">工单类型:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.type || '未知' }}
                </span>
              </div>
              <div>
                <span class="text-xs text-gray-600">工单分类:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.ticketCategory || '未知' }}
                </span>
              </div>
              <div>
                <span class="text-xs text-gray-600">协同类型:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.collaborationType || '跨单位协同处置' }}
                </span>
              </div>
              <div>
                <span class="text-xs text-gray-600">主办单位:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.responsibleUnit || '待分配' }}
                </span>
              </div>
              <div>
                <span class="text-xs text-gray-600">协办单位:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.assistingUnit || '待分配' }}
                </span>
              </div>
              <div class="col-span-2">
                <span class="text-xs text-gray-600">地点:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.location || '未知' }}
                </span>
              </div>
              <div>
                <span class="text-xs text-gray-600">上报渠道:</span>
                <span class="text-xs text-gray-800 ml-2">
                  {{ workOrderData?.reportingChannel || workOrderData?.channel || '热线电话/移动端' }}
                </span>
              </div>
            </div>
          </div>

          <!-- 输入回访信息 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              输入回访信息
            </label>
            <textarea
              :value="publicFeedback"
              @input="publicFeedback = ($event.target as HTMLTextAreaElement).value"
              placeholder="请输入回访信息"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-h-[100px] resize-y"
            />
          </div>
        </div>

        <!-- 模态框底部 -->
        <div class="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
          <button
            @click="showDetailModal = false"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { post } from '../services/api'
import { API_ENDPOINTS, API_BASE_URL } from '../config/api'

interface RatingResult {
  WorkOrderRating: {
    OverallScore: number
    DimensionScore: {
      ProcessingResult: number
      UserSatisfaction: number
      ResponseTimeliness: number
      SolveQualityIssues: number
      ComplexityCoefficient: number
    }
  }
  ImprovementSuggestions: string[]
  EvaluationSummary: string
}

interface Props {
  workOrderId: string
  workOrderData?: any
  onBack?: () => void
}

const props = defineProps<Props>()

const processingProcess = ref('')
const processingResult = ref('')
const publicFeedback = ref('')
const loading = ref(false)
const ratingResult = ref<RatingResult | null>(null)
const error = ref<string | null>(null)
const showDetailModal = ref(false)
const buttonRef = ref<HTMLButtonElement | null>(null)

// 格式化日期时间
const formatDateTime = (date: string, time: string) => {
  if (!date) return ''
  const dateParts = date.split('-')
  if (dateParts.length === 3) {
    return `${dateParts[0]}年${dateParts[1]}月${dateParts[2]}日 ${time}`
  }
  return `${date} ${time}`
}

// 获取紧急程度样式
const getUrgencyBadgeStyle = (urgencyLevel?: string, category?: string) => {
  if (urgencyLevel === 'urgent' || category?.includes('紧急')) {
    return 'bg-red-50 text-red-600 border border-red-200'
  }
  if (urgencyLevel === 'quick' || category?.includes('快速')) {
    return 'bg-blue-50 text-blue-600 border border-blue-200'
  }
  return 'bg-gray-50 text-gray-600 border border-gray-200'
}

// 计算总体评分等级
const score100 = computed(() => {
  return ratingResult.value ? ratingResult.value.WorkOrderRating.OverallScore * 20 : 0
})

const scoreLevel = computed(() => {
  const score = score100.value
  if (score >= 90) {
    return { level: '优秀', description: '表现突出', color: 'text-blue-600' }
  } else if (score >= 80) {
    return { level: '良好', description: '达到要求', color: 'text-green-600' }
  } else if (score >= 60) {
    return { level: '合格', description: '基本达到', color: 'text-yellow-600' }
  }
  return { level: '待改进', description: '需要提升', color: 'text-gray-600' }
})

// 雷达图维度数据
const radarDimensions = computed(() => {
  if (!ratingResult.value) return []
  
  const dimensionScore = ratingResult.value.WorkOrderRating.DimensionScore
  const dimensions = [
    { angle: -90, label: '处置时效', value: dimensionScore.ResponseTimeliness || 0 },
    { angle: 0, label: '解决质量', value: dimensionScore.SolveQualityIssues || 0 },
    { angle: 90, label: '群众满意度', value: dimensionScore.UserSatisfaction || 0 },
    { angle: 180, label: '工单复杂度', value: ((dimensionScore.ComplexityCoefficient || 1) / 2) * 5 }
  ]
  
  return dimensions.map(({ angle, label, value }) => {
    const rad = (angle * Math.PI) / 180
    const normalizedValue = value / 5
    return {
      label,
      x: 100 + 80 * Math.cos(rad),
      y: 100 + 80 * Math.sin(rad),
      labelX: 100 + 92 * Math.cos(rad),
      labelY: 100 + 92 * Math.sin(rad),
      pointX: 100 + 80 * normalizedValue * Math.cos(rad),
      pointY: 100 + 80 * normalizedValue * Math.sin(rad)
    }
  })
})

// 雷达图多边形点
const radarPolygonPoints = computed(() => {
  if (!ratingResult.value) return ''
  
  const dimensionScore = ratingResult.value.WorkOrderRating.DimensionScore
  const dimensions = [
    { angle: -90, value: dimensionScore.ResponseTimeliness || 0 },
    { angle: 0, value: dimensionScore.SolveQualityIssues || 0 },
    { angle: 90, value: dimensionScore.UserSatisfaction || 0 },
    { angle: 180, value: ((dimensionScore.ComplexityCoefficient || 1) / 2) * 5 }
  ]
  
  return dimensions.map(({ angle, value }) => {
    const rad = (angle * Math.PI) / 180
    const normalizedValue = value / 5
    const x = 100 + 80 * normalizedValue * Math.cos(rad)
    const y = 100 + 80 * normalizedValue * Math.sin(rad)
    return `${x},${y}`
  }).join(' ')
})

// 评分总结要点
const evaluationPoints = computed(() => {
  if (!ratingResult.value?.EvaluationSummary) return []
  
  let points = ratingResult.value.EvaluationSummary.split(/[，。；]/).filter(p => p.trim())
  if (points.length === 1) {
    const text = points[0]
    if (text.includes('，')) {
      points = text.split('，').filter(p => p.trim())
    } else {
      points = [text]
    }
  }
  return points.map(p => p.trim())
})

// 工单状态步骤
const statusSteps = computed(() => [
  { label: '事件上报', completed: true },
  { label: '生成工单', completed: true },
  { label: '处置调度', completed: true },
  { label: '效能评分', completed: !!ratingResult.value }
])

// 表单验证
const isFormValid = computed(() => {
  return (processingProcess.value && processingProcess.value.trim() !== '') && 
         (processingResult.value && processingResult.value.trim() !== '') &&
         (publicFeedback.value && publicFeedback.value.trim() !== '')
})

// 生成评分
const handleGenerateRating = async () => {
  console.log('=== 开始生成评分 ===')
  console.log('当前状态:', { processingProcess: processingProcess.value, processingResult: processingResult.value, publicFeedback: publicFeedback.value, loading: loading.value })
  
  // 验证必填项
  const missingFields: string[] = []
  if (!processingProcess.value || processingProcess.value.trim() === '') {
    missingFields.push('处置过程')
  }
  if (!processingResult.value || processingResult.value.trim() === '') {
    missingFields.push('处置结果')
  }
  if (!publicFeedback.value || publicFeedback.value.trim() === '') {
    missingFields.push('群众回访')
  }
  
  if (missingFields.length > 0) {
    console.log('验证失败：未填写必要信息', missingFields)
    error.value = `请填写必填项：${missingFields.join('、')}`
    setTimeout(() => {
      const errorElement = document.querySelector('.error-message')
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }, 100)
    return
  }

  try {
    loading.value = true
    error.value = null

    const ratingContent = `处置过程：${processingProcess.value || '未填写'}\n处置结果：${processingResult.value}\n群众回访：${publicFeedback.value}`
    console.log('评分内容:', ratingContent)

    const workOrderNumber = props.workOrderData?.work_order_number || props.workOrderId || ''
    console.log('工单编号:', workOrderNumber)

    const params = new URLSearchParams()
    params.append('user_content', ratingContent)
    if (workOrderNumber) {
      params.append('work_order_number', workOrderNumber)
    }
    const endpoint = `${API_ENDPOINTS.getJudge}?${params.toString()}`
    console.log('准备发送请求')
    console.log('API端点:', endpoint)
    console.log('API基础URL:', API_BASE_URL)

    const response = await post(endpoint)
    console.log('收到响应:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries())
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('响应错误:', errorText)
      throw new Error(`生成评分失败: ${response.status} - ${errorText}`)
    }

    const result: RatingResult = await response.json()
    console.log('评分结果:', result)
    ratingResult.value = result
    console.log('评分结果已设置到state')
  } catch (err) {
    console.error('=== 生成效能评分失败 ===')
    console.error('错误对象:', err)
    const errorMessage = err instanceof Error ? err.message : '生成评分失败'
    console.error('最终错误信息:', errorMessage)
    error.value = errorMessage
  } finally {
    loading.value = false
    console.log('=== 生成评分流程结束 ===')
  }
}

onMounted(() => {
  console.log('RatingPage组件已挂载')
  console.log('按钮引用:', buttonRef.value)
})
</script>

