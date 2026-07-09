'use client'
import Link from 'next/link'
import { usePathname, useParams } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { cn, getInitials } from '@/lib/utils'
import { useParty } from '@/hooks/useParties'
import { getTheme } from '@/config/partyTypes'

const mainNav = [{ href: '/dashboard', icon: '🏠', label: 'Dashboard' }]

const partyNav = [
  { href: '', icon: '🎉', label: 'Overview' },
  { href: '/guests', icon: '👥', label: 'Guests' },
  { href: '/invitation', icon: '💌', label: 'Invitation' },
  { href: '/budget', icon: '💰', label: 'Budget' },
  { href: '/timeline', icon: '✅', label: 'Timeline' },
  { href: '/seating', icon: '🪑', label: 'Seating' },
  { href: '/vendors', icon: '🤝', label: 'Vendors' },
  { href: '/settings', icon: '⚙️', label: 'Settings' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { partyId } = useParams<{ partyId?: string }>()
  const { user, logout } = useAuth()
  const { data: party } = useParty(partyId ?? '')

  const theme = party ? getTheme(party.type) : null

  return (
    <aside className="w-64 h-screen flex flex-col border-r border-border bg-white dark:bg-card fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-2xl">🎉</span>
          <span className="font-bold text-lg bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent">
            PartyPlan
          </span>
        </Link>
      </div>

      {/* Main nav */}
      <div className="flex-1 overflow-y-auto py-4 space-y-1 px-3">
        {mainNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              pathname === item.href
                ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}

        {/* Party sub-nav */}
        {partyId && party && (
          <div className="mt-4">
            <div
              className="px-3 py-2 rounded-lg mb-1 border"
              style={{
                background: `linear-gradient(135deg, ${theme?.colors.gradientFrom}22, ${theme?.colors.gradientTo}22)`,
                borderColor: `${theme?.colors.gradientFrom}44`,
              }}
            >
              <div className="text-xs text-muted-foreground font-medium mb-0.5">
                {theme?.emoji} Current Party
              </div>
              <div className="text-sm font-semibold truncate">{party.name}</div>
            </div>

            {partyNav.map((item) => {
              const href = `/parties/${partyId}${item.href}`
              const isActive = item.href === '' ? pathname === href : pathname.startsWith(href)
              return (
                <Link
                  key={item.href}
                  href={href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* User area */}
      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {getInitials(user?.first_name, user?.last_name)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">
              {user?.first_name && user?.last_name
                ? `${user.first_name} ${user.last_name}`
                : user?.email}
            </div>
            <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
          </div>
        </div>
        <button
          onClick={() => logout()}
          className="w-full mt-1 text-left px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
        >
          🚪 Sign Out
        </button>
      </div>
    </aside>
  )
}
