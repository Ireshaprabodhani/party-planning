'use client'
import { useState } from 'react'
import { useCreateParty } from '@/hooks/useParties'
import { PARTY_TYPE_LIST, getTheme } from '@/config/partyTypes'
import type { PartyTypeKey } from '@/types/party'
import { toast } from 'sonner'

const STEPS = ['Choose Type', 'Party Details', 'Theme & Colors', 'Review']

interface WizardData {
  type: PartyTypeKey | ''
  name: string
  description: string
  date: string
  time: string
  venue_name: string
  venue_address: string
  theme_color_primary: string
  theme_color_secondary: string
  total_budget: string
}

export default function NewPartyPage() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<WizardData>({
    type: '',
    name: '',
    description: '',
    date: '',
    time: '',
    venue_name: '',
    venue_address: '',
    theme_color_primary: '',
    theme_color_secondary: '',
    total_budget: '',
  })

  const createParty = useCreateParty()

  const set = (k: keyof WizardData) => (v: string) => setData((d) => ({ ...d, [k]: v }))

  const selectedTheme = data.type ? getTheme(data.type as PartyTypeKey) : null

  function next() {
    if (step === 0 && !data.type) { toast.error('Please select a party type'); return }
    if (step === 1 && !data.name.trim()) { toast.error('Party name is required'); return }
    setStep((s) => Math.min(s + 1, 3))
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0))
  }

  async function submit() {
    try {
      await createParty.mutateAsync({
        type: data.type as PartyTypeKey,
        name: data.name,
        description: data.description || undefined,
        date: data.date || undefined,
        time: data.time || undefined,
        venue_name: data.venue_name || undefined,
        venue_address: data.venue_address || undefined,
        theme_color_primary: data.theme_color_primary || selectedTheme?.colors.gradientFrom || undefined,
        theme_color_secondary: data.theme_color_secondary || selectedTheme?.colors.gradientTo || undefined,
        total_budget: data.total_budget ? parseFloat(data.total_budget) : undefined,
      })
      toast.success('Party created! 🎉')
    } catch {
      toast.error('Failed to create party')
    }
  }

  return (
    <div className="min-h-screen p-6 lg:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Plan a New Party</h1>
        <p className="text-muted-foreground mt-1">Let&apos;s create something amazing!</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-shrink-0">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                i < step
                  ? 'bg-green-500 text-white'
                  : i === step
                  ? 'bg-gradient-to-r from-violet-600 to-pink-500 text-white'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {i < step ? '✓' : i + 1}
            </div>
            <span
              className={`text-sm font-medium ${
                i === step ? 'text-foreground' : 'text-muted-foreground'
              }`}
            >
              {s}
            </span>
            {i < STEPS.length - 1 && <div className="w-8 h-0.5 bg-border flex-shrink-0" />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="bg-white dark:bg-card rounded-2xl border border-border p-6 shadow-sm">

        {/* Step 0: Choose type */}
        {step === 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">What type of party is this?</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {PARTY_TYPE_LIST.map((theme) => (
                <button
                  key={theme.key}
                  onClick={() => {
                    set('type')(theme.key)
                    set('theme_color_primary')(theme.colors.gradientFrom)
                    set('theme_color_secondary')(theme.colors.gradientTo)
                  }}
                  className={`relative p-4 rounded-xl border-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    data.type === theme.key
                      ? 'border-violet-500 shadow-lg'
                      : 'border-border hover:border-violet-300'
                  }`}
                >
                  {data.type === theme.key && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center text-white text-xs">
                      ✓
                    </div>
                  )}
                  <div
                    className="absolute inset-0 rounded-xl opacity-10"
                    style={{ background: theme.colors.gradient }}
                  />
                  <div className="relative">
                    <div className="text-3xl mb-2">{theme.emoji}</div>
                    <div className="text-sm font-semibold">{theme.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {theme.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Details */}
        {step === 1 && selectedTheme && (
          <div>
            <div className="flex items-center gap-3 mb-5 p-3 rounded-xl" style={{ background: `${selectedTheme.colors.gradientFrom}15` }}>
              <span className="text-3xl">{selectedTheme.emoji}</span>
              <div>
                <div className="font-semibold">{selectedTheme.label}</div>
                <div className="text-sm text-muted-foreground">{selectedTheme.description}</div>
              </div>
            </div>
            <h2 className="text-lg font-semibold mb-4">Tell us about the party</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Party Name *</label>
                <input
                  value={data.name}
                  onChange={(e) => set('name')(e.target.value)}
                  placeholder={`e.g. ${selectedTheme.emoji} ${selectedTheme.label} Party`}
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Description</label>
                <textarea
                  value={data.description}
                  onChange={(e) => set('description')(e.target.value)}
                  placeholder="A short description of the celebration..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Date</label>
                  <input
                    type="date"
                    value={data.date}
                    onChange={(e) => set('date')(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Time</label>
                  <input
                    type="time"
                    value={data.time}
                    onChange={(e) => set('time')(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Venue Name</label>
                <input
                  value={data.venue_name}
                  onChange={(e) => set('venue_name')(e.target.value)}
                  placeholder="e.g. The Grand Ballroom"
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Venue Address</label>
                <input
                  value={data.venue_address}
                  onChange={(e) => set('venue_address')(e.target.value)}
                  placeholder="Full address..."
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Theme */}
        {step === 2 && selectedTheme && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Customize your theme & budget</h2>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">Theme Colors</label>
                <div className="flex items-center gap-4">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Primary</label>
                    <input
                      type="color"
                      value={data.theme_color_primary || selectedTheme.colors.gradientFrom}
                      onChange={(e) => set('theme_color_primary')(e.target.value)}
                      className="w-12 h-10 rounded-lg border border-input cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Secondary</label>
                    <input
                      type="color"
                      value={data.theme_color_secondary || selectedTheme.colors.gradientTo}
                      onChange={(e) => set('theme_color_secondary')(e.target.value)}
                      className="w-12 h-10 rounded-lg border border-input cursor-pointer"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-muted-foreground mb-1">Preview</label>
                    <div
                      className="h-10 rounded-lg"
                      style={{
                        background: `linear-gradient(135deg, ${data.theme_color_primary || selectedTheme.colors.gradientFrom}, ${data.theme_color_secondary || selectedTheme.colors.gradientTo})`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Total Budget (optional)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                  <input
                    type="number"
                    value={data.total_budget}
                    onChange={(e) => set('total_budget')(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="w-full pl-7 pr-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              {/* Preview card */}
              <div>
                <label className="block text-sm font-medium mb-2">Preview</label>
                <div className="rounded-xl overflow-hidden border border-border">
                  <div
                    className="h-20 flex items-center justify-center text-5xl"
                    style={{
                      background: `linear-gradient(135deg, ${data.theme_color_primary || selectedTheme.colors.gradientFrom}, ${data.theme_color_secondary || selectedTheme.colors.gradientTo})`,
                    }}
                  >
                    {selectedTheme.emoji}
                  </div>
                  <div className="p-3">
                    <div className="font-bold">{data.name || 'Your Party Name'}</div>
                    <div className="text-sm text-muted-foreground">{data.date || 'Date TBD'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && selectedTheme && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Review & Create</h2>
            <div className="space-y-3 mb-6">
              {[
                { label: 'Party Type', value: `${selectedTheme.emoji} ${selectedTheme.label}` },
                { label: 'Party Name', value: data.name },
                { label: 'Description', value: data.description || '—' },
                { label: 'Date', value: data.date || 'TBD' },
                { label: 'Time', value: data.time || 'TBD' },
                { label: 'Venue', value: data.venue_name || 'TBD' },
                { label: 'Budget', value: data.total_budget ? `$${parseFloat(data.total_budget).toFixed(2)}` : 'Not set' },
              ].map((item) => (
                <div key={item.label} className="flex justify-between py-2 border-b border-border last:border-0">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-medium text-right max-w-[60%]">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button
          onClick={back}
          disabled={step === 0}
          className="px-5 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-muted transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ← Back
        </button>
        {step < 3 ? (
          <button
            onClick={next}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition"
          >
            Continue →
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={createParty.isPending}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {createParty.isPending ? 'Creating...' : '🎉 Create Party!'}
          </button>
        )}
      </div>
    </div>
  )
}
