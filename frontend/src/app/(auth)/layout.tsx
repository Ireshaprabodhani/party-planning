import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-violet-50 via-white to-pink-50 dark:from-violet-950/30 dark:via-background dark:to-pink-950/30 p-4">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <span className="text-2xl">🎉</span>
        <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent">
          PartyPlan
        </span>
      </Link>
      {children}
    </div>
  )
}
