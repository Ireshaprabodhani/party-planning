'use client'
import { useParams } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { useParty } from '@/hooks/useParties'
import { useSaveCard } from '@/hooks/useInvitation'
import { getTheme } from '@/config/partyTypes'
import { toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  InvitationCardPreview,
  type CardConfig,
} from '@/components/invitation/InvitationCardPreview'
import { CardTemplateSelector } from '@/components/invitation/CardTemplateSelector'
import { CardTextEditor } from '@/components/invitation/CardTextEditor'
import { SharePanel } from '@/components/invitation/SharePanel'
import type { CardTemplate } from '@/types/party'

export default function InvitationPage() {
  const { partyId } = useParams<{ partyId: string }>()
  const { data: party, isLoading } = useParty(partyId)
  const saveCard = useSaveCard(partyId)
  const cardRef = useRef<HTMLDivElement>(null)

  const [config, setConfig] = useState<CardConfig>({
    card_template: 'classic',
    card_headline: '',
    card_message: '',
    card_footer_note: '',
  })
  const [saving, setSaving] = useState(false)

  // Hydrate from saved party data once loaded
  useEffect(() => {
    if (party) {
      setConfig({
        card_template: (party.card_template as CardTemplate) ?? 'classic',
        card_headline: party.card_headline ?? `You're invited to ${party.name}!`,
        card_message: party.card_message ?? (party.description ?? ''),
        card_footer_note: party.card_footer_note ?? '',
      })
    }
  }, [party])

  async function handleSave() {
    setSaving(true)
    try {
      await saveCard.mutateAsync(config)
      toast.success('Invitation card saved!')
    } catch {
      toast.error('Failed to save card')
    } finally {
      setSaving(false)
    }
  }

  async function handleDownload() {
    if (!cardRef.current || !party) return
    try {
      const html2canvas = (await import('html2canvas')).default
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: null,
        logging: false,
      })
      const link = document.createElement('a')
      link.download = `${party.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-invitation.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      toast.success('Card downloaded!')
    } catch {
      toast.error('Download failed. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-xl skeleton" />
        ))}
      </div>
    )
  }

  if (!party) {
    return <div className="p-8 text-center text-muted-foreground">Party not found</div>
  }

  const theme = getTheme(party.type)
  const gradientFrom = party.theme_color_primary ?? theme.colors.gradientFrom
  const gradientTo = party.theme_color_secondary ?? theme.colors.gradientTo
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const inviteUrl = party.invite_token ? `${appUrl}/invite/${party.invite_token}` : null

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Invitation Card</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Design a digital card to share with your guests
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition"
          >
            ⬇️ Download PNG
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {saving ? 'Saving...' : '💾 Save Card'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Left: Tabbed editor */}
        <div className="space-y-5">
          <Tabs defaultValue="template">
            <TabsList className="w-full">
              <TabsTrigger value="template" className="flex-1">
                Template
              </TabsTrigger>
              <TabsTrigger value="text" className="flex-1">
                Text
              </TabsTrigger>
              <TabsTrigger value="share" className="flex-1">
                Share
              </TabsTrigger>
            </TabsList>

            <TabsContent value="template" className="mt-4">
              <CardTemplateSelector
                selected={config.card_template}
                onSelect={(t) => setConfig((c) => ({ ...c, card_template: t }))}
                gradientFrom={gradientFrom}
                gradientTo={gradientTo}
              />
            </TabsContent>

            <TabsContent value="text" className="mt-4">
              <CardTextEditor config={config} onChange={setConfig} />
            </TabsContent>

            <TabsContent value="share" className="mt-4">
              <SharePanel
                inviteUrl={inviteUrl}
                isPublic={party.is_public}
                partyId={partyId}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Live preview */}
        <div className="xl:sticky xl:top-6 xl:self-start">
          <p className="text-xs text-muted-foreground text-center mb-3 uppercase tracking-wide font-medium">
            Live Preview
          </p>
          <InvitationCardPreview
            ref={cardRef}
            party={party}
            config={config}
            gradientFrom={gradientFrom}
            gradientTo={gradientTo}
            theme={theme}
          />
        </div>
      </div>
    </div>
  )
}
