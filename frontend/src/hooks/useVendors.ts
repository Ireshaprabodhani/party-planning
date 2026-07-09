'use client'
import api from '@/lib/api'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Vendor } from '@/types/party'

export function useVendors(partyId: string) {
  return useQuery({
    queryKey: ['vendors', partyId],
    queryFn: async () => {
      const { data } = await api.get(`/parties/${partyId}/vendors`)
      return data.vendors as Vendor[]
    },
    enabled: !!partyId,
  })
}

export function useAddVendor(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Partial<Vendor>) => {
      const { data } = await api.post(`/parties/${partyId}/vendors`, body)
      return data.vendor as Vendor
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors', partyId] }),
  })
}

export function useUpdateVendor(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: Partial<Vendor> & { id: string }) => {
      const { data } = await api.patch(`/parties/${partyId}/vendors/${id}`, body)
      return data.vendor as Vendor
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors', partyId] }),
  })
}

export function useDeleteVendor(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (vendorId: string) => {
      await api.delete(`/parties/${partyId}/vendors/${vendorId}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors', partyId] }),
  })
}
