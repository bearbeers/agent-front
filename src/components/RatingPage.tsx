import React, { useState, useEffect, useRef } from 'react'
import { post } from '../services/api'
import { API_ENDPOINTS, API_BASE_URL } from '../config/api'

interface RatingPageProps {
  workOrderId: string
  workOrderData?: any
  onBack?: () => void
}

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

const RatingPage: React.FC<RatingPageProps> = ({ workOrderId, workOrderData, onBack }) => {
  const [processingProcess, setProcessingProcess] = useState('')
  const [processingResult, setProcessingResult] = useState('')
  const [publicFeedback, setPublicFeedback] = useState('')
  const [loading, setLoading] = useState(false)
  const [ratingResult, setRatingResult] = useState<RatingResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // 调试：检查按钮是否正确挂载
  useEffect(() => {
    console.log('RatingPage组件已挂载')
    console.log('按钮引用:', buttonRef.current)
    if (buttonRef.current) {
      console.log('按钮元素存在，可以绑定事件')
      // 添加额外的点击监听器用于调试
      const handleClick = (e: MouseEvent) => {
        console.log('按钮原生点击事件触发', e)
      }
      buttonRef.current.addEventListener('click', handleClick)
      return () => {
        buttonRef.current?.removeEventListener('click', handleClick)
      }
    }
  }, [])

  // 格式化日期时间
  const formatDateTime = (date: string, time: string) => {
    if (!date) return ''
    const dateParts = date.split('-')
    if (dateParts.length === 3) {
      return `${dateParts[0]}年${dateParts[1]}月${dateParts[2]}日 ${time}`
    }
    return `${date} ${time}`
  }

  const handleGenerateRating = async () => {
    console.log('=== 开始生成评分 ===')
    console.log('当前状态:', { processingProcess, processingResult, publicFeedback, loading })
    
    // 验证必填项：处置过程、处置结果和群众回访
    const missingFields: string[] = []
    if (!processingProcess || processingProcess.trim() === '') {
      missingFields.push('处置过程')
    }
    if (!processingResult || processingResult.trim() === '') {
      missingFields.push('处置结果')
    }
    if (!publicFeedback || publicFeedback.trim() === '') {
      missingFields.push('群众回访')
    }
    
    if (missingFields.length > 0) {
      console.log('验证失败：未填写必要信息', missingFields)
      setError(`请填写必填项：${missingFields.join('、')}`)
      // 滚动到错误提示位置
      setTimeout(() => {
        const errorElement = document.querySelector('.error-message')
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 100)
      return
    }

    try {
      console.log('设置loading为true')
      setLoading(true)
      setError(null)

      // 构建评分内容
      const ratingContent = `处置过程：${processingProcess || '未填写'}\n处置结果：${processingResult}\n群众回访：${publicFeedback}`
      console.log('评分内容:', ratingContent)

      // 获取工单编号
      const workOrderNumber = workOrderData?.work_order_number || workOrderId || ''
      console.log('工单编号:', workOrderNumber)

      // 调用后端接口（user_content和work_order_number作为查询参数）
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
      setRatingResult(result)
      console.log('评分结果已设置到state')
    } catch (err) {
      console.error('=== 生成效能评分失败 ===')
      console.error('错误对象:', err)
      console.error('错误类型:', typeof err)
      console.error('错误详情:', err instanceof Error ? {
        name: err.name,
        message: err.message,
        stack: err.stack
      } : err)
      
      const errorMessage = err instanceof Error ? err.message : '生成评分失败'
      console.error('最终错误信息:', errorMessage)
      setError(errorMessage)
    } finally {
      console.log('设置loading为false')
      setLoading(false)
      console.log('=== 生成评分流程结束 ===')
    }
  }

  const getUrgencyBadgeStyle = (urgencyLevel?: string, category?: string) => {
    if (urgencyLevel === 'urgent' || category?.includes('紧急')) {
      return 'bg-red-50 text-red-600 border border-red-200'
    }
    if (urgencyLevel === 'quick' || category?.includes('快速')) {
      return 'bg-blue-50 text-blue-600 border border-blue-200'
    }
    return 'bg-gray-50 text-gray-600 border border-gray-200'
  }

  return (
    <div className="flex-1 flex h-full overflow-hidden bg-gray-50">
      {/* 中间列 - 工单详情和评分输入 */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8">
          {/* 工单详情头部 */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">工单编号</h2>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowDetailModal(true)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  工单详情 &gt;
                </button>
                {onBack && (
                  <button
                    onClick={onBack}
                    className="text-gray-600 hover:text-gray-700 text-sm font-medium"
                  >
                    返回
                  </button>
                )}
              </div>
            </div>

            {/* 工单标签和日期 */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {workOrderData?.category && (
                  <span className={`px-2.5 py-1 rounded text-xs font-semibold ${getUrgencyBadgeStyle(workOrderData.urgencyLevel, workOrderData.category)}`}>
                    {workOrderData.category}
                  </span>
                )}
                {workOrderData?.type && (
                  <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
                    {workOrderData.type}
                  </span>
                )}
                {workOrderData?.ticketCategory && (
                  <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
                    {workOrderData.ticketCategory}
                  </span>
                )}
                <span className="text-gray-400 text-base">🕐</span>
                {workOrderData?.priority && workOrderData.priority > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-red-500 text-base">🔥</span>
                    <span className="text-red-600 text-xs font-bold">{workOrderData.priority}</span>
                  </div>
                )}
              </div>
              <div className="text-sm text-gray-700 font-medium">
                {formatDateTime(workOrderData?.date || '', workOrderData?.time || '')}
              </div>
            </div>

            {/* 主办单位 */}
            <div className="mb-4">
              <span className="text-sm font-medium text-gray-600">主办单位: </span>
              <span className="text-sm text-gray-800">{workOrderData?.responsibleUnit || '待分配'}</span>
            </div>

            {/* 事件摘要 */}
            <div>
              <span className="text-sm font-medium text-gray-600">事件摘要: </span>
              <p className="text-sm text-gray-800 leading-relaxed mt-1">
                {workOrderData?.summary || '暂无摘要'}
              </p>
            </div>
          </div>

          {/* 评分输入区域 */}
          <div className="space-y-6">
            {/* 处置过程 */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                处置过程
                <span className="text-red-500 ml-1">*</span>
              </label>
              <textarea
                value={processingProcess}
                onChange={(e) => {
                  setProcessingProcess(e.target.value)
                  // 清除错误提示
                  if (error && processingProcess.trim() === '' && e.target.value.trim() !== '') {
                    setError(null)
                  }
                }}
                placeholder="请输入处置过程信息（必填）"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-h-[120px] resize-y ${
                  !processingProcess || processingProcess.trim() === ''
                    ? 'border-red-300 bg-red-50 placeholder-red-300'
                    : 'border-gray-300'
                }`}
              />
              {(!processingProcess || processingProcess.trim() === '') && (
                <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                  <span>⚠️</span>
                  <span>处置过程为必填项，请填写后再生成评分</span>
                </p>
              )}
            </div>

            {/* 处置结果 */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                处置结果
                <span className="text-red-500 ml-1">*</span>
              </label>
              <textarea
                value={processingResult}
                onChange={(e) => {
                  setProcessingResult(e.target.value)
                  // 清除错误提示
                  if (error && processingResult.trim() === '' && e.target.value.trim() !== '') {
                    setError(null)
                  }
                }}
                placeholder="请输入处置结果信息（必填）"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-h-[120px] resize-y ${
                  !processingResult || processingResult.trim() === ''
                    ? 'border-red-300 bg-red-50 placeholder-red-300'
                    : 'border-gray-300'
                }`}
              />
              {(!processingResult || processingResult.trim() === '') && (
                <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                  <span>⚠️</span>
                  <span>处置结果为必填项，请填写后再生成评分</span>
                </p>
              )}
            </div>

            {/* 群众回访 */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                群众回访
                <span className="text-red-500 ml-1">*</span>
              </label>
              <textarea
                value={publicFeedback}
                onChange={(e) => {
                  setPublicFeedback(e.target.value)
                  // 清除错误提示
                  if (error && publicFeedback.trim() === '' && e.target.value.trim() !== '') {
                    setError(null)
                  }
                }}
                placeholder="请输入回访信息（必填）"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-h-[120px] resize-y ${
                  !publicFeedback || publicFeedback.trim() === ''
                    ? 'border-red-300 bg-red-50 placeholder-red-300'
                    : 'border-gray-300'
                }`}
              />
              {(!publicFeedback || publicFeedback.trim() === '') && (
                <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                  <span>⚠️</span>
                  <span>群众回访为必填项，请填写后再生成评分</span>
                </p>
              )}
            </div>
          </div>

          {/* 加载状态 */}
          {loading && (
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="flex items-center justify-center gap-3">
                <div className="animate-spin text-2xl text-blue-600">⏳</div>
                <p className="text-blue-700 font-medium">正在生成效能评分，请稍候...</p>
              </div>
            </div>
          )}

          {/* 错误提示 */}
          {error && (
            <div className="error-message mt-6 bg-red-50 border-2 border-red-300 rounded-lg p-4 shadow-sm">
              <div className="flex items-start gap-2">
                <span className="text-red-500 text-lg flex-shrink-0">⚠️</span>
                <div className="flex-1">
                  <p className="text-red-700 font-semibold mb-1">无法生成评分</p>
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-red-600 flex-shrink-0"
                  aria-label="关闭提示"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 右侧列 - AI效能评分 */}
      <div className="w-96 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-800">AI效能评分</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {ratingResult ? (
            <div className="space-y-6">
              {/* 总体评分 - 100分制 */}
              <div className="text-center">
                <div className="text-8xl font-bold text-blue-600 mb-3 leading-none">
                  {Math.round(ratingResult.WorkOrderRating.OverallScore * 20)}
                </div>
                {(() => {
                  const score100 = ratingResult.WorkOrderRating.OverallScore * 20
                  let level = '待改进'
                  let description = '需要提升'
                  let color = 'text-gray-600'
                  
                  if (score100 >= 90) {
                    level = '优秀'
                    description = '表现突出'
                    color = 'text-blue-600'
                  } else if (score100 >= 80) {
                    level = '良好'
                    description = '达到要求'
                    color = 'text-green-600'
                  } else if (score100 >= 60) {
                    level = '合格'
                    description = '基本达到'
                    color = 'text-yellow-600'
                  }
                  
                  return (
                    <>
                      <div className={`text-xl font-semibold ${color} mb-2`}>{level}</div>
                      <div className="text-sm text-gray-600 mb-4">{description}</div>
                      {/* 等级标签 */}
                      <div className="flex justify-center items-center gap-2 text-xs text-gray-500">
                        <span className={score100 >= 90 ? 'font-semibold text-blue-600' : ''}>优秀</span>
                        <span className="text-gray-300">|</span>
                        <span className={score100 >= 80 && score100 < 90 ? 'font-semibold text-green-600' : ''}>良好</span>
                        <span className="text-gray-300">|</span>
                        <span className={score100 >= 60 && score100 < 80 ? 'font-semibold text-yellow-600' : ''}>合格</span>
                        <span className="text-gray-300">|</span>
                        <span className={score100 < 60 ? 'font-semibold text-gray-600' : ''}>待改进</span>
                      </div>
                    </>
                  )
                })()}
              </div>

              {/* 雷达图 */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="relative w-full" style={{ paddingBottom: '100%' }}>
                  <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full">
                    {/* 背景网格 - 4个同心圆 */}
                    {[0.25, 0.5, 0.75, 1.0].map((scale, i) => (
                      <polygon
                        key={i}
                        points="100,20 180,100 100,180 20,100"
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="0.5"
                        transform={`translate(100, 100) scale(${scale}) translate(-100, -100)`}
                      />
                    ))}
                    
                    {/* 获取维度数据 */}
                    {(() => {
                      const dimensionScore = ratingResult.WorkOrderRating.DimensionScore
                      const dimensions = [
                        { angle: -90, label: '处置时效', value: dimensionScore.ResponseTimeliness || 0 },
                        { angle: 0, label: '解决质量', value: dimensionScore.SolveQualityIssues || 0 },
                        { angle: 90, label: '群众满意度', value: dimensionScore.UserSatisfaction || 0 },
                        { angle: 180, label: '工单复杂度', value: ((dimensionScore.ComplexityCoefficient || 1) / 2) * 5 }
                      ]
                      
                      return (
                        <>
                          {/* 坐标轴和标签 */}
                          {dimensions.map(({ angle, label, value }, index) => {
                            const rad = (angle * Math.PI) / 180
                            const x = 100 + 80 * Math.cos(rad)
                            const y = 100 + 80 * Math.sin(rad)
                            const labelX = 100 + 92 * Math.cos(rad)
                            const labelY = 100 + 92 * Math.sin(rad)
                            
                            // 转换为0-1的比例（5分制）
                            const normalizedValue = value / 5
                            const pointX = 100 + 80 * normalizedValue * Math.cos(rad)
                            const pointY = 100 + 80 * normalizedValue * Math.sin(rad)
                            
                            return (
                              <g key={index}>
                                <line
                                  x1="100"
                                  y1="100"
                                  x2={x}
                                  y2={y}
                                  stroke="#d1d5db"
                                  strokeWidth="1"
                                />
                                <text
                                  x={labelX}
                                  y={labelY}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  className="text-xs fill-gray-600"
                                  fontSize="9"
                                >
                                  {label}
                                </text>
                                <circle
                                  cx={pointX}
                                  cy={pointY}
                                  r="2.5"
                                  fill="#3b82f6"
                                />
                              </g>
                            )
                          })}
                          
                          {/* 数据多边形 */}
                          <polygon
                            points={dimensions.map(({ angle, value }) => {
                              const rad = (angle * Math.PI) / 180
                              const normalizedValue = value / 5
                              const x = 100 + 80 * normalizedValue * Math.cos(rad)
                              const y = 100 + 80 * normalizedValue * Math.sin(rad)
                              return `${x},${y}`
                            }).join(' ')}
                            fill="rgba(59, 130, 246, 0.2)"
                            stroke="#3b82f6"
                            strokeWidth="2"
                          />
                        </>
                      )
                    })()}
                    
                    {/* 中心文字 */}
                    <text
                      x="100"
                      y="100"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-xs fill-gray-500"
                      fontSize="10"
                    >
                      计算中
                    </text>
                  </svg>
                </div>
              </div>

              {/* 评分总结 */}
              {ratingResult.EvaluationSummary && (
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">一、评分总结</h3>
                  <div className="space-y-2.5">
                    {(() => {
                      // 尝试按句号、逗号或分号分割
                      let points = ratingResult.EvaluationSummary.split(/[，。；]/).filter(p => p.trim())
                      if (points.length === 1) {
                        // 如果没有标点分割，尝试按逗号分割
                        const text = points[0]
                        if (text.includes('，')) {
                          points = text.split('，').filter(p => p.trim())
                        } else {
                          // 如果文本很长，尝试按语义分割（每50字一段）
                          points = [text]
                        }
                      }
                      return points.map((point, index) => (
                        <div key={index} className="text-xs text-gray-700 leading-relaxed flex items-start">
                          <span className="mr-2 text-gray-400">•</span>
                          <span>{point.trim()}</span>
                        </div>
                      ))
                    })()}
                  </div>
                </div>
              )}

              {/* 评分因子 */}
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-800 mb-3">二、评分因子</h3>
                <div className="space-y-4">
                  {/* 处置时效 */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-700">处置时效</span>
                      <span className="text-xs font-bold text-blue-600">
                        {Math.round((ratingResult.WorkOrderRating.DimensionScore.ResponseTimeliness || 0) * 20)}分
                      </span>
                    </div>
                    <div className="space-y-1.5 pl-3 border-l-2 border-gray-100">
                      <div className="text-xs text-gray-600">
                        ·响应速度: <span className="text-green-600 font-medium">+4.2分</span>
                      </div>
                      <div className="text-xs text-gray-600">
                        ·作业效率: <span className="text-red-600 font-medium">-3.8分</span>
                      </div>
                      <div className="text-xs text-gray-600">
                        ·协调效率: <span className="text-red-600 font-medium">-2.5分</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* 解决质量 */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-700">解决质量</span>
                      <span className="text-xs font-bold text-blue-600">
                        {Math.round((ratingResult.WorkOrderRating.DimensionScore.SolveQualityIssues || 0) * 20)}分
                      </span>
                    </div>
                  </div>
                  
                  {/* 群众满意度 */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-700">群众满意度</span>
                      <span className="text-xs font-bold text-blue-600">
                        {Math.round((ratingResult.WorkOrderRating.DimensionScore.UserSatisfaction || 0) * 20)}分
                      </span>
                    </div>
                  </div>
                  
                  {/* 工单复杂度 */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-700">工单复杂度</span>
                      <span className="text-xs font-bold text-blue-600">
                        {ratingResult.WorkOrderRating.DimensionScore.ComplexityCoefficient?.toFixed(1) || '1.0'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 重新生成按钮 */}
              <button
                onClick={() => {
                  setRatingResult(null)
                  setError(null)
                }}
                className="w-full px-4 py-2 rounded-lg font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors border border-blue-200 text-sm"
              >
                重新生成评分
              </button>
            </div>
          ) : (
            <div className="text-center w-full h-full flex flex-col items-center justify-center">
            {/* AI图标 */}
            <div className="relative w-32 h-32 mx-auto mb-6">
              <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white text-4xl font-bold">K</span>
              </div>
              <span className="absolute -right-2 top-1/2 transform -translate-y-1/2 text-white text-2xl">←</span>
            </div>

            {/* 介绍文本 */}
            <p className="text-base text-gray-700 mb-2 font-medium">
              你好,我是效能评分专家
            </p>
            <p className="text-sm text-gray-600 mb-8 leading-relaxed">
              我可以根据处置结果与回访信息,自动生成可视化评分并提供优化建议。
            </p>

            {/* 生成评分按钮 */}
              {(() => {
                const isFormValid = (processingProcess && processingProcess.trim() !== '') && 
                                   (processingResult && processingResult.trim() !== '') &&
                                   (publicFeedback && publicFeedback.trim() !== '')
                const isDisabled = loading || !isFormValid
                
                return (
                  <>
            <button
                      ref={buttonRef}
                      onClick={(e) => {
                        console.log('=== 按钮onClick事件触发 ===')
                        e.preventDefault()
                        e.stopPropagation()
                        console.log('事件对象:', e)
                        console.log('当前状态:', { loading, processingProcess, processingResult, publicFeedback })
                        
                        if (loading) {
                          console.log('按钮被禁用，无法点击')
                          return
                        }
                        
                        if (!isFormValid) {
                          console.log('表单验证失败，显示错误提示')
                          handleGenerateRating() // 调用验证逻辑
                          return
                        }
                        
                        console.log('调用handleGenerateRating函数')
                        try {
                          handleGenerateRating()
                        } catch (err) {
                          console.error('handleGenerateRating调用出错:', err)
                        }
                      }}
                      onMouseDown={(e) => {
                        console.log('按钮onMouseDown事件', e)
                      }}
                      disabled={isDisabled}
                      type="button"
                      style={{ 
                        pointerEvents: isDisabled ? 'none' : 'auto',
                        zIndex: 10,
                        position: 'relative'
                      }}
              className={`w-full px-6 py-3 rounded-lg font-medium text-white transition-colors ${
                        isDisabled
                          ? 'bg-gray-400 cursor-not-allowed opacity-50'
                          : 'bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow-md active:bg-blue-800 cursor-pointer'
                      }`}
                      title={!isFormValid ? '请先填写处置过程、处置结果和群众回访' : ''}
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="animate-spin">⏳</span>
                          生成中...
                        </span>
                      ) : (
                        '生成效能评分报告'
                      )}
            </button>
                    
                    {!isFormValid && !loading && (
                      <p className="mt-2 text-xs text-orange-600 text-center flex items-center justify-center gap-1">
                        <span>💡</span>
                        <span>请先填写处置过程、处置结果和群众回访后再生成评分</span>
                      </p>
                    )}
                  </>
                )
              })()}
              
              {/* 加载状态提示 */}
              {loading && (
                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-600">正在生成评分，请稍候...</p>
                </div>
              )}
          </div>
          )}
        </div>
      </div>

      {/* 工单详情模态框 */}
      {showDetailModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowDetailModal(false)
            }
          }}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* 模态框头部 */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-semibold text-gray-800">工单编号</h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {/* 模态框内容 */}
            <div className="p-6 space-y-6">
              {/* 工单状态指示器 */}
              <div className="flex items-center justify-between">
                {[
                  { label: '事件上报', completed: true },
                  { label: '生成工单', completed: true },
                  { label: '处置调度', completed: true },
                  { label: '效能评分', completed: !!ratingResult }
                ].map((step, index) => (
                  <div key={index} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                        step.completed ? 'bg-blue-600' : 'bg-gray-300'
                      }`}>
                        {step.completed ? '✓' : index + 1}
                      </div>
                      <span className="mt-2 text-xs text-gray-600">{step.label}</span>
                    </div>
                    {index < 3 && (
                      <div className={`flex-1 h-0.5 mx-2 ${
                        step.completed ? 'bg-blue-600' : 'bg-gray-300'
                      }`} />
                    )}
                  </div>
                ))}
              </div>

              {/* 工单标签 */}
              <div className="flex items-center gap-2 flex-wrap">
                {workOrderData?.category && (
                  <span className={`px-2.5 py-1 rounded text-xs font-semibold ${getUrgencyBadgeStyle(workOrderData.urgencyLevel, workOrderData.category)}`}>
                    {workOrderData.category}
                  </span>
                )}
                {workOrderData?.type && (
                  <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
                    {workOrderData.type}
                  </span>
                )}
                {workOrderData?.ticketCategory && (
                  <span className="px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-200">
                    {workOrderData.ticketCategory}
                  </span>
                )}
                {workOrderData?.priority && workOrderData.priority > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-red-500 text-base">🔥</span>
                    <span className="text-red-600 text-xs font-bold">{workOrderData.priority}</span>
                  </div>
                )}
              </div>

              {/* 事件摘要 */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-2">事件摘要</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {workOrderData?.summary || '暂无摘要'}
                </p>
              </div>

              {/* 效能评分（如果有） */}
              {ratingResult && (
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <div className="text-center mb-6">
                    <div className="text-7xl font-bold text-blue-600 mb-2">
                      {Math.round(ratingResult.WorkOrderRating.OverallScore * 20)}
                    </div>
                    <div className="flex justify-center gap-2 text-xs text-gray-500 mb-2">
                      <span className="font-semibold text-blue-600">优秀</span>
                      <span className="text-gray-300">|</span>
                      <span>良好</span>
                      <span className="text-gray-300">|</span>
                      <span>合格</span>
                      <span className="text-gray-300">|</span>
                      <span>待改进</span>
                    </div>
                    <div className="text-sm text-gray-600">表现突出</div>
                  </div>

                  {/* 雷达图 */}
                  <div className="relative w-full mb-6" style={{ paddingBottom: '100%' }}>
                    <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full">
                      {/* 背景网格 */}
                      {[0.25, 0.5, 0.75, 1.0].map((scale, i) => (
                        <polygon
                          key={i}
                          points="100,20 180,100 100,180 20,100"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="0.5"
                          transform={`translate(100, 100) scale(${scale}) translate(-100, -100)`}
                        />
                      ))}
                      
                      {/* 获取维度数据 */}
                      {(() => {
                        const dimensionScore = ratingResult.WorkOrderRating.DimensionScore
                        const dimensions = [
                          { angle: -90, label: '处置时效', value: dimensionScore.ResponseTimeliness || 0 },
                          { angle: 0, label: '解决质量', value: dimensionScore.SolveQualityIssues || 0 },
                          { angle: 90, label: '群众满意度', value: dimensionScore.UserSatisfaction || 0 },
                          { angle: 180, label: '工单复杂度', value: ((dimensionScore.ComplexityCoefficient || 1) / 2) * 5 }
                        ]
                        
                        return (
                          <>
                            {/* 坐标轴和标签 */}
                            {dimensions.map(({ angle, label, value }, index) => {
                              const rad = (angle * Math.PI) / 180
                              const x = 100 + 80 * Math.cos(rad)
                              const y = 100 + 80 * Math.sin(rad)
                              const labelX = 100 + 92 * Math.cos(rad)
                              const labelY = 100 + 92 * Math.sin(rad)
                              
                              const normalizedValue = value / 5
                              const pointX = 100 + 80 * normalizedValue * Math.cos(rad)
                              const pointY = 100 + 80 * normalizedValue * Math.sin(rad)
                              
                              return (
                                <g key={index}>
                                  <line
                                    x1="100"
                                    y1="100"
                                    x2={x}
                                    y2={y}
                                    stroke="#d1d5db"
                                    strokeWidth="1"
                                  />
                                  <text
                                    x={labelX}
                                    y={labelY}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    className="text-xs fill-gray-600"
                                    fontSize="9"
                                  >
                                    {label}
                                  </text>
                                  <circle
                                    cx={pointX}
                                    cy={pointY}
                                    r="2.5"
                                    fill="#3b82f6"
                                  />
                                </g>
                              )
                            })}
                            
                            {/* 数据多边形 */}
                            <polygon
                              points={dimensions.map(({ angle, value }) => {
                                const rad = (angle * Math.PI) / 180
                                const normalizedValue = value / 5
                                const x = 100 + 80 * normalizedValue * Math.cos(rad)
                                const y = 100 + 80 * normalizedValue * Math.sin(rad)
                                return `${x},${y}`
                              }).join(' ')}
                              fill="rgba(59, 130, 246, 0.2)"
                              stroke="#3b82f6"
                              strokeWidth="2"
                            />
                          </>
                        )
                      })()}
                      
                      {/* 中心文字 */}
                      <text
                        x="100"
                        y="100"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="text-xs fill-gray-500"
                        fontSize="10"
                      >
                        计算中
                      </text>
                    </svg>
                  </div>
                </div>
              )}

              {/* 工单信息 */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-800 mb-4">工单信息</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-gray-600">时间:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {formatDateTime(workOrderData?.date || '', workOrderData?.time || '')}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">工单编号:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.work_order_number || workOrderId || '未知'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">工单等级:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.category || '未知'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">工单类型:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.type || '未知'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">工单分类:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.ticketCategory || '未知'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">协同类型:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.collaborationType || '跨单位协同处置'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">主办单位:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.responsibleUnit || '待分配'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">协办单位:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.assistingUnit || '待分配'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-gray-600">地点:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.location || '未知'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">上报渠道:</span>
                    <span className="text-xs text-gray-800 ml-2">
                      {workOrderData?.reportingChannel || workOrderData?.channel || '热线电话/移动端'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 输入回访信息 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  输入回访信息
                </label>
                <textarea
                  value={publicFeedback}
                  onChange={(e) => setPublicFeedback(e.target.value)}
                  placeholder="请输入回访信息"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-h-[100px] resize-y"
                />
              </div>
            </div>

            {/* 模态框底部 */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RatingPage

