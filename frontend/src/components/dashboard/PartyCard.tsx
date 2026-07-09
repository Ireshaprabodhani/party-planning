'use client'
import Link from 'next/link'
import { Party } from '@/types/party'
import { getTheme } from '@/config/partyTypes'
import { formatDate, daysUntil } from '@/lib/utils'

export function PartyCard({ party }: { party: Party }) {
  const theme = getTheme(party.type)
  const days = daysUntil(party.date)

  return (
    <Link
      href={`/parties/${party.id}`}
      className="group relative rounded-2xl overflow-hidden border border-border bg-white dark:bg-card hover:shadow-xl hover:border-transparent hover:-translate-y-1 transition-all duration-300"
    >
      {/* Theme gradient header */}
      <div
        className="h-24 relative"
        style={{ background: theme.colors.gradient }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl drop-shadow-sm group-hover:scale-110 transition-transform duration-300">
            {theme.emoji}
          </span>
        </div>
        {party.is_public && (
          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-white/90 text-xs font-medium text-green-700">
            Live
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-base leading-tight line-clamp-2">{party.name}</h3>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0"
            style={{
              backgroundColor: `${theme.colors.gradientFrom}22`,
              color: theme.colors.gradientFrom,
            }}
          >
            {theme.label}
          </span>
        </div>

        <div className="text-sm text-muted-foreground">
          {party.date ? (
            <div className="flex items-center gap-1.5">
              <span>📅</span>
              <span>{formatDate(party.date)}</span>
            </div>
          ) : (
            <span className="text-xs">Date not set</span>
          )}
        </div>

        {days !== null && (
          <div
            className="mt-3 text-xs font-semibold px-2 py-1 rounded-lg text-center"
            style={{
              backgroundColor: `${theme.colors.gradientFrom}15`,
              color: theme.colors.gradientFrom,
            }}
          >
            {days > 0 ? `${days} days to go` : days === 0 ? '🎉 Today!' : `${Math.abs(days)} days ago`}
          </div>
        )}

        {party.venue_name && (
          <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
            <span>📍</span>
            <span className="truncate">{party.venue_name}</span>
          </div>
        )}
      </div>
    </Link>
  )
}
