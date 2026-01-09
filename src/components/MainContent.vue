<template>
  <div class="flex-1 overflow-y-auto p-6 bg-gray-50">
    <!-- 页面标题 -->
    <div class="max-w-3xl mx-auto mb-6">
      <h1 class="text-xl font-semibold text-gray-800">原始诉求</h1>
    </div>
    
    <div class="max-w-3xl mx-auto space-y-5">
      <!-- 上传文件区域 -->
      <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative">
        <!-- 上传按钮 -->
        <div class="absolute top-4 right-4">
          <label for="file-upload-btn" class="cursor-pointer">
            <div class="w-9 h-9 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center shadow-md hover:shadow-lg transition-all hover:scale-105">
              <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
                <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M17 8L12 3L7 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M12 3V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </label>
          <input
            type="file"
            id="file-upload-btn"
            class="hidden"
            multiple
            accept="audio/*,image/*,video/*"
            @change="handleFileInputChange"
            :disabled="uploading"
          />
        </div>
        <h2 class="text-base font-semibold text-gray-800 mb-1">
          上传文件
        </h2>
        <p class="text-sm text-gray-400 mb-4">语音、图片、视频文件</p>
        <div
          :class="[
            'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all',
            uploading 
              ? 'border-blue-400 bg-blue-50' 
              : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50'
          ]"
          @drop="handleDrop"
          @dragover.prevent
        >
          <input
            type="file"
            id="file-upload"
            class="hidden"
            multiple
            accept="audio/*,image/*,video/*"
            @change="handleFileInputChange"
            :disabled="uploading"
          />
          <label for="file-upload" class="cursor-pointer block">
            <div class="flex flex-col items-center gap-2">
              <svg class="w-8 h-8 text-blue-400" viewBox="0 0 24 24" fill="none">
                <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M17 8L12 3L7 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M12 3V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span class="text-blue-500 font-medium text-sm">
                {{ uploading ? '处理中...' : '上传文件' }}
              </span>
            </div>
          </label>
        </div>

        <!-- 已上传文件列表 -->
        <div v-if="uploadedFiles.length > 0" class="mt-4 space-y-2">
          <div
            v-for="(uploadedFile, index) in uploadedFiles"
            :key="index"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100"
          >
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-sm font-medium text-gray-700 truncate">
                  {{ uploadedFile.name }}
                </span>
                <span v-if="uploadedFile.status === 'uploading'" class="text-xs text-blue-600">上传中...</span>
                <span v-if="uploadedFile.status === 'transcribing'" class="text-xs text-yellow-600">转写中...</span>
                <span v-if="uploadedFile.status === 'completed'" class="text-xs text-green-600 flex items-center gap-1">
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  <span v-if="uploadedFile.duration">转写完成 {{ uploadedFile.duration }}</span>
                  <span v-else>转写完成</span>
                </span>
                <span v-if="uploadedFile.status === 'error'" class="text-xs text-red-600">转写失败</span>
              </div>
              <p v-if="uploadedFile.transcript" class="text-xs text-gray-500 mt-1 line-clamp-2">
                {{ uploadedFile.transcript }}
              </p>
            </div>
            <button
              @click="handleRemoveFile(uploadedFile.file)"
              class="ml-2 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors rounded-full hover:bg-red-50"
              title="移除文件"
            >
              <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- 诉求内容区域 -->
      <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative">
        <!-- 菜单按钮 -->
        <div class="absolute top-4 right-4">
          <div class="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl flex items-center justify-center cursor-pointer shadow-md hover:shadow-lg transition-all hover:scale-105">
            <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
              <path d="M4 6H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M4 12H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M4 18H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
        </div>
        <h2 class="text-base font-semibold text-gray-800 mb-1">
          诉求内容
        </h2>
        <p class="text-sm text-gray-400 mb-4">
          可上传文件转写为文字
        </p>
        <textarea
          :value="content"
          @input="handleContentChange(($event.target as HTMLTextAreaElement).value)"
          placeholder="输入热线诉求内容，也可以上传文件转写为文字~"
          class="w-full h-72 p-4 border border-gray-100 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-gray-700 placeholder-gray-400 bg-gray-50"
        />
      </div>

      <!-- 位置选择区域 -->
      <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
            <svg class="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none">
              <path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2"/>
            </svg>
          </div>
          <input
            type="text"
            :value="location"
            @input="location = ($event.target as HTMLInputElement).value"
            placeholder="位置位置位置位置位置位置"
            class="flex-1 border-none outline-none text-gray-600 placeholder-gray-400 text-sm"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { post } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

interface UploadedFile {
  file: File
  name: string
  status: 'uploading' | 'transcribing' | 'completed' | 'error'
  transcript?: string
  duration?: string
}

interface Props {
  content?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'content-change': [content: string]
}>()

const content = ref(props.content || '')
const location = ref('')
const uploadedFiles = ref<UploadedFile[]>([])
const uploading = ref(false)

// 当外部content变化时，更新内部content并发送事件
watch(() => props.content, (newContent) => {
  if (newContent !== undefined && newContent !== content.value) {
    content.value = newContent
    window.dispatchEvent(new CustomEvent('contentUpdate', { detail: { content: newContent } }))
  }
})

// 当content变化时，通知父组件和AIPanel（通过事件）
const handleContentChange = (newContent: string) => {
  content.value = newContent
  emit('content-change', newContent)
  window.dispatchEvent(new CustomEvent('contentUpdate', { detail: { content: newContent } }))
}

const handleFileUpload = async (files: FileList | null) => {
  if (!files || files.length === 0) return

  uploading.value = true
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    
    // 检查文件类型
    if (!file.type.startsWith('audio/') && !file.type.startsWith('video/')) {
      console.warn('不支持的文件类型:', file.type)
      continue
    }

    // 添加到上传列表
    const uploadedFile: UploadedFile = {
      file,
      name: file.name,
      status: 'uploading'
    }
    uploadedFiles.value = [...uploadedFiles.value, uploadedFile]

    try {
      // 如果是音频文件，进行转写
      if (file.type.startsWith('audio/') || file.type.startsWith('video/')) {
        // 更新状态为转写中
        uploadedFiles.value = uploadedFiles.value.map(f => 
          f.file === file ? { ...f, status: 'transcribing' } : f
        )

        // 创建FormData
        const formData = new FormData()
        formData.append('audio_file', file, file.name)

        // 调用转写接口
        const response = await post(API_ENDPOINTS.audioToText, formData)
        
        if (!response.ok) {
          throw new Error(`转写失败: ${response.status}`)
        }

        const data = await response.json()
        const transcript = data.text || data.transcript || ''

        // 更新状态为完成，并保存转写结果
        uploadedFiles.value = uploadedFiles.value.map(f => 
          f.file === file ? { 
            ...f, 
            status: 'completed', 
            transcript,
            duration: data.duration || ''
          } : f
        )

        // 将转写结果添加到内容中
        if (transcript) {
          const newContent = content.value ? `${content.value}\n${transcript}` : transcript
          handleContentChange(newContent)
        }
      }
    } catch (error) {
      console.error('文件转写失败:', error)
      // 更新状态为错误
      uploadedFiles.value = uploadedFiles.value.map(f => 
        f.file === file ? { ...f, status: 'error' } : f
      )
    }
  }

  uploading.value = false
}

const handleFileInputChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  handleFileUpload(target.files)
  // 清空input，允许重复上传同一文件
  target.value = ''
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  handleFileUpload(e.dataTransfer?.files || null)
}

const handleRemoveFile = (file: File) => {
  uploadedFiles.value = uploadedFiles.value.filter(f => f.file !== file)
}
</script>

