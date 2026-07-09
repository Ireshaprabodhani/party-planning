'use client'
import api from '@/lib/api'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Party, PartySummary } from '@/types/party'
import { useRouter } from 'next/navigation'

export function useParties() {
  return useQuery({
    queryKey: ['parties'],
    queryFn: async () => {
      const { data } = await api.get('/parties')
      return data.parties as Party[]
    },
  })
}

export function useParty(id: string) {
  return useQuery({
    queryKey: ['party', id],
    queryFn: async () => {
      const { data } = await api.get(`/parties/${id}`)
      return data.party as Party
    },
    enabled: !!id,
  })
}

export function usePartySummary(id: string) {
  return useQuery({
    queryKey: ['party-summary', id],
    queryFn: async () => {
      const { data } = await api.get(`/parties/${id}/summary`)
      return data as PartySummary
    },
    enabled: !!id,
  })
}

export function useCreateParty() {
  const qc = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async (body: Partial<Party>) => {
      const { data } = await api.post('/parties', body)
      return data.party as Party
    },
    onSuccess: (party) => {
      qc.invalidateQueries({ queryKey: ['parties'] })
      router.push(`/parties/${party.id}`)
    },
  })
}

export function useUpdateParty(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Partial<Party>) => {
      const { data } = await api.patch(`/parties/${id}`, body)
      return data.party as Party
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['party', id] })
      qc.invalidateQueries({ queryKey: ['parties'] })
    },
  })
}

export function useDeleteParty() {
  const qc = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/parties/${id}`)
      return id
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['parties'] })
      router.push('/dashboard')
    },
  })
}

export function useTogglePublish(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/parties/${id}/publish`)
      return data.party as Party
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['party', id] })
    },
  })
}
