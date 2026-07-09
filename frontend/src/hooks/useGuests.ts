'use client'
import api from '@/lib/api'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Guest } from '@/types/party'

export function useGuests(partyId: string) {
  return useQuery({
    queryKey: ['guests', partyId],
    queryFn: async () => {
      const { data } = await api.get(`/parties/${partyId}/guests`)
      return data.guests as Guest[]
    },
    enabled: !!partyId,
  })
}

export function useAddGuest(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Partial<Guest>) => {
      const { data } = await api.post(`/parties/${partyId}/guests`, body)
      return data.guest as Guest
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', partyId] }),
  })
}

export function useUpdateGuest(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: Partial<Guest> & { id: string }) => {
      const { data } = await api.patch(`/parties/${partyId}/guests/${id}`, body)
      return data.guest as Guest
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', partyId] }),
  })
}

export function useDeleteGuest(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (guestId: string) => {
      await api.delete(`/parties/${partyId}/guests/${guestId}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', partyId] }),
  })
}

export function useSendInvite(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (guestId: string) => {
      await api.post(`/parties/${partyId}/guests/${guestId}/invite`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', partyId] }),
  })
}

export function useSendAllInvites(partyId: string) {
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/parties/${partyId}/guests/invite-all`)
      return data as { sent: number }
    },
  })
}

export function useBulkAddGuests(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (guests: Array<{ name: string; email?: string; phone?: string }>) => {
      const { data } = await api.post(`/parties/${partyId}/guests/bulk`, { guests })
      return data as { inserted: number }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', partyId] }),
  })
}
