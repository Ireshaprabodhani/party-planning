'use client'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { useGuests, useAddGuest, useUpdateGuest, useDeleteGuest, useSendInvite, useSendAllInvites } from '@/hooks/useGuests'
import type { Guest, RsvpStatus } from '@/types/party'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'


export default function GuestsPage() {
  const { partyId } = useParams<{ partyId: string }>()
  const { data: guests, isLoading } = useGuests(partyId)
  const addGuest = useAddGuest(partyId)
  const updateGuest = useUpdateGuest(partyId)
  const deleteGuest = useDeleteGuest(partyId)
  const sendInvite = useSendInvite(partyId)
  const sendAll = useSendAllInvites(partyId)

  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState<'all' | RsvpStatus>('all')
  const [form, setForm] = useState({ name: '', email: '', phone: '', dietary_notes: '', plus_one: false })

  const filtered = guests?.filter((g) => filter === 'all' || g.rsvp_status === filter) ?? []

  const stats = {
    total: guests?.length ?? 0,
    accepted: guests?.filter((g) => g.rsvp_status === 'accepted').length ?? 0,
    declined: guests?.filter((g) => g.rsvp_status === 'declined').length ?? 0,
    pending: guests?.filter((g) => g.rsvp_status === 'pending').length ?? 0,
    maybe: guests?.filter((g) => g.rsvp_status === 'maybe').length ?? 0,
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    try {
      await addGuest.mutateAsync(form)
      setForm({ name: '', email: '', phone: '', dietary_notes: '', plus_one: false })
      setShowModal(false)
      toast.success('Guest added!')
    } catch {
      toast.error('Failed to add guest')
    }
  }

  async function handleSendAll() {
    try {
      const { sent } = await sendAll.mutateAsync()
      toast.success(`Invites sent to ${sent} guest${sent !== 1 ? 's' : ''}`)
    } catch {
      toast.error('Failed to send invites')
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Guest List</h1>
          <p className="text-muted-foreground mt-0.5">{stats.total} total guests</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSendAll}
            disabled={sendAll.isPending}
            className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition disabled:opacity-60"
          >
            {sendAll.isPending ? 'Sending...' : '📧 Send All Invites'}
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition"
          >
            + Add Guest
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {(['all', 'accepted', 'declined', 'pending', 'maybe'] as const).slice(0, 4).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              'py-2 rounded-xl border text-center transition-all',
              filter === s
                ? 'border-violet-400 bg-violet-50 dark:bg-violet-900/20'
                : 'border-border bg-white dark:bg-card hover:border-violet-300'
            )}
          >
            <div className="text-lg font-bold">{s === 'all' ? stats.total : stats[s]}</div>
            <div className="text-xs text-muted-foreground capitalize">{s}</div>
          </button>
        ))}
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 skeleton rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-5xl mb-3">👥</div>
          <p>No guests yet. Add your first guest!</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-card rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Name</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Email</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">RSVP</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">+1</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((guest: Guest, i: number) => (
                <tr key={guest.id} className={cn('border-b border-border last:border-0', i % 2 === 1 && 'bg-muted/20')}>
                  <td className="px-4 py-3 font-medium">{guest.name}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                    {guest.email ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={guest.rsvp_status}
                      onChange={(e) =>
                        updateGuest.mutate({ id: guest.id, rsvp_status: e.target.value as RsvpStatus })
                      }
                      className="text-xs px-2 py-0.5 rounded-full border border-border bg-background"
                    >
                      <option value="pending">Pending</option>
                      <option value="accepted">Accepted</option>
                      <option value="declined">Declined</option>
                      <option value="maybe">Maybe</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-center hidden md:table-cell">
                    {guest.plus_one ? '✓' : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      {guest.email && !guest.invite_sent_at && (
                        <button
                          onClick={() => sendInvite.mutate(guest.id)}
                          className="text-xs px-2 py-1 rounded-lg bg-violet-50 dark:bg-violet-900/20 text-violet-700 hover:bg-violet-100 transition"
                          title="Send invite"
                        >
                          📧
                        </button>
                      )}
                      {guest.invite_sent_at && (
                        <span className="text-xs text-green-600" title="Invite sent">✓ Sent</span>
                      )}
                      <button
                        onClick={() => {
                          if (confirm('Remove this guest?')) {
                            deleteGuest.mutate(guest.id)
                          }
                        }}
                        className="text-xs px-2 py-1 rounded-lg text-destructive hover:bg-destructive/10 transition"
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Guest Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-card rounded-2xl border border-border shadow-xl w-full max-w-md p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Add Guest</h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Full name"
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="guest@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Dietary Notes</label>
                <input
                  value={form.dietary_notes}
                  onChange={(e) => setForm((f) => ({ ...f, dietary_notes: e.target.value }))}
                  placeholder="e.g. Vegan, Gluten-free"
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="plus_one"
                  checked={form.plus_one}
                  onChange={(e) => setForm((f) => ({ ...f, plus_one: e.target.checked }))}
                  className="rounded"
                />
                <label htmlFor="plus_one" className="text-sm">Has a +1</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addGuest.isPending}
                  className="flex-1 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
                >
                  {addGuest.isPending ? 'Adding...' : 'Add Guest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
