<template>
  <div class="flex-1 overflow-y-auto p-8 bg-gray-50">
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- 上传文件区域 -->
      <div class="bg-white rounded-lg p-6 border border-gray-200 shadow-sm relative">
        <div class="absolute top-4 right-4">
          <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center cursor-pointer hover:bg-purple-200 transition-colors">
            <span class="text-purple-600 text-lg">📁</span>
          </div>
        </div>
        <h2 class="text-lg font-semibold text-gray-800 mb-1">
          上传文件
        </h2>
        <p class="text-sm text-gray-500 mb-4">语音、图片、视频文件</p>
        <div
          :class="[
            'border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all',
            uploading 
              ? 'border-blue-400 bg-blue-50' 
              : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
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
            <div class="flex flex-col items-center gap-3">
              <div class="text-5xl text-gray-400 font-light">↑</div>
              <span class="text-gray-600 font-medium text-base">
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
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
          >
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-sm font-medium text-gray-700 truncate">
                  {{ uploadedFile.name }}
                </span>
                <span v-if="uploadedFile.status === 'uploading'" class="text-xs text-blue-600">上传中...</span>
                <span v-if="uploadedFile.status === 'transcribing'" class="text-xs text-yellow-600">转写中...</span>
                <span v-if="uploadedFile.status === 'completed'" class="text-xs text-green-600 flex items-center gap-1">
                  <span>✓</span>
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
              class="ml-2 text-gray-400 hover:text-red-500 transition-colors"
              title="移除文件"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

      <!-- 诉求内容区域 -->
      <div class="bg-white rounded-lg p-6 border border-gray-200 shadow-sm relative">
        <div class="absolute top-4 right-4">
          <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center cursor-pointer hover:bg-blue-200 transition-colors">
            <span class="text-blue-600 text-lg">☰</span>
          </div>
        </div>
        <h2 class="text-lg font-semibold text-gray-800 mb-1">
          诉求内容
        </h2>
        <p class="text-sm text-gray-500 mb-4">
          可上传文件转写为文字
        </p>
        <textarea
          :value="content"
          @input="handleContentChange(($event.target as HTMLTextAreaElement).value)"
          placeholder="输入热线诉求内容,也可以上传文件转写为文字~"
          class="w-full h-64 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-700 placeholder-gray-400"
        />
      </div>

      <!-- 位置选择区域 -->
      <div class="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
        <div class="flex items-center gap-3">
          <span class="text-xl">📍</span>
          <input
            type="text"
            :value="location"
            @input="location = ($event.target as HTMLInputElement).value"
            placeholder="位置位置位置位置位置"
            class="flex-1 border-none outline-none text-gray-700 placeholder-gray-400"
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

