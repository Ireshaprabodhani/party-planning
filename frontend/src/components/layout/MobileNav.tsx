'use client'
import Link from 'next/link'
import { usePathname, useParams } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

const partyNav = [
  { href: '', icon: '🎉', label: 'Overview' },
  { href: '/guests', icon: '👥', label: 'Guests' },
  { href: '/budget', icon: '💰', label: 'Budget' },
  { href: '/timeline', icon: '✅', label: 'Timeline' },
  { href: '/seating', icon: '🪑', label: 'Seating' },
  { href: '/vendors', icon: '🤝', label: 'Vendors' },
]

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { partyId } = useParams<{ partyId?: string }>()
  const { logout } = useAuth()

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-white dark:bg-card border-b border-border flex items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-xl">🎉</span>
          <span className="font-bold bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent">
            PartyPlan
          </span>
        </Link>
        <button
          onClick={() => setOpen(true)}
          className="p-2 rounded-lg hover:bg-muted transition"
          aria-label="Open menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={cn(
          'lg:hidden fixed top-0 left-0 bottom-0 z-50 w-72 bg-white dark:bg-card border-r border-border transform transition-transform duration-300',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-14 flex items-center justify-between px-4 border-b border-border">
          <span className="font-bold text-lg">Menu</span>
          <button onClick={() => setOpen(false)} className="p-2 hover:bg-muted rounded-lg">
            ✕
          </button>
        </div>
        <div className="p-3 space-y-1 overflow-y-auto">
          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              pathname === '/dashboard'
                ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-700'
                : 'text-muted-foreground hover:bg-muted'
            )}
          >
            🏠 Dashboard
          </Link>

          {partyId &&
            partyNav.map((item) => {
              const href = `/parties/${partyId}${item.href}`
              const isActive = item.href === '' ? pathname === href : pathname.startsWith(href)
              return (
                <Link
                  key={item.href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-700'
                      : 'text-muted-foreground hover:bg-muted'
                  )}
                >
                  {item.icon} {item.label}
                </Link>
              )
            })}

          <button
            onClick={() => { logout(); setOpen(false) }}
            className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted transition-colors mt-4"
          >
            🚪 Sign Out
          </button>
        </div>
      </div>
    </>
  )
}
