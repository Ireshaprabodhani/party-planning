'use client'
import { useParams } from 'next/navigation'
import { useState, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getTheme } from '@/config/partyTypes'
import { formatDate } from '@/lib/utils'
import type { PartyTypeKey, CardTemplate } from '@/types/party'
import axios from 'axios'
import { InvitationCardPreview } from '@/components/invitation/InvitationCardPreview'

interface PublicParty {
  id: string
  name: string
  type: PartyTypeKey
  description: string | null
  date: string | null
  time: string | null
  venue_name: string | null
  venue_address: string | null
  cover_image_url: string | null
  theme_color_primary: string | null
  theme_color_secondary: string | null
  card_template: CardTemplate | null
  card_headline: string | null
  card_message: string | null
  card_footer_note: string | null
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'

export default function InvitePage() {
  const { token } = useParams<{ token: string }>()
  const [rsvpDone, setRsvpDone] = useState(false)
  const [rsvpStatus, setRsvpStatus] = useState<'accepted' | 'declined' | 'maybe'>('accepted')
  const [form, setForm] = useState({ name: '', dietary_notes: '', plus_one: false })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const { data, isLoading, error: fetchError } = useQuery({
    queryKey: ['invite', token],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/invite/${token}`)
      return data.party as PublicParty
    },
  })

  const fireConfetti = useCallback(async () => {
    const confetti = (await import('canvas-confetti')).default
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#7c3aed', '#ec4899', '#f59e0b', '#10b981'] })
    setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 60, origin: { x: 0 } }), 300)
    setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 60, origin: { x: 1 } }), 400)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) { setError('Please enter your name'); return }
    setSubmitting(true)
    setError('')
    try {
      await axios.post(`${API_URL}/invite/${token}/rsvp`, {
        name: form.name,
        status: rsvpStatus,
        dietary_notes: form.dietary_notes || undefined,
        plus_one: form.plus_one,
      })
      setRsvpDone(true)
      if (rsvpStatus === 'accepted') {
        fireConfetti()
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-violet-400 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (fetchError || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-5xl mb-3">🔍</div>
          <h1 className="text-2xl font-bold mb-2">Invite Not Found</h1>
          <p className="text-muted-foreground">This invite link may be invalid or expired.</p>
        </div>
      </div>
    )
  }

  const theme = getTheme(data.type)
  const gradientFrom = data.theme_color_primary ?? theme.colors.gradientFrom
  const gradientTo = data.theme_color_secondary ?? theme.colors.gradientTo

  if (rsvpDone) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: `linear-gradient(135deg, ${gradientFrom}22, ${gradientTo}22)` }}>
        <div className="text-center max-w-md">
          <div className="text-7xl mb-4 animate-bounce-slow">
            {rsvpStatus === 'accepted' ? '🎉' : rsvpStatus === 'declined' ? '😢' : '🤔'}
          </div>
          <h1 className="text-3xl font-bold mb-2">
            {rsvpStatus === 'accepted' ? "You're Coming!" : rsvpStatus === 'declined' ? "Sorry to Miss You" : "Maybe We'll See You!"}
          </h1>
          <p className="text-muted-foreground">
            {rsvpStatus === 'accepted'
              ? `We can't wait to celebrate with you at ${data.name}!`
              : `Thanks for letting us know. We'll miss you at ${data.name}.`}
          </p>
          {data.date && <p className="mt-3 text-sm font-medium">{formatDate(data.date)}</p>}
          {data.venue_name && <p className="text-sm text-muted-foreground mt-1">📍 {data.venue_name}</p>}
        </div>
      </div>
    )
  }

  const cardConfig = {
    card_template: (data.card_template ?? 'classic') as CardTemplate,
    card_headline: data.card_headline ?? `You're invited to ${data.name}!`,
    card_message: data.card_message ?? (data.description ?? ''),
    card_footer_note: data.card_footer_note ?? '',
  }

  return (
    <div className="min-h-screen" style={{ background: `linear-gradient(135deg, ${gradientFrom}15, ${gradientTo}15)` }}>
      {/* Invitation Card */}
      <div className="max-w-lg mx-auto px-4 pt-8 pb-2">
        <InvitationCardPreview
          party={data as Parameters<typeof InvitationCardPreview>[0]['party']}
          config={cardConfig}
          gradientFrom={gradientFrom}
          gradientTo={gradientTo}
          theme={theme}
        />
      </div>

      {/* Party info */}
      <div className="max-w-lg mx-auto p-6 pt-4 relative z-10">
        <div className="bg-white dark:bg-card rounded-2xl border border-border shadow-xl p-6 mb-5">
          {data.description && (
            <p className="text-muted-foreground text-sm mb-4">{data.description}</p>
          )}
          <div className="space-y-2 text-sm">
            {data.date && (
              <div className="flex items-center gap-2">
                <span>📅</span>
                <span>{formatDate(data.date)}{data.time ? ` at ${data.time}` : ''}</span>
              </div>
            )}
            {data.venue_name && (
              <div className="flex items-center gap-2">
                <span>📍</span>
                <span>{data.venue_name}</span>
              </div>
            )}
            {data.venue_address && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <span>🗺️</span>
                <span>{data.venue_address}</span>
              </div>
            )}
          </div>
        </div>

        {/* RSVP Form */}
        <div className="bg-white dark:bg-card rounded-2xl border border-border shadow-xl p-6">
          <h2 className="text-lg font-bold mb-4">RSVP</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Your Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Enter your full name"
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Will you attend?</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'accepted', label: '✅ Yes!', color: 'border-green-400 bg-green-50 dark:bg-green-900/20 text-green-700' },
                  { value: 'maybe', label: '🤔 Maybe', color: 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700' },
                  { value: 'declined', label: '❌ No', color: 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-700' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRsvpStatus(opt.value as typeof rsvpStatus)}
                    className={`py-2 rounded-lg border-2 text-sm font-medium transition ${
                      rsvpStatus === opt.value ? opt.color + ' border-2' : 'border-border hover:border-muted-foreground'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Dietary Requirements</label>
              <input
                value={form.dietary_notes}
                onChange={(e) => setForm((f) => ({ ...f, dietary_notes: e.target.value }))}
                placeholder="e.g. Vegan, Gluten-free, Nut allergy"
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="plus_one_invite"
                checked={form.plus_one}
                onChange={(e) => setForm((f) => ({ ...f, plus_one: e.target.checked }))}
                className="rounded"
              />
              <label htmlFor="plus_one_invite" className="text-sm">I am bringing a +1</label>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full text-white font-bold text-sm hover:opacity-90 transition disabled:opacity-60"
              style={{ background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }}
            >
              {submitting ? 'Submitting...' : 'Send RSVP 🎉'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
