'use client'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import type { User } from '@/types/party'

export function useAuth() {
  const { user, isAuthenticated, setAuth, setUser, clearAuth } = useAuthStore()
  const router = useRouter()

  const { isLoading: meLoading } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const { data } = await api.get('/auth/me')
      setUser(data.user)
      return data.user as User
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  })

  const loginMutation = useMutation({
    mutationFn: async (creds: { email: string; password: string }) => {
      const { data } = await api.post('/auth/login', creds)
      return data as { user: User; accessToken: string; refreshToken: string }
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken)
      router.push('/dashboard')
    },
  })

  const signupMutation = useMutation({
    mutationFn: async (body: { email: string; password: string; first_name?: string; last_name?: string }) => {
      const { data } = await api.post('/auth/signup', body)
      return data as { user: User; accessToken: string; refreshToken: string }
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken)
      router.push('/dashboard')
    },
  })

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null
      await api.post('/auth/logout', { refreshToken })
    },
    onSuccess: () => {
      clearAuth()
      router.push('/')
    },
  })

  return {
    user,
    isAuthenticated,
    isLoading: meLoading,
    login: loginMutation.mutateAsync,
    loginError: loginMutation.error,
    loginPending: loginMutation.isPending,
    signup: signupMutation.mutateAsync,
    signupError: signupMutation.error,
    signupPending: signupMutation.isPending,
    logout: logoutMutation.mutate,
  }
}
