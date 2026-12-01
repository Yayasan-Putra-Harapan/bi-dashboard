import axios from 'axios'

const TOKEN_STORAGE_KEY = 'bi_sanctum_token'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://mdm.putraharapan.my.id/api/v1'

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  }
}

let onUnauthorizedCallback: (() => void) | null = null

export function registerUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedCallback = handler
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setStoredToken(null)
      onUnauthorizedCallback?.()
    }
    return Promise.reject(error)
  }
)
