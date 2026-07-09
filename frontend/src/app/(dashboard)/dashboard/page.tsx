'use client'
import Link from 'next/link'
import { useParties } from '@/hooks/useParties'
import { useAuthStore } from '@/store/authStore'
import { PartyCard } from '@/components/dashboard/PartyCard'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { data: parties, isLoading } = useParties()

  const greeting = user?.first_name ? `Welcome back, ${user.first_name}!` : 'Welcome back!'

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">{greeting}</h1>
          <p className="text-muted-foreground mt-1">
            {parties?.length
              ? `You have ${parties.length} part${parties.length !== 1 ? 'ies' : 'y'} planned.`
              : 'Ready to plan something amazing?'}
          </p>
        </div>
        <Link
          href="/parties/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition shadow-sm whitespace-nowrap"
        >
          + New Party
        </Link>
      </div>

      {/* Stats bar */}
      {parties && parties.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Parties', value: parties.length, icon: '🎉' },
            {
              label: 'Upcoming',
              value: parties.filter((p) => p.date && new Date(p.date) > new Date()).length,
              icon: '📅',
            },
            {
              label: 'Live Invites',
              value: parties.filter((p) => p.is_public).length,
              icon: '💌',
            },
            { label: 'Party Types', value: new Set(parties.map((p) => p.type)).size, icon: '🌈' },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-border bg-white dark:bg-card p-4 text-center"
            >
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Parties grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border overflow-hidden">
              <div className="h-24 skeleton" />
              <div className="p-4 space-y-2">
                <div className="h-4 w-3/4 skeleton rounded" />
                <div className="h-3 w-1/2 skeleton rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : parties && parties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {parties.map((party) => (
            <PartyCard key={party.id} party={party} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="text-7xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold mb-2">No parties yet!</h2>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            Create your first party to get started. It only takes a minute.
          </p>
          <Link
            href="/parties/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white font-semibold hover:opacity-90 transition shadow-md"
          >
            + Plan Your First Party
          </Link>
        </div>
      )}
    </div>
  )
}
