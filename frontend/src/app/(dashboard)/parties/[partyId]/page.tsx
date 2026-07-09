'use client'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { usePartySummary } from '@/hooks/useParties'
import { getTheme } from '@/config/partyTypes'
import { formatDate, formatCurrency, daysUntil } from '@/lib/utils'

export default function PartyOverviewPage() {
  const { partyId } = useParams<{ partyId: string }>()
  const { data, isLoading } = usePartySummary(partyId)

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-xl skeleton" />
        ))}
      </div>
    )
  }

  if (!data) return <div className="p-8 text-center text-muted-foreground">Party not found</div>

  const { party, guests, budget, tasks } = data
  const theme = getTheme(party.type)
  const days = daysUntil(party.date)
  const tasksDone = Number(tasks.completed)
  const tasksTotal = Number(tasks.total)
  const taskPct = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0
  const budgetSpent = parseFloat(budget.total_spent)
  const budgetTotal = Number(party.total_budget)
  const budgetPct = budgetTotal > 0 ? Math.min(Math.round((budgetSpent / budgetTotal) * 100), 100) : 0

  const quickLinks = [
    { href: 'guests', icon: '👥', label: 'Guests', value: `${guests.accepted}/${guests.total} accepted` },
    { href: 'invitation', icon: '💌', label: 'Invitation', value: party.card_template ? `${party.card_template} template` : 'Design your card' },
    { href: 'budget', icon: '💰', label: 'Budget', value: budgetTotal > 0 ? `${budgetPct}% used` : 'Not set' },
    { href: 'timeline', icon: '✅', label: 'Timeline', value: `${tasksDone}/${tasksTotal} done` },
    { href: 'seating', icon: '🪑', label: 'Seating', value: 'Arrange tables' },
    { href: 'vendors', icon: '🤝', label: 'Vendors', value: 'Manage vendors' },
    { href: 'settings', icon: '⚙️', label: 'Settings', value: 'Edit & publish' },
  ]

  return (
    <div className="max-w-5xl mx-auto">
      {/* Hero banner */}
      <div
        className="h-40 md:h-56 relative flex items-center justify-center"
        style={{ background: theme.colors.gradient }}
      >
        <div className="text-center text-white relative z-10">
          <div className="text-6xl mb-2">{theme.emoji}</div>
          <h1 className="text-2xl md:text-3xl font-bold drop-shadow-sm">{party.name}</h1>
          <div className="text-white/80 text-sm mt-1">{theme.label}</div>
        </div>
        {party.is_public && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-green-500 text-white text-xs font-semibold">
            Live
          </div>
        )}
        <Link
          href={`/parties/${partyId}/settings`}
          className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-medium transition"
        >
          ⚙️ Edit
        </Link>
      </div>

      <div className="p-6 lg:p-8 space-y-6">
        {/* Party meta */}
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          {party.date && (
            <span className="flex items-center gap-1.5">
              📅 {formatDate(party.date)}
              {days !== null && (
                <span className={`font-medium ${days >= 0 ? 'text-violet-600' : 'text-muted-foreground'}`}>
                  ({days > 0 ? `${days} days away` : days === 0 ? 'Today!' : `${Math.abs(days)} days ago`})
                </span>
              )}
            </span>
          )}
          {party.venue_name && <span className="flex items-center gap-1.5">📍 {party.venue_name}</span>}
          {party.time && <span className="flex items-center gap-1.5">⏰ {party.time}</span>}
        </div>

        {party.description && (
          <p className="text-muted-foreground">{party.description}</p>
        )}

        {/* Progress indicators */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Guests', value: guests.total, icon: '👥', sub: `${guests.pending} pending` },
            { label: 'Accepted', value: guests.accepted, icon: '✅', sub: `${guests.declined} declined` },
            {
              label: 'Budget Used',
              value: budgetTotal > 0 ? `${budgetPct}%` : '—',
              icon: '💰',
              sub: formatCurrency(budgetSpent),
            },
            {
              label: 'Tasks Done',
              value: tasksTotal > 0 ? `${taskPct}%` : '—',
              icon: '📋',
              sub: `${tasksDone} of ${tasksTotal}`,
            },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-border bg-white dark:bg-card p-4"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">{s.label}</span>
                <span>{s.icon}</span>
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Progress bars */}
        {(tasksTotal > 0 || budgetTotal > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tasksTotal > 0 && (
              <div className="rounded-xl border border-border bg-white dark:bg-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Tasks Progress</span>
                  <span className="text-sm text-muted-foreground">{tasksDone}/{tasksTotal}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all duration-500"
                    style={{ width: `${taskPct}%` }}
                  />
                </div>
              </div>
            )}
            {budgetTotal > 0 && (
              <div className="rounded-xl border border-border bg-white dark:bg-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Budget Used</span>
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(budgetSpent)} / {formatCurrency(budgetTotal)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${budgetPct > 90 ? 'bg-red-500' : 'bg-gradient-to-r from-green-500 to-emerald-400'}`}
                    style={{ width: `${budgetPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick links */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Planning Tools</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {quickLinks.map((l) => (
              <Link
                key={l.href}
                href={`/parties/${partyId}/${l.href}`}
                className="flex items-center gap-3 p-4 rounded-xl border border-border bg-white dark:bg-card hover:border-violet-300 hover:shadow-md transition-all duration-200 group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{l.icon}</span>
                <div>
                  <div className="text-sm font-semibold">{l.label}</div>
                  <div className="text-xs text-muted-foreground">{l.value}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Invite link */}
        {party.is_public && party.invite_token && (
          <div className="rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-4">
            <div className="text-sm font-semibold text-green-800 dark:text-green-200 mb-1">
              💌 Your invite page is live!
            </div>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={`${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/invite/${party.invite_token}`}
                className="flex-1 text-xs px-3 py-1.5 rounded-lg bg-white dark:bg-card border border-border"
              />
              <button
                onClick={() =>
                  navigator.clipboard.writeText(
                    `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/invite/${party.invite_token}`
                  )
                }
                className="px-3 py-1.5 text-xs rounded-lg bg-green-600 text-white hover:bg-green-700 transition"
              >
                Copy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
