import React, { useState, useEffect } from 'react'
import { get } from '../services/api'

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

const HotspotRanking: React.FC = () => {
  const [ranking, setRanking] = useState<HotspotItem[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRanking = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await get('/hotspot-ranking/?top_k=10')
      if (!response.ok) {
        throw new Error('获取热度排行榜失败')
      }
      const data: HotspotRankingResponse = await response.json()
      setRanking(data.ranking)
      setStatistics(data.statistics)
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
      console.error('获取热度排行榜失败:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRanking()
    // 每30秒自动刷新一次
    const interval = setInterval(fetchRanking, 30000)
    
    // 监听问题提交事件，自动刷新排行榜
    const handleIssueSubmitted = () => {
      // 延迟500ms刷新，确保后端处理完成
      setTimeout(fetchRanking, 500)
    }
    window.addEventListener('issueSubmitted', handleIssueSubmitted)
    
    return () => {
      clearInterval(interval)
      window.removeEventListener('issueSubmitted', handleIssueSubmitted)
    }
  }, [])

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

  return (
    <div className="w-full h-full flex flex-col">
      {/* 标题和刷新按钮 */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🔥</span>
          <h3 className="text-base font-semibold text-gray-800">问题热度排行</h3>
        </div>
        <button
          onClick={fetchRanking}
          disabled={loading}
          className="text-sm text-blue-600 hover:text-blue-700 disabled:text-gray-400 transition-colors"
        >
          {loading ? '刷新中...' : '刷新'}
        </button>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto p-4">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {loading && ranking.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-400">加载中...</div>
          </div>
        ) : ranking.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-400">
            <span className="text-4xl mb-2">📭</span>
            <span className="text-sm">暂无热度数据</span>
          </div>
        ) : (
          <div className="space-y-2">
            {ranking.map((item) => {
              const badge = getRankBadge(item.rank)
              const styleClass = getRankStyle(item.rank)
              
              return (
                <div
                  key={item.cluster_id}
                  className={`rounded-lg p-3 ${styleClass} border border-gray-200 hover:shadow-md transition-all cursor-pointer`}
                >
                  <div className="flex items-start gap-3">
                    {/* 排名 */}
                    <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-gray-200">
                      <span className="text-sm font-semibold text-gray-700">
                        {badge || item.rank}
                      </span>
                    </div>
                    
                    {/* 内容 */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 leading-relaxed mb-1 line-clamp-2">
                        {item.issue}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                          热度: {item.count}
                        </span>
                        {badge && (
                          <span className="text-xs text-gray-500">
                            第{item.rank}名
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* 统计信息 */}
        {statistics && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-lg font-semibold text-gray-800">
                  {statistics.total_reports}
                </div>
                <div className="text-xs text-gray-500">总上报数</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-gray-800">
                  {statistics.total_clusters}
                </div>
                <div className="text-xs text-gray-500">问题类别</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-gray-800">
                  {statistics.avg_reports_per_cluster.toFixed(1)}
                </div>
                <div className="text-xs text-gray-500">平均热度</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default HotspotRanking

