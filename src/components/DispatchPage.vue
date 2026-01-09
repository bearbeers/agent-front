<template>
  <div class="flex h-full w-full bg-gray-50 overflow-hidden">
    <!-- 中间部分：工单信息 -->
    <div class="flex-1 overflow-y-auto bg-gray-50 min-w-0">
      <div class="w-full mx-auto p-4 lg:p-6">
        <!-- 页面头部 -->
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-xl font-semibold text-gray-800">工单信息</h1>
          <button
            @click="() => { console.log('点击返回按钮'); if (onBack) onBack() }"
            class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            返回
          </button>
        </div>

        <!-- 状态/分类栏 -->
        <div class="flex items-center gap-2 mb-6 flex-wrap">
          <span :class="['px-2.5 py-1 rounded text-xs font-semibold', getUrgencyBadgeStyle(workOrder.urgencyLevel)]">
            {{ workOrder.category }}
          </span>
          <span class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
            {{ workOrder.type }}
          </span>
          <span v-if="workOrder.waitingTime" class="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
            {{ workOrder.waitingTime }}
          </span>
          <div v-if="workOrder.priority" class="flex items-center gap-1">
            <span class="text-red-500 text-base">🔥</span>
            <span class="text-red-600 text-xs font-bold">{{ workOrder.priority }}</span>
          </div>
        </div>

        <!-- 表单区域 -->
        <div class="bg-white rounded-lg border border-gray-200 shadow-sm p-4 lg:p-6">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-6">
            <!-- 左列 -->
            <div class="space-y-4 lg:space-y-5">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">时间</label>
                <input
                  type="text"
                  :value="`${workOrder.date} ${workOrder.time}`"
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
                  :value="workOrder.assistingUnit"
                  readonly
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">上报渠道</label>
                <input
                  type="text"
                  :value="workOrder.reportingChannel"
                  readonly
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">联系电话</label>
                <input
                  type="text"
                  :value="workOrder.contactPhone"
                  readonly
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
                />
              </div>
            </div>

            <!-- 右列 -->
            <div class="space-y-4 lg:space-y-5">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">工单编号</label>
                <input
                  type="text"
                  :value="workOrder.ticketNumber"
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
                  :value="workOrder.responsibleUnit"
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
                :value="workOrder.location"
                readonly
                class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 text-sm"
              />
            </div>
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-1.5">热线联系人</label>
              <input
                type="text"
                :value="workOrder.hotlineContact"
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
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">位置地图</label>
            <div 
              ref="mapRef"
              class="w-full h-64 lg:h-80 rounded-lg border border-gray-300 overflow-hidden"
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
      </div>
    </div>

    <!-- 右侧：AI处置方案 -->
    <div class="flex-1 flex-shrink-0 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden min-w-0">
      <div class="p-6 border-b border-gray-200 flex-shrink-0">
        <h2 class="text-lg font-semibold text-gray-800">AI处置方案</h2>
      </div>

      <div class="flex-1 overflow-y-auto flex flex-col min-h-0">
        <div v-if="solution || solutionData" class="p-6 h-full flex flex-col">
          <div v-if="error" class="mb-4 p-4 bg-red-50 border-l-4 border-red-400 rounded-lg flex-shrink-0">
            <div class="flex items-start">
              <span class="text-red-500 mr-2">⚠️</span>
              <p class="text-sm text-red-700">{{ error }}</p>
            </div>
          </div>
          
          <div class="flex-1 overflow-y-auto">
            <div class="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
              <!-- 一、方案概要 -->
              <div>
                <h3 class="text-lg font-bold text-gray-900 mb-4">一、方案概要</h3>
                <div class="space-y-4">
                  <!-- 执行时间 -->
                  <div class="flex items-center">
                    <label class="text-sm font-medium text-gray-700 w-24 flex-shrink-0">执行时间：</label>
                    <span class="text-sm text-gray-800">
                      {{ solutionData?.execution_time || 
                         (workOrder.date && workOrder.time ? `${workOrder.date} ${workOrder.time}开始` : '待定') }}
                    </span>
                  </div>
                  
                  <!-- 预计完成 -->
                  <div class="flex items-center">
                    <label class="text-sm font-medium text-gray-700 w-24 flex-shrink-0">预计完成：</label>
                    <span class="text-sm text-gray-800">
                      {{ solutionData?.estimated_completion || '待定' }}
                    </span>
                  </div>
                  
                  <!-- 方案概要内容 -->
                  <div>
                    <label class="text-sm font-medium text-gray-700 mb-2 block">方案概要：</label>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div class="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                        {{ solutionData?.summary || solution || '处置方案已生成，详细信息正在加载...' }}
                      </div>
                    </div>
                  </div>
                  
                  <!-- 人员配置 -->
                  <div v-if="solutionData?.personnel">
                    <label class="text-sm font-medium text-gray-700 mb-2 block">人员配置：</label>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div class="text-sm text-gray-800">
                        <template v-if="typeof solutionData.personnel === 'number'">
                          {{ solutionData.personnel }}人
                        </template>
                        <template v-else-if="Array.isArray(solutionData.personnel)">
                          <div v-for="(item, index) in solutionData.personnel" :key="index" class="mb-3 last:mb-0 pb-3 last:pb-0 border-b last:border-b-0 border-gray-200">
                            <div v-if="typeof item === 'object' && item !== null" class="font-semibold text-gray-900 mb-1">
                              {{ Number(index) + 1 }}. {{ item.办件部门 || item.department || item.部门 || '未知部门' }} - {{ item.人员类型 || item.personnel_type || item.type || '未知类型' }}
                            </div>
                            <div v-else class="mb-1">{{ Number(index) + 1 }}. {{ String(item) }}</div>
                          </div>
                        </template>
                        <template v-else-if="typeof solutionData.personnel === 'object' && solutionData.personnel !== null">
                          <div class="font-semibold text-gray-900 mb-1">
                            {{ solutionData.personnel.办件部门 || solutionData.personnel.department || solutionData.personnel.部门 || '未知部门' }} - {{ solutionData.personnel.人员类型 || solutionData.personnel.personnel_type || solutionData.personnel.type || '未知类型' }}
                          </div>
                        </template>
                        <template v-else>
                          {{ String(solutionData.personnel) }}
                        </template>
                      </div>
                    </div>
                  </div>
                  
                  <!-- 资源清单 -->
                  <div v-if="solutionData?.resources && Array.isArray(solutionData.resources) && solutionData.resources.length > 0">
                    <label class="text-sm font-medium text-gray-700 mb-2 block">资源清单：</label>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div class="text-sm text-gray-800">
                        <div v-for="(resource, index) in solutionData.resources" :key="index" class="mb-3 last:mb-0 pb-3 last:pb-0 border-b last:border-b-0 border-gray-200">
                          <div v-if="typeof resource === 'object' && resource !== null" class="font-semibold text-gray-900 mb-1">
                            {{ Number(index) + 1 }}. {{ resource.设备类型 || resource.device_type || resource.type || '未知设备' }}
                          </div>
                          <div v-else class="mb-1">{{ Number(index) + 1 }}. {{ String(resource) }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- 质量要求 -->
                  <div v-if="solutionData?.quality_requirements">
                    <label class="text-sm font-medium text-gray-700 mb-2 block">质量要求：</label>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div class="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                        <template v-if="Array.isArray(solutionData.quality_requirements)">
                          <div v-for="(req, idx) in solutionData.quality_requirements" :key="idx" class="mb-2 last:mb-0">
                            {{ Number(idx) + 1 }}. {{ typeof req === 'object' && req !== null ? JSON.stringify(req, null, 2) : String(req) }}
                          </div>
                        </template>
                        <template v-else-if="typeof solutionData.quality_requirements === 'object' && solutionData.quality_requirements !== null">
                          {{ JSON.stringify(solutionData.quality_requirements, null, 2) }}
                        </template>
                        <template v-else>
                          {{ String(solutionData.quality_requirements) }}
                        </template>
                      </div>
                    </div>
                  </div>
                  
                  <!-- 注意事项 -->
                  <div v-if="solutionData?.notes && Array.isArray(solutionData.notes) && solutionData.notes.length > 0">
                    <label class="text-sm font-medium text-gray-700 mb-2 block">注意事项：</label>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div class="text-sm text-gray-800">
                        <div v-for="(note, index) in solutionData.notes" :key="index" class="mb-2 last:mb-0 flex items-start">
                          <span class="text-blue-600 mr-2 mt-0.5">•</span>
                          <span class="flex-1">{{ typeof note === 'object' && note !== null ? JSON.stringify(note, null, 2) : String(note) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 二、处置流程 -->
              <div>
                <h3 class="text-lg font-bold text-gray-900 mb-4">二、处置流程</h3>
                <div v-if="solutionData?.process && Array.isArray(solutionData.process) && solutionData.process.length > 0" class="overflow-x-auto">
                  <table class="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr class="bg-gray-100">
                        <th class="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">序号</th>
                        <th class="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">时段</th>
                        <th class="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">持续时间(分钟)</th>
                        <th class="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">办件单位</th>
                        <th class="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">联系人</th>
                        <th class="border border-gray-300 px-3 py-2 text-left font-semibold text-gray-700">处理内容</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(item, index) in solutionData.process" :key="index" class="hover:bg-gray-50">
                        <td class="border border-gray-300 px-3 py-2 text-gray-700 text-center">{{ item.sequence || Number(index) + 1 }}</td>
                        <td class="border border-gray-300 px-3 py-2 text-gray-700">{{ item.time_period || '' }}</td>
                        <td class="border border-gray-300 px-3 py-2 text-gray-700 text-center">{{ item.duration || '' }}</td>
                        <td class="border border-gray-300 px-3 py-2 text-gray-700">{{ item.unit || workOrder.responsibleUnit || '待分配' }}</td>
                        <td class="border border-gray-300 px-3 py-2 text-gray-700">{{ item.contact || workOrder.hotlineContact || '待补充' }}</td>
                        <td class="border border-gray-300 px-3 py-2 text-gray-700">{{ item.content || '' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div v-else class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p class="text-sm text-gray-600">处置流程信息待生成，请等待AI分析完成</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="mt-6 flex gap-3 flex-shrink-0">
            <button
              @click="() => { solution = ''; solutionData = null; error = null }"
              class="flex-1 px-4 py-3 bg-white border-2 border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium text-sm"
            >
              重新生成
            </button>
            <button
              @click="() => { showNotifyModal = true; notifyProgress = 0 }"
              class="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            >
              立即通知办件单位
            </button>
            <button
              @click="handleEfficiencyScore"
              class="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
            >
              效能评分
            </button>
          </div>
        </div>

        <!-- 显示初始界面或加载状态 -->
        <div v-else class="flex-1 flex flex-col items-center justify-center p-8 min-h-full">
          <div v-if="generating" class="text-center">
            <div class="animate-spin text-4xl text-blue-500 mb-4">⏳</div>
            <div class="text-sm text-gray-600">AI正在分析并生成处置方案...</div>
          </div>
          <div v-else>
            <!-- AI助手图标 -->
            <div class="mb-8">
              <div class="w-28 h-28 rounded-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-blue-500 via-blue-400 to-green-400">
                <div class="relative z-10">
                  <span class="text-white text-5xl font-bold">IK</span>
                </div>
              </div>
            </div>

            <!-- 问候语 -->
            <h3 class="text-xl font-semibold text-gray-800 mb-4">
              你好,我是智能调度引擎
            </h3>

            <!-- 描述文字 -->
            <p class="text-sm text-gray-600 text-center leading-relaxed mb-10 max-w-xs">
              我可以综合天气、社会因素与资源数据,为您生成最优处置流程与处理方案。
            </p>

            <!-- 错误提示 -->
            <div v-if="error" class="w-full max-w-xs mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p class="text-sm text-red-600">{{ error }}</p>
            </div>

            <!-- 生成处置方案按钮 -->
            <button
              @click="handleGenerateSolution"
              :disabled="generating"
              class="w-full max-w-xs py-4 bg-gradient-to-r from-blue-500 via-blue-400 to-green-500 text-white font-semibold text-base rounded-lg shadow-lg hover:shadow-xl hover:from-blue-600 hover:to-green-600 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {{ generating ? '正在生成处置方案...' : '智能生成处置方案' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 通知办件部门对话框 -->
    <div v-if="showNotifyModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="showNotifyModal = false">
      <div class="bg-white rounded-lg shadow-xl w-[600px] max-w-[90vw] max-h-[90vh] overflow-hidden flex flex-col">
        <!-- 对话框头部 -->
        <div class="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 class="text-xl font-semibold text-gray-800">通知办件部门</h2>
          <button
            @click="showNotifyModal = false"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- 对话框内容 -->
        <div class="flex-1 overflow-y-auto p-6">
          <!-- 办件单位选择表格 -->
          <div class="mb-6">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-gray-50">
                  <th class="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 w-12"></th>
                  <th class="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700">办件单位</th>
                  <th class="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700">单位类型</th>
                  <th class="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700">联系人</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="dept in departments" :key="dept.id" class="hover:bg-gray-50">
                  <td class="border border-gray-200 px-4 py-3">
                    <input
                      type="checkbox"
                      :checked="selectedDepartments.has(dept.id)"
                      @change="(e) => {
                        const newSelected = new Set(selectedDepartments)
                        if ((e.target as HTMLInputElement).checked) {
                          newSelected.add(dept.id)
                        } else {
                          newSelected.delete(dept.id)
                        }
                        selectedDepartments = newSelected
                      }"
                      class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </td>
                  <td class="border border-gray-200 px-4 py-3 text-sm text-gray-800">{{ dept.name }}</td>
                  <td class="border border-gray-200 px-4 py-3 text-sm text-gray-800">{{ dept.type }}</td>
                  <td class="border border-gray-200 px-4 py-3 text-sm text-gray-800">{{ dept.contact }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 通知选项 -->
          <div class="space-y-4 mb-6">
            <div class="flex items-center justify-between">
              <label class="text-sm font-medium text-gray-700">短信通知</label>
              <button
                type="button"
                @click="smsNotification = !smsNotification"
                :class="['relative inline-flex h-6 w-11 items-center rounded-full transition-colors', smsNotification ? 'bg-blue-600' : 'bg-gray-300']"
              >
                <span
                  :class="['inline-block h-4 w-4 transform rounded-full bg-white transition-transform', smsNotification ? 'translate-x-6' : 'translate-x-1']"
                />
              </button>
            </div>
            <div class="flex items-center justify-between">
              <label class="text-sm font-medium text-gray-700">系统通知</label>
              <button
                type="button"
                @click="systemNotification = !systemNotification"
                :class="['relative inline-flex h-6 w-11 items-center rounded-full transition-colors', systemNotification ? 'bg-blue-600' : 'bg-gray-300']"
              >
                <span
                  :class="['inline-block h-4 w-4 transform rounded-full bg-white transition-transform', systemNotification ? 'translate-x-6' : 'translate-x-1']"
                />
              </button>
            </div>
          </div>

          <!-- 进度指示器 -->
          <div class="flex justify-center mb-6">
            <div class="w-full bg-gray-200 rounded-lg overflow-hidden">
              <div class="bg-gray-800 rounded-lg px-6 py-2" :style="{ width: `${notifyProgress}%` }">
                <span class="text-white text-sm font-medium">{{ notifyProgress }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 对话框底部按钮 -->
        <div class="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            @click="() => {
              showNotifyModal = false
              selectedDepartments = new Set([0])
              smsNotification = false
              systemNotification = true
              notifyProgress = 0
            }"
            class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            取消
          </button>
          <button
            @click="handleNotify"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { post } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

interface WorkOrder {
  id: string
  urgencyLevel: 'urgent' | 'quick' | 'normal'
  category: string
  type: string
  waitingTime?: string
  date: string
  time: string
  responsibleUnit: string
  summary: string
  priority?: number
  ticketNumber: string
  collaborationType: string
  assistingUnit: string
  reportingChannel: string
  contactPhone: string
  location: string
  hotlineContact: string
  impactRange: string
  ticketCategory?: string
  severityLevel?: string
}

interface Props {
  workOrderId?: string
  workOrderData?: any
  onBack?: () => void
}

const props = defineProps<Props>()

const generating = ref(false)
const solution = ref<string>('')
const solutionData = ref<any>(null)
const error = ref<string | null>(null)
const showNotifyModal = ref(false)
const selectedDepartments = ref<Set<number>>(new Set([0]))
const smsNotification = ref(false)
const systemNotification = ref(true)
const notifyProgress = ref(0)
const mapRef = ref<HTMLDivElement | null>(null)
const mapInstanceRef = ref<any>(null)
const markerRef = ref<any>(null)

// 高德地图API密钥
const AMAP_KEY = 'bba551c943de794259851bd64b9474c0'

// 从props获取工单数据
const workOrder = computed<WorkOrder>(() => {
  if (!props.workOrderData) {
    return {
      id: props.workOrderId || '1',
      urgencyLevel: 'urgent',
      category: '紧急类',
      type: '公交投诉类',
      waitingTime: '候车时间长',
      date: '2025-12-12',
      time: '12:23',
      responsibleUnit: '遂宁发展公交',
      summary: '10月15日上午7点5分女士致电反映,在船山区滨江中路通泉街口站台等待18路B线路的公交车,公交车迟迟未到站,平时公交车6点50分左右到达站点。诉求:希望处理公交车迟迟未到站的问题。',
      priority: 99,
      ticketNumber: 'ERROR-001',
      collaborationType: '跨单位协同处置',
      assistingUnit: '遂宁发展公交',
      reportingChannel: '热线电话/移动端',
      contactPhone: '1369987879',
      location: '船山区滨江中路通泉街口站台',
      hotlineContact: '李玉',
      impactRange: '10月15日上午7点5分女士致电反映,在船山区滨江中路通泉街口站台等待18路B线路的公交车,公交车迟迟未到站,平时公交车6点50分左右到达站点。诉求:希望处理公交车迟迟未到站的问题。'
    }
  }

  let dateStr = ''
  let timeStr = ''
  if (props.workOrderData.report_time) {
    const dateTime = props.workOrderData.report_time.split(' ')
    dateStr = dateTime[0] || ''
    timeStr = dateTime[1] ? dateTime[1].substring(0, 5) : ''
  } else if (props.workOrderData.timestamp) {
    const dateTime = props.workOrderData.timestamp.split(' ')
    dateStr = dateTime[0] || ''
    timeStr = dateTime[1] ? dateTime[1].substring(0, 5) : ''
  }

  return {
    id: props.workOrderId || props.workOrderData.ticket_number || props.workOrderData.ticketNumber || '1',
    urgencyLevel: props.workOrderData.work_order_level === '紧急类' || props.workOrderData.severityLevel === '紧急' ? 'urgent' : 
                  props.workOrderData.work_order_level === '快速处理类' ? 'quick' : 'normal',
    category: props.workOrderData.category || props.workOrderData.work_order_level || props.workOrderData.severityLevel || '紧急类',
    type: props.workOrderData.type || props.workOrderData.work_order_type || props.workOrderData.ticketType || '公交投诉类',
    waitingTime: props.workOrderData.waiting_time,
    date: dateStr || (props.workOrderData.timestamp ? props.workOrderData.timestamp.split(' ')[0] : '2025-12-12'),
    time: timeStr || (props.workOrderData.timestamp ? props.workOrderData.timestamp.split(' ')[1]?.substring(0, 5) || '12:23' : '12:23'),
    responsibleUnit: props.workOrderData.responsibleUnit || props.workOrderData.main_unit || props.workOrderData.department || '待分配',
    summary: props.workOrderData.work_content || props.workOrderData.event_summary || props.workOrderData.summary || props.workOrderData.issue_content || '',
    priority: props.workOrderData.priority || 99,
    ticketNumber: props.workOrderData.work_order_number || props.workOrderData.ticket_number || props.workOrderData.ticketNumber || 'ERROR-001',
    collaborationType: props.workOrderData.collaborationType || props.workOrderData.co_organizing_unit || '跨单位协同处置',
    assistingUnit: props.workOrderData.assistingUnit || props.workOrderData.co_organizing_unit || '待分配',
    reportingChannel: props.workOrderData.channel || props.workOrderData.reporting_channel || '热线电话/移动端',
    contactPhone: props.workOrderData.contact || props.workOrderData.contact_phone || '待补充',
    location: typeof props.workOrderData.location === 'string' 
      ? props.workOrderData.location 
      : (props.workOrderData.location?.road || props.workOrderData.location?.landmark || ''),
    hotlineContact: props.workOrderData.contact || props.workOrderData.hotline_contact || '待补充',
    impactRange: props.workOrderData.impactRange || props.workOrderData.impact_scope || props.workOrderData.work_content || props.workOrderData.event_summary || '',
    ticketCategory: props.workOrderData.ticketCategory || '候车时间长',
    severityLevel: props.workOrderData.severityLevel
  }
})

// 办件单位列表
const departments = computed(() => {
  const depts = []
  // 主办单位
  if (workOrder.value?.responsibleUnit) {
    depts.push({
      id: 0,
      name: workOrder.value.responsibleUnit,
      type: '主办单位',
      contact: workOrder.value.contactPhone || '待补充'
    })
  }
  // 协办单位
  if (workOrder.value?.assistingUnit && workOrder.value.assistingUnit !== workOrder.value.responsibleUnit) {
    depts.push({
      id: 1,
      name: workOrder.value.assistingUnit,
      type: '协办单位',
      contact: workOrder.value.contactPhone || '待补充'
    })
  }
  // 如果没有数据，使用默认数据
  if (depts.length === 0) {
    depts.push(
      { id: 0, name: '发展公交', type: '主办单位', contact: '李玉·18909990188' },
      { id: 1, name: '发展公交', type: '主办单位', contact: '李玉·18909990188' }
    )
  }
  return depts
})

// 更新地图位置
const updateMapLocation = (address: string) => {
  if (!mapInstanceRef.value || !address || address.trim() === '') {
    console.warn('地图实例不存在或地址为空')
    return
  }

  console.log('开始地理编码地址:', address)

  const geocoder = new (window as any).AMap.Geocoder()
  geocoder.getLocation(address, (status: string, result: any) => {
    if (status === 'complete' && result.geocodes && result.geocodes.length > 0) {
      const location = result.geocodes[0].location
      const lng = location.lng
      const lat = location.lat

      console.log('地理编码成功，坐标:', lng, lat)

      mapInstanceRef.value.setCenter([lng, lat])
      mapInstanceRef.value.setZoom(16)

      // 清除旧标记
      if (markerRef.value) {
        mapInstanceRef.value.remove(markerRef.value)
        markerRef.value = null
      }

      // 创建自定义标记
      const markerContent = document.createElement('div')
      markerContent.style.width = '32px'
      markerContent.style.height = '32px'
      markerContent.style.borderRadius = '50%'
      markerContent.style.backgroundColor = '#FF0000'
      markerContent.style.border = '3px solid #FFFFFF'
      markerContent.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)'
      markerContent.style.cursor = 'pointer'
      markerContent.style.position = 'relative'
      
      const innerDot = document.createElement('div')
      innerDot.style.width = '12px'
      innerDot.style.height = '12px'
      innerDot.style.borderRadius = '50%'
      innerDot.style.backgroundColor = '#FFFFFF'
      innerDot.style.position = 'absolute'
      innerDot.style.top = '50%'
      innerDot.style.left = '50%'
      innerDot.style.transform = 'translate(-50%, -50%)'
      markerContent.appendChild(innerDot)

      markerRef.value = new (window as any).AMap.Marker({
        position: [lng, lat],
        title: address,
        content: markerContent,
        map: mapInstanceRef.value,
        offset: new (window as any).AMap.Pixel(-16, -16)
      })

      const infoWindow = new (window as any).AMap.InfoWindow({
        content: `
          <div style="padding: 10px; min-width: 200px;">
            <div style="font-weight: bold; margin-bottom: 5px; color: #333;">📍 事件发生地址</div>
            <div style="color: #666; font-size: 14px; line-height: 1.5;">${address}</div>
          </div>
        `,
        offset: new (window as any).AMap.Pixel(0, -30)
      })

      markerRef.value.on('click', () => {
        infoWindow.open(mapInstanceRef.value, [lng, lat])
      })

      setTimeout(() => {
        infoWindow.open(mapInstanceRef.value, [lng, lat])
      }, 500)
    } else {
      console.error('地理编码失败:', status, result)
      if (mapInstanceRef.value) {
        mapInstanceRef.value.setCenter([105.5929, 30.5328])
        mapInstanceRef.value.setZoom(13)
      }
    }
  })
}

// 初始化地图
const initMap = () => {
  if (!mapRef.value) {
    console.warn('地图容器未准备好')
    return
  }

  if (!(window as any).AMap) {
    console.warn('高德地图API未加载')
    return
  }

  try {
    if (mapInstanceRef.value) {
      mapInstanceRef.value.destroy()
      mapInstanceRef.value = null
      markerRef.value = null
    }

    mapInstanceRef.value = new (window as any).AMap.Map(mapRef.value, {
      zoom: 13,
      center: [105.5929, 30.5328],
      viewMode: '3D'
    })
    console.log('地图初始化成功')
  } catch (error) {
    console.error('地图初始化失败:', error)
  }
}

// 加载高德地图脚本
onMounted(() => {
  if (!mapRef.value) return

  const timer = setTimeout(() => {
    if (!mapRef.value) {
      console.warn('地图容器ref未设置')
      return
    }

    if ((window as any).AMap) {
      initMap()
      return
    }

    if (document.querySelector('script[src*="webapi.amap.com"]')) {
      const checkAMap = setInterval(() => {
        if ((window as any).AMap) {
          clearInterval(checkAMap)
          initMap()
        }
      }, 100)
      return () => clearInterval(checkAMap)
    }

    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}&callback=initAMap`
    script.async = true
    script.onerror = () => {
      console.error('高德地图脚本加载失败')
    }
    ;(window as any).initAMap = () => {
      initMap()
    }
    document.head.appendChild(script)
  }, 200)

  return () => {
    clearTimeout(timer)
    if ((window as any).initAMap) {
      delete (window as any).initAMap
    }
  }
})

// 当地址变化时更新地图
watch(() => workOrder.value?.location, (location) => {
  if (!mapInstanceRef.value || !location) return

  const address = location
  if (address && address.trim() !== '') {
    console.log('更新地图位置，地址:', address)
    updateMapLocation(address)
  } else {
    console.warn('地址为空或无效')
  }
})

onUnmounted(() => {
  if (markerRef.value && mapInstanceRef.value) {
    mapInstanceRef.value.remove(markerRef.value)
    markerRef.value = null
  }
})

// 效能评分功能
const handleEfficiencyScore = () => {
  console.log('效能评分功能待实现')
}

const handleGenerateSolution = async () => {
  try {
    generating.value = true
    error.value = null
    solution.value = ''
    solutionData.value = null

    const workOrderContent = [
      `工单编号: ${workOrder.value.ticketNumber}`,
      `工单类型: ${workOrder.value.type}`,
      `工单等级: ${workOrder.value.category}`,
      `事件摘要: ${workOrder.value.summary}`,
      `影响范围: ${workOrder.value.impactRange || workOrder.value.summary}`,
      `地点: ${workOrder.value.location}`,
      `主办单位: ${workOrder.value.responsibleUnit}`,
      `协办单位: ${workOrder.value.assistingUnit}`,
    ].filter(Boolean).join('\n')

    const formData = new FormData()
    formData.append('work_order_content', workOrderContent)

    const response = await post(API_ENDPOINTS.getSolution, formData)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: '请求失败' }))
      throw new Error(errorData.error || `生成处置方案失败: ${response.status}`)
    }

    const data = await response.json()
    console.log('处置方案生成成功，返回数据:', data)
    
    let parsedData: any = null
    let solutionText = '已生成处置方案'
    
    try {
      if (typeof data === 'string') {
        try {
          parsedData = JSON.parse(data)
        } catch (e1) {
          try {
            const temp = JSON.parse(data)
            if (typeof temp === 'string') {
              parsedData = JSON.parse(temp)
            } else {
              parsedData = temp
            }
          } catch (e2) {
            solutionText = data
          }
        }
      } else if (typeof data === 'object' && data !== null) {
        parsedData = data
      } else {
        solutionText = String(data) || '已生成处置方案'
      }
      
      if (parsedData) {
        const planDetails = parsedData.处理方案 || parsedData.plan_details || parsedData.disposal_plan || parsedData.plan || {}
        
        const normalizedData: any = {
          execution_time: parsedData.execution_time || parsedData.start_time || parsedData.执行时间 || parsedData['开始时间'],
          estimated_completion: parsedData.estimated_completion || parsedData.end_time || parsedData.预计完成 || parsedData['预计完成时间'],
          summary: parsedData.summary || parsedData.plan_summary || parsedData.方案概要 || parsedData.content || parsedData.text || '',
          process: parsedData.process || parsedData.disposal_process || parsedData.处置流程 || parsedData.processes || [],
          plan_details: planDetails,
          problem_type: parsedData.问题类型 || parsedData.problem_type || parsedData.type || null,
          personnel: planDetails.人员配置 || planDetails.personnel || planDetails.人员 || parsedData.人员配置 || parsedData.personnel || null,
          resources: planDetails.资源清单 || planDetails.工具清单 || planDetails.resources || planDetails.tools || planDetails.工具 || parsedData.资源清单 || parsedData.resources || [],
          quality_requirements: planDetails.质量要求 || planDetails.quality_requirements || planDetails.质量 || parsedData.质量要求 || parsedData.quality_requirements || null,
          notes: planDetails.注意事项 || planDetails.notes || planDetails.注意 || parsedData.注意事项 || parsedData.notes || []
        }
        
        if (Array.isArray(normalizedData.process)) {
          normalizedData.process = normalizedData.process.map((item: any, index: number) => ({
            sequence: index + 1,
            time_period: item.时段 || item.time_period || item.开始时间 || item.start_time || item.time || '',
            duration: item.持续时间 || item.duration || item.持续时间分钟 || item.duration_minutes || item['持续时间(分钟)'] || '',
            unit: item.办件单位 || item.unit || item.handling_unit || item.处理单位 || workOrder.value.responsibleUnit || '',
            contact: item.联系人 || item.contact || item.contact_person || item.联系人电话 || workOrder.value.hotlineContact || '',
            content: item.处理内容 || item.content || item.handling_content || item.步骤 || item.step || item.description || ''
          }))
        }
        
        solutionData.value = normalizedData
        solutionText = normalizedData.summary || 
                      (Object.keys(parsedData).length > 0 ? JSON.stringify(parsedData, null, 2) : '已生成处置方案')
      } else {
        solutionData.value = null
        solutionText = String(data) || '已生成处置方案'
      }
    } catch (parseError) {
      console.error('解析数据时发生错误:', parseError)
      solutionData.value = null
      solutionText = typeof data === 'string' ? data : JSON.stringify(data, null, 2) || '已生成处置方案'
    }

    solution.value = solutionText
  } catch (err) {
    console.error('生成处置方案失败:', err)
    error.value = err instanceof Error ? err.message : '生成处置方案失败'
  } finally {
    generating.value = false
  }
}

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

const handleNotify = async () => {
  // 模拟通知进度
  notifyProgress.value = 0
  for (let i = 0; i <= 96; i += 10) {
    await new Promise(resolve => setTimeout(resolve, 100))
    notifyProgress.value = i
  }
  notifyProgress.value = 96
  
  // TODO: 调用后端API发送通知
  
  setTimeout(() => {
    showNotifyModal.value = false
    selectedDepartments.value = new Set([0])
    smsNotification.value = false
    systemNotification.value = true
    notifyProgress.value = 0
  }, 1000)
}
</script>

