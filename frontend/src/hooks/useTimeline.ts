'use client'
import api from '@/lib/api'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { TimelineTask } from '@/types/party'

export function useTimeline(partyId: string) {
  return useQuery({
    queryKey: ['timeline', partyId],
    queryFn: async () => {
      const { data } = await api.get(`/parties/${partyId}/timeline`)
      return data.tasks as TimelineTask[]
    },
    enabled: !!partyId,
  })
}

export function useAddTask(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Partial<TimelineTask>) => {
      const { data } = await api.post(`/parties/${partyId}/timeline`, body)
      return data.task as TimelineTask
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['timeline', partyId] }),
  })
}

export function useUpdateTask(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: Partial<TimelineTask> & { id: string }) => {
      const { data } = await api.patch(`/parties/${partyId}/timeline/${id}`, body)
      return data.task as TimelineTask
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['timeline', partyId] }),
  })
}

export function useDeleteTask(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (taskId: string) => {
      await api.delete(`/parties/${partyId}/timeline/${taskId}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['timeline', partyId] }),
  })
}

export function useGenerateChecklist(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/parties/${partyId}/timeline/generate`)
      return data.tasks as TimelineTask[]
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['timeline', partyId] }),
  })
}

export function useReorderTasks(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      await api.post(`/parties/${partyId}/timeline/reorder`, { ids })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['timeline', partyId] }),
  })
}
