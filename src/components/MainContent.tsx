import React, { useState, useEffect } from 'react'
import { post } from '../services/api'
import { API_ENDPOINTS } from '../config/api'

interface MainContentProps {
  content?: string
  onContentChange?: (content: string) => void
}

interface UploadedFile {
  file: File
  name: string
  status: 'uploading' | 'transcribing' | 'completed' | 'error'
  transcript?: string
  duration?: string
}

const MainContent: React.FC<MainContentProps> = ({ content: externalContent, onContentChange }) => {
  const [content, setContent] = useState(externalContent || '')
  const [location, setLocation] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [uploading, setUploading] = useState(false)

  // 当外部content变化时，更新内部content并发送事件
  useEffect(() => {
    if (externalContent !== undefined && externalContent !== content) {
      setContent(externalContent)
      // 发送自定义事件，供AIPanel监听
      window.dispatchEvent(new CustomEvent('contentUpdate', { detail: { content: externalContent } }))
    }
  }, [externalContent])

  // 当content变化时，通知父组件和AIPanel（通过事件）
  const handleContentChange = (newContent: string) => {
    setContent(newContent)
    if (onContentChange) {
      onContentChange(newContent)
    }
    // 发送自定义事件，供AIPanel监听
    window.dispatchEvent(new CustomEvent('contentUpdate', { detail: { content: newContent } }))
  }

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return

    setUploading(true)
    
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
      setUploadedFiles(prev => [...prev, uploadedFile])

      try {
        // 如果是音频文件，进行转写
        if (file.type.startsWith('audio/') || file.type.startsWith('video/')) {
          // 更新状态为转写中
          setUploadedFiles(prev => prev.map(f => 
            f.file === file ? { ...f, status: 'transcribing' } : f
          ))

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
          setUploadedFiles(prev => prev.map(f => 
            f.file === file ? { 
              ...f, 
              status: 'completed', 
              transcript,
              duration: data.duration || ''
            } : f
          ))

          // 将转写结果添加到内容中
          if (transcript) {
            const newContent = content ? `${content}\n${transcript}` : transcript
            handleContentChange(newContent)
          }
        }
      } catch (error) {
        console.error('文件转写失败:', error)
        // 更新状态为错误
        setUploadedFiles(prev => prev.map(f => 
          f.file === file ? { ...f, status: 'error' } : f
        ))
      }
    }

    setUploading(false)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileUpload(e.target.files)
    // 清空input，允许重复上传同一文件
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    handleFileUpload(e.dataTransfer.files)
  }

  const handleRemoveFile = (file: File) => {
    setUploadedFiles(prev => prev.filter(f => f.file !== file))
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* 上传文件区域 */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm relative">
          <div className="absolute top-4 right-4">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center cursor-pointer hover:bg-purple-200 transition-colors">
              <span className="text-purple-600 text-lg">📁</span>
            </div>
          </div>
          <h2 className="text-lg font-semibold text-gray-800 mb-1">
            上传文件
          </h2>
          <p className="text-sm text-gray-500 mb-4">语音、图片、视频文件</p>
          <div
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
              uploading 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              type="file"
              id="file-upload"
              className="hidden"
              multiple
              accept="audio/*,image/*,video/*"
              onChange={handleFileInputChange}
              disabled={uploading}
            />
            <label htmlFor="file-upload" className="cursor-pointer block">
              <div className="flex flex-col items-center gap-3">
                <div className="text-5xl text-gray-400 font-light">↑</div>
                <span className="text-gray-600 font-medium text-base">
                  {uploading ? '处理中...' : '上传文件'}
                </span>
              </div>
            </label>
          </div>

          {/* 已上传文件列表 */}
          {uploadedFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              {uploadedFiles.map((uploadedFile, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700 truncate">
                        {uploadedFile.name}
                      </span>
                      {uploadedFile.status === 'uploading' && (
                        <span className="text-xs text-blue-600">上传中...</span>
                      )}
                      {uploadedFile.status === 'transcribing' && (
                        <span className="text-xs text-yellow-600">转写中...</span>
                      )}
                      {uploadedFile.status === 'completed' && (
                        <span className="text-xs text-green-600 flex items-center gap-1">
                          <span>✓</span>
                          {uploadedFile.duration && `转写完成 ${uploadedFile.duration}`}
                          {!uploadedFile.duration && '转写完成'}
                        </span>
                      )}
                      {uploadedFile.status === 'error' && (
                        <span className="text-xs text-red-600">转写失败</span>
                      )}
                    </div>
                    {uploadedFile.transcript && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {uploadedFile.transcript}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveFile(uploadedFile.file)}
                    className="ml-2 text-gray-400 hover:text-red-500 transition-colors"
                    title="移除文件"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 诉求内容区域 */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm relative">
          <div className="absolute top-4 right-4">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center cursor-pointer hover:bg-blue-200 transition-colors">
              <span className="text-blue-600 text-lg">☰</span>
            </div>
          </div>
          <h2 className="text-lg font-semibold text-gray-800 mb-1">
            诉求内容
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            可上传文件转写为文字
          </p>
          <textarea
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder="输入热线诉求内容,也可以上传文件转写为文字~"
            className="w-full h-64 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-700 placeholder-gray-400"
          />
        </div>

        {/* 位置选择区域 */}
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-xl">📍</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="位置位置位置位置位置"
              className="flex-1 border-none outline-none text-gray-700 placeholder-gray-400"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainContent
