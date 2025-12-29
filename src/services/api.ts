import { API_BASE_URL } from '../config/api'

// API 请求封装
export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const url = `${API_BASE_URL}${endpoint}`
  
  // 构建 headers：如果 options.headers 是 undefined，使用默认的 JSON headers
  // 如果 options.headers 是 null 或空对象，则不设置 Content-Type（用于 FormData）
  let headers: HeadersInit | undefined = options.headers
  
  if (headers === undefined) {
    headers = { 'Content-Type': 'application/json' }
  }
  
  const defaultOptions: RequestInit = {
    ...options,
    headers,
  }

  console.log('API请求:', {
    url,
    method: defaultOptions.method || 'GET',
    hasBody: !!defaultOptions.body,
    headers: defaultOptions.headers
  })

  return fetch(url, defaultOptions)
}

// GET 请求
export const get = async (endpoint: string, options?: RequestInit) => {
  return apiRequest(endpoint, {
    ...options,
    method: 'GET',
  })
}

// POST 请求
export const post = async (endpoint: string, data?: any, options?: RequestInit) => {
  // 如果 data 是 FormData，直接使用，否则转换为 JSON
  const body = data instanceof FormData 
    ? data 
    : data ? JSON.stringify(data) : undefined
  
  // 如果是 FormData，不设置 Content-Type，让浏览器自动设置
  // 使用 undefined 而不是空对象，这样 apiRequest 就不会添加默认的 Content-Type
  const headers: HeadersInit | undefined = data instanceof FormData
    ? undefined
    : { 'Content-Type': 'application/json' }
  
  return apiRequest(endpoint, {
    ...options,
    method: 'POST',
    headers: headers ? {
      ...headers,
      ...options?.headers,
    } : options?.headers,
    body,
  })
}

// PUT 请求
export const put = async (endpoint: string, data?: any, options?: RequestInit) => {
  return apiRequest(endpoint, {
    ...options,
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  })
}

// DELETE 请求
export const del = async (endpoint: string, options?: RequestInit) => {
  return apiRequest(endpoint, {
    ...options,
    method: 'DELETE',
  })
}

