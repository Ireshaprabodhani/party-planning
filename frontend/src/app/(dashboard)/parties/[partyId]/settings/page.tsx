'use client'
import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useParty, useUpdateParty, useDeleteParty, useTogglePublish } from '@/hooks/useParties'
import { getTheme } from '@/config/partyTypes'
import { toast } from 'sonner'

export default function PartySettingsPage() {
  const { partyId } = useParams<{ partyId: string }>()
  const { data: party } = useParty(partyId)
  const updateParty = useUpdateParty(partyId)
  const deleteParty = useDeleteParty()
  const togglePublish = useTogglePublish(partyId)

  const [form, setForm] = useState({
    name: '',
    description: '',
    date: '',
    time: '',
    venue_name: '',
    venue_address: '',
    total_budget: '',
  })

  useEffect(() => {
    if (party) {
      setForm({
        name: party.name,
        description: party.description ?? '',
        date: party.date ?? '',
        time: party.time ?? '',
        venue_name: party.venue_name ?? '',
        venue_address: party.venue_address ?? '',
        total_budget: party.total_budget ? String(party.total_budget) : '',
      })
    }
  }, [party])

  const theme = party ? getTheme(party.type) : null

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    try {
      await updateParty.mutateAsync({
        name: form.name,
        description: form.description || undefined,
        date: form.date || undefined,
        time: form.time || undefined,
        venue_name: form.venue_name || undefined,
        venue_address: form.venue_address || undefined,
        total_budget: form.total_budget ? parseFloat(form.total_budget) : undefined,
      })
      toast.success('Party updated!')
    } catch {
      toast.error('Failed to save changes')
    }
  }

  async function handleDelete() {
    if (!confirm('Are you sure? This will permanently delete this party and all its data.')) return
    try {
      await deleteParty.mutateAsync(partyId)
    } catch {
      toast.error('Failed to delete party')
    }
  }

  async function handleTogglePublish() {
    try {
      await togglePublish.mutateAsync()
      toast.success(party?.is_public ? 'Invite page closed' : 'Invite page is now live!')
    } catch {
      toast.error('Failed to toggle publish')
    }
  }

  if (!party) return <div className="p-8 text-muted-foreground">Loading...</div>

  const inviteUrl = party.invite_token
    ? `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/invite/${party.invite_token}`
    : null

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Party Settings</h1>
        <p className="text-muted-foreground mt-1 flex items-center gap-2">
          {theme?.emoji} {party.name}
        </p>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSave} className="rounded-xl border border-border bg-white dark:bg-card p-5 space-y-4">
        <h2 className="text-base font-semibold">Party Details</h2>
        <div>
          <label className="block text-sm font-medium mb-1">Party Name *</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Time</label>
            <input type="time" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Venue Name</label>
          <input value={form.venue_name} onChange={(e) => setForm((f) => ({ ...f, venue_name: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Venue Address</label>
          <input value={form.venue_address} onChange={(e) => setForm((f) => ({ ...f, venue_address: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Total Budget</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
            <input type="number" min="0" step="0.01" value={form.total_budget} onChange={(e) => setForm((f) => ({ ...f, total_budget: e.target.value }))} placeholder="0.00" className="w-full pl-7 pr-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>
        <button type="submit" disabled={updateParty.isPending} className="px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60">
          {updateParty.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Invite link */}
      <div className="rounded-xl border border-border bg-white dark:bg-card p-5">
        <h2 className="text-base font-semibold mb-3">Public Invite Page</h2>
        <p className="text-sm text-muted-foreground mb-4">
          {party.is_public
            ? 'Your invite page is live. Share the link below with guests.'
            : 'Publish your party to get a shareable RSVP invite page.'}
        </p>
        <button
          onClick={handleTogglePublish}
          disabled={togglePublish.isPending}
          className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
            party.is_public
              ? 'border border-border hover:bg-muted'
              : 'bg-gradient-to-r from-violet-600 to-pink-500 text-white hover:opacity-90'
          }`}
        >
          {togglePublish.isPending ? '...' : party.is_public ? '🔒 Unpublish' : '🌐 Publish Invite Page'}
        </button>
        {inviteUrl && (
          <div className="mt-3 flex items-center gap-2">
            <input
              readOnly
              value={inviteUrl}
              className="flex-1 text-xs px-3 py-1.5 rounded-lg bg-muted border border-border"
            />
            <button
              onClick={() => { navigator.clipboard.writeText(inviteUrl); toast.success('Link copied!') }}
              className="px-3 py-1.5 text-xs rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition"
            >
              Copy
            </button>
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/10 p-5">
        <h2 className="text-base font-semibold text-red-700 dark:text-red-400 mb-2">Danger Zone</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Permanently delete this party and all associated data. This cannot be undone.
        </p>
        <button
          onClick={handleDelete}
          disabled={deleteParty.isPending}
          className="px-5 py-2 rounded-full bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition disabled:opacity-60"
        >
          {deleteParty.isPending ? 'Deleting...' : '🗑 Delete Party'}
        </button>
      </div>
    </div>
  )
}
