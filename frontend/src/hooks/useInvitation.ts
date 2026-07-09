'use client'
import api from '@/lib/api'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Party } from '@/types/party'
import type { CardConfig } from '@/components/invitation/InvitationCardPreview'

export function useSaveCard(partyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (config: CardConfig) => {
      const { data } = await api.patch(`/parties/${partyId}`, config)
      return data.party as Party
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['party', partyId] })
      qc.invalidateQueries({ queryKey: ['party-summary', partyId] })
    },
  })
}
