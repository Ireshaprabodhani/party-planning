'use client'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { useBudget, useAddBudgetItem, useUpdateBudgetItem, useDeleteBudgetItem } from '@/hooks/useBudget'
import { useParty } from '@/hooks/useParties'
import { formatCurrency, capitalize } from '@/lib/utils'
import { toast } from 'sonner'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const CATEGORIES = ['venue', 'catering', 'decoration', 'entertainment', 'photography', 'attire', 'invitations', 'transportation', 'accommodation', 'other']

const CATEGORY_COLORS: Record<string, string> = {
  venue: '#7c3aed',
  catering: '#ec4899',
  decoration: '#f59e0b',
  entertainment: '#10b981',
  photography: '#3b82f6',
  attire: '#ef4444',
  invitations: '#8b5cf6',
  transportation: '#06b6d4',
  accommodation: '#84cc16',
  other: '#94a3b8',
}

export default function BudgetPage() {
  const { partyId } = useParams<{ partyId: string }>()
  const { data: budgetData, isLoading } = useBudget(partyId)
  const { data: party } = useParty(partyId)
  const addItem = useAddBudgetItem(partyId)
  const updateItem = useUpdateBudgetItem(partyId)
  const deleteItem = useDeleteBudgetItem(partyId)

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'catering', estimated: '', actual: '', notes: '' })

  const items = budgetData?.items ?? []
  const summary = budgetData?.summary
  const totalBudget = Number(party?.total_budget ?? 0)
  const totalSpent = parseFloat(summary?.total_spent ?? '0')
  const totalEstimated = parseFloat(summary?.total_estimated ?? '0')
  const budgetPct = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0

  // Chart data
  const chartData = CATEGORIES
    .map((cat) => ({
      name: capitalize(cat),
      value: items
        .filter((i) => i.category === cat)
        .reduce((sum, i) => sum + parseFloat(String(i.estimated)), 0),
    }))
    .filter((d) => d.value > 0)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    try {
      await addItem.mutateAsync({
        name: form.name,
        category: form.category,
        estimated: parseFloat(form.estimated),
        actual: form.actual ? parseFloat(form.actual) : undefined,
        notes: form.notes || undefined,
      })
      setForm({ name: '', category: 'catering', estimated: '', actual: '', notes: '' })
      setShowModal(false)
      toast.success('Expense added!')
    } catch {
      toast.error('Failed to add expense')
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Budget Tracker</h1>
          <p className="text-muted-foreground mt-0.5">
            {totalBudget > 0 ? `${formatCurrency(totalBudget)} total budget` : 'No budget set'}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition"
        >
          + Add Expense
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Budget', value: formatCurrency(totalBudget), icon: '💼', color: 'text-violet-600' },
          { label: 'Total Estimated', value: formatCurrency(totalEstimated), icon: '📋', color: 'text-blue-600' },
          { label: 'Total Spent', value: formatCurrency(totalSpent), icon: '💸', color: totalSpent > totalBudget && totalBudget > 0 ? 'text-red-600' : 'text-green-600' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-white dark:bg-card p-4">
            <div className="text-sm text-muted-foreground mb-1">{s.icon} {s.label}</div>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Budget progress */}
      {totalBudget > 0 && (
        <div className="rounded-xl border border-border bg-white dark:bg-card p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Budget Used</span>
            <span className={`text-sm font-bold ${budgetPct > 90 ? 'text-red-600' : 'text-green-600'}`}>{budgetPct}%</span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${budgetPct > 100 ? 'bg-red-500' : budgetPct > 80 ? 'bg-orange-400' : 'bg-gradient-to-r from-green-400 to-emerald-500'}`}
              style={{ width: `${Math.min(budgetPct, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1.5">
            <span>{formatCurrency(totalSpent)} spent</span>
            <span>{formatCurrency(Math.max(totalBudget - totalSpent, 0))} remaining</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        {chartData.length > 0 && (
          <div className="lg:col-span-1 rounded-xl border border-border bg-white dark:bg-card p-4">
            <h3 className="text-sm font-semibold mb-3">Spending by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={CATEGORY_COLORS[entry.name.toLowerCase()] ?? '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v ?? 0))} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Expense list */}
        <div className={chartData.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <div key={i} className="h-14 skeleton rounded-xl" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <div className="text-5xl mb-3">💰</div>
              <p>No expenses yet. Add your first expense!</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-card rounded-xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Item</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Category</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">Estimated</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Actual</th>
                    <th className="text-center px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Paid</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={item.id} className={`border-b border-border last:border-0 ${i % 2 === 1 ? 'bg-muted/20' : ''}`}>
                      <td className="px-4 py-3 font-medium">{item.name}</td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium text-white"
                          style={{ backgroundColor: CATEGORY_COLORS[item.category] ?? '#94a3b8' }}
                        >
                          {capitalize(item.category)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">{formatCurrency(item.estimated)}</td>
                      <td className="px-4 py-3 text-right hidden md:table-cell">
                        {item.actual !== null ? formatCurrency(item.actual) : '—'}
                      </td>
                      <td className="px-4 py-3 text-center hidden md:table-cell">
                        <input
                          type="checkbox"
                          checked={item.is_paid}
                          onChange={(e) => updateItem.mutate({ id: item.id, is_paid: e.target.checked })}
                          className="rounded"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => { if (confirm('Delete this expense?')) deleteItem.mutate(item.id) }}
                          className="text-xs px-2 py-1 rounded-lg text-destructive hover:bg-destructive/10 transition"
                        >
                          🗑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-card rounded-2xl border border-border shadow-xl w-full max-w-md p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Add Expense</h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Wedding Venue Deposit"
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{capitalize(c)}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Estimated *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.estimated}
                      onChange={(e) => setForm((f) => ({ ...f, estimated: e.target.value }))}
                      placeholder="0.00"
                      className="w-full pl-7 pr-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Actual</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.actual}
                      onChange={(e) => setForm((f) => ({ ...f, actual: e.target.value }))}
                      placeholder="0.00"
                      className="w-full pl-7 pr-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Optional notes..."
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition">Cancel</button>
                <button type="submit" disabled={addItem.isPending} className="flex-1 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60">
                  {addItem.isPending ? 'Adding...' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
