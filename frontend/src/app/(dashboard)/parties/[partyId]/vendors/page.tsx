'use client'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { useVendors, useAddVendor, useUpdateVendor, useDeleteVendor } from '@/hooks/useVendors'
import type { Vendor, VendorStatus } from '@/types/party'
import { formatCurrency, capitalize } from '@/lib/utils'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const VENDOR_CATEGORIES = ['catering', 'photography', 'videography', 'decoration', 'entertainment', 'venue', 'florist', 'cake', 'transportation', 'other']

const STATUS_COLORS: Record<VendorStatus, string> = {
  considering: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  contacted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  booked: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
}

const CATEGORY_ICONS: Record<string, string> = {
  catering: '🍽️',
  photography: '📸',
  videography: '🎥',
  decoration: '🎨',
  entertainment: '🎶',
  venue: '🏛️',
  florist: '💐',
  cake: '🎂',
  transportation: '🚗',
  other: '📦',
}

export default function VendorsPage() {
  const { partyId } = useParams<{ partyId: string }>()
  const { data: vendors, isLoading } = useVendors(partyId)
  const addVendor = useAddVendor(partyId)
  const updateVendor = useUpdateVendor(partyId)
  const deleteVendor = useDeleteVendor(partyId)

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'catering', status: 'considering', contact_name: '', email: '', phone: '', website: '', price: '', notes: '' })

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    try {
      await addVendor.mutateAsync({
        name: form.name,
        category: form.category,
        status: form.status as VendorStatus,
        contact_name: form.contact_name || undefined,
        email: form.email || undefined,
        phone: form.phone || undefined,
        website: form.website || undefined,
        price: form.price ? parseFloat(form.price) : undefined,
        notes: form.notes || undefined,
      })
      setForm({ name: '', category: 'catering', status: 'considering', contact_name: '', email: '', phone: '', website: '', price: '', notes: '' })
      setShowModal(false)
      toast.success('Vendor added!')
    } catch {
      toast.error('Failed to add vendor')
    }
  }

  const grouped = vendors?.reduce((acc, v) => {
    if (!acc[v.category]) acc[v.category] = []
    acc[v.category].push(v)
    return acc
  }, {} as Record<string, Vendor[]>) ?? {}

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Vendors</h1>
          <p className="text-muted-foreground mt-0.5">{vendors?.length ?? 0} vendors tracked</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition"
        >
          + Add Vendor
        </button>
      </div>

      {/* Status pipeline summary */}
      {vendors && vendors.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-6">
          {(['considering', 'contacted', 'booked', 'paid', 'cancelled'] as VendorStatus[]).map((s) => {
            const count = vendors.filter((v) => v.status === s).length
            return (
              <div key={s} className={cn('px-3 py-1.5 rounded-lg text-sm font-medium', STATUS_COLORS[s])}>
                {capitalize(s)}: {count}
              </div>
            )
          })}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-36 skeleton rounded-xl" />)}
        </div>
      ) : vendors?.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-5xl mb-3">🤝</div>
          <p>No vendors yet. Add your first vendor!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, categoryVendors]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                {CATEGORY_ICONS[category] ?? '📦'} {capitalize(category)} ({categoryVendors.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryVendors.map((v) => (
                  <div key={v.id} className="rounded-xl border border-border bg-white dark:bg-card p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-semibold text-sm">{v.name}</h4>
                      <select
                        value={v.status}
                        onChange={(e) => updateVendor.mutate({ id: v.id, status: e.target.value as VendorStatus })}
                        className={cn('text-xs px-2 py-0.5 rounded-full font-medium border-0 cursor-pointer', STATUS_COLORS[v.status as VendorStatus])}
                      >
                        <option value="considering">Considering</option>
                        <option value="contacted">Contacted</option>
                        <option value="booked">Booked</option>
                        <option value="paid">Paid</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    {v.contact_name && <p className="text-xs text-muted-foreground">👤 {v.contact_name}</p>}
                    {v.email && <p className="text-xs text-muted-foreground">📧 {v.email}</p>}
                    {v.phone && <p className="text-xs text-muted-foreground">📞 {v.phone}</p>}
                    {v.price !== null && (
                      <p className="text-xs font-semibold text-violet-600 mt-1">💰 {formatCurrency(v.price)}</p>
                    )}
                    <div className="flex justify-end mt-2">
                      <button
                        onClick={() => { if (confirm('Delete vendor?')) deleteVendor.mutate(v.id) }}
                        className="text-xs text-muted-foreground hover:text-destructive transition"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Vendor Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-card rounded-2xl border border-border shadow-xl w-full max-w-lg p-6 animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Add Vendor</h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Vendor Name *</label>
                  <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Rose Garden Catering" className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {VENDOR_CATEGORIES.map((c) => <option key={c} value={c}>{capitalize(c)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    <option value="considering">Considering</option>
                    <option value="contacted">Contacted</option>
                    <option value="booked">Booked</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
                <div><label className="block text-sm font-medium mb-1">Contact Name</label><input value={form.contact_name} onChange={(e) => setForm((f) => ({ ...f, contact_name: e.target.value }))} placeholder="John Smith" className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
                <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="vendor@example.com" className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
                <div><label className="block text-sm font-medium mb-1">Phone</label><input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+1 (555) 000-0000" className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
                <div>
                  <label className="block text-sm font-medium mb-1">Price</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} placeholder="0.00" className="w-full pl-7 pr-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <div className="col-span-2"><label className="block text-sm font-medium mb-1">Notes</label><input value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Any important notes..." className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition">Cancel</button>
                <button type="submit" disabled={addVendor.isPending} className="flex-1 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60">
                  {addVendor.isPending ? 'Adding...' : 'Add Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
