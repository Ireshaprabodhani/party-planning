'use client'
import api from '@/lib/api'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { BudgetItem } from '@/types/party'

interface BudgetData {
  items: BudgetItem[]
  summary: { total_estimated: string; total_spent: string; total_paid: string }
}

export function useBudget(partyId: string) {
  return useQuery({
    queryKey: ['budget', partyId],
    queryFn: async () => {
      const { data } = await api.get(`/parties/${partyId}/budget`)
      return data as BudgetData
    },
    enabled: !!partyId,
  })
}

export function useAddBudgetItem(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Partial<BudgetItem>) => {
      const { data } = await api.post(`/parties/${partyId}/budget`, body)
      return data.item as BudgetItem
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budget', partyId] }),
  })
}

export function useUpdateBudgetItem(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: Partial<BudgetItem> & { id: string }) => {
      const { data } = await api.patch(`/parties/${partyId}/budget/${id}`, body)
      return data.item as BudgetItem
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budget', partyId] }),
  })
}

export function useDeleteBudgetItem(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (itemId: string) => {
      await api.delete(`/parties/${partyId}/budget/${itemId}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budget', partyId] }),
  })
}
