import { apiClient } from './client'
import type { AuthUser } from '@/types/mdm'

interface LoginResponse {
  status: string
  message: string
  data: {
    token: string
    token_type: string
    user: AuthUser
  }
}

interface MeResponse {
  status: string
  data: AuthUser
}

export async function loginApi(
  login: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const response = await apiClient.post<LoginResponse>('/auth/login', {
    login,
    password,
    device_name: 'bi_dashboard_spa',
  })
  return {
    token: response.data.data.token,
    user: response.data.data.user,
  }
}

export async function fetchMeApi(): Promise<AuthUser> {
  const response = await apiClient.get<MeResponse>('/auth/me')
  return response.data.data
}

export async function logoutApi(): Promise<void> {
  await apiClient.post('/auth/logout')
}
