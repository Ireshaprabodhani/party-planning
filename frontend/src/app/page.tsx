import Link from 'next/link'
import { PARTY_TYPE_LIST } from '@/config/partyTypes'

const features = [
  {
    icon: '👥',
    title: 'Guest Management',
    desc: 'Add guests, track RSVPs in real time, and send email invitations with one click.',
  },
  {
    icon: '💰',
    title: 'Budget Tracker',
    desc: 'Set your budget, log expenses by category, and visualize spending with beautiful charts.',
  },
  {
    icon: '✅',
    title: 'Smart Timeline',
    desc: 'Auto-generated checklists tailored to your party type so nothing gets missed.',
  },
  {
    icon: '🪑',
    title: 'Seating Chart',
    desc: 'Drag-and-drop seating arrangements. Assign guests to tables visually.',
  },
  {
    icon: '🤝',
    title: 'Vendor Management',
    desc: 'Track caterers, photographers, florists and more with a clear status pipeline.',
  },
  {
    icon: '💌',
    title: 'Digital Invites',
    desc: 'Beautiful public RSVP pages themed to your party. Share a link, collect responses instantly.',
  },
]

const testimonials = [
  {
    quote:
      'PartyPlan made planning my wedding feel effortless. The seating chart feature alone saved us hours!',
    name: 'Sarah & James',
    role: 'Wedding — June 2025',
    emoji: '💍',
  },
  {
    quote:
      "I used it for my daughter's 5th birthday. The confetti animation when guests RSVP'd was adorable!",
    name: 'Emily Chen',
    role: 'Birthday Party',
    emoji: '🎂',
  },
  {
    quote: 'The budget tracker kept us from going over. We could see exactly where every dollar went.',
    name: 'Marcus Williams',
    role: 'Graduation Party',
    emoji: '🎓',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🎉</span>
            <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent">
              PartyPlan
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition shadow-sm"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-violet-100 dark:bg-violet-900/20 blur-3xl opacity-70 animate-pulse-soft" />
          <div
            className="absolute -bottom-20 -left-40 w-80 h-80 rounded-full bg-pink-100 dark:bg-pink-900/20 blur-3xl opacity-70 animate-pulse-soft"
            style={{ animationDelay: '1s' }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-yellow-100 dark:bg-yellow-900/10 blur-3xl opacity-50 animate-pulse-soft"
            style={{ animationDelay: '2s' }}
          />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 dark:bg-violet-900/30 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-sm font-medium mb-6">
            <span>✨</span> The smarter way to plan parties
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            Plan Smart,{' '}
            <span className="bg-gradient-to-r from-violet-600 via-pink-500 to-orange-400 bg-clip-text text-transparent">
              Celebrate
            </span>
            <br />
            <span className="bg-gradient-to-r from-orange-400 via-pink-500 to-violet-600 bg-clip-text text-transparent">
              Beautifully
            </span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            From intimate birthdays to grand weddings — plan every detail, manage guests, track
            budgets, and send beautiful invitations all in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="px-8 py-4 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-base font-semibold hover:opacity-90 transition shadow-lg"
            >
              Start Planning Free →
            </Link>
            <Link
              href="/login"
              className="px-8 py-4 rounded-full border-2 border-border text-foreground text-base font-semibold hover:border-violet-400 hover:text-violet-600 transition"
            >
              Sign In
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-10">
            {PARTY_TYPE_LIST.map((t) => (
              <span
                key={t.key}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-card border border-border text-sm font-medium shadow-sm"
              >
                {t.emoji} {t.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-10 border-y border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: '10,000+', label: 'Parties Planned' },
            { value: '500K+', label: 'Guests Managed' },
            { value: '7', label: 'Party Types' },
            { value: '100%', label: 'Free to Start' },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent">
                {s.value}
              </div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Party Types */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Every Party, Perfectly Planned</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Each party type comes with a unique theme, color palette, and smart checklist tailored
              to that celebration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {PARTY_TYPE_LIST.map((theme) => (
              <div
                key={theme.key}
                className="group relative rounded-2xl overflow-hidden border border-border hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer bg-white dark:bg-card"
              >
                <div
                  className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity"
                  style={{ background: theme.colors.gradient }}
                />
                <div className="relative p-6">
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                    {theme.emoji}
                  </div>
                  <h3 className="text-lg font-bold mb-1">{theme.label}</h3>
                  <p className="text-sm text-muted-foreground">{theme.description}</p>
                  <div className="mt-4 flex gap-1.5">
                    <span
                      className="w-4 h-4 rounded-full border border-white/50 shadow-sm"
                      style={{ backgroundColor: theme.colors.gradientFrom }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-white/50 shadow-sm"
                      style={{ backgroundColor: theme.colors.gradientTo }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              All the tools to take your party from idea to celebration — in one beautiful app.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="p-6 rounded-2xl bg-white dark:bg-card border border-border hover:shadow-lg hover:border-violet-200 dark:hover:border-violet-800 transition-all duration-300 group"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4">Loved by Party Planners</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="p-6 rounded-2xl bg-white dark:bg-card border border-border hover:shadow-lg transition-shadow"
              >
                <div className="text-3xl mb-4">{t.emoji}</div>
                <p className="text-sm leading-relaxed text-muted-foreground mb-4 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <div className="font-semibold text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600 to-pink-500" />
        <div className="absolute inset-0 opacity-10">
          {['🎉', '🎈', '🎂', '💍', '🎓', '🍼', '🎀', '🎊'].map((e, i) => (
            <span
              key={i}
              className="absolute text-4xl animate-float"
              style={{
                left: `${(i * 13 + 5) % 90}%`,
                top: `${(i * 17 + 10) % 80}%`,
                animationDelay: `${i * 0.4}s`,
                animationDuration: `${3 + (i % 3)}s`,
              }}
            >
              {e}
            </span>
          ))}
        </div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Ready to Plan Your Perfect Party?
          </h2>
          <p className="text-xl text-white/80 mb-10">
            Join thousands of hosts who plan stress-free celebrations with PartyPlan.
          </p>
          <Link
            href="/signup"
            className="inline-block px-10 py-4 rounded-full bg-white text-violet-700 text-base font-bold hover:bg-white/90 transition shadow-xl"
          >
            Start Planning — It&apos;s Free 🎉
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border text-center text-sm text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎉</span>
            <span className="font-semibold text-foreground">PartyPlan</span>
          </div>
          <p>© {new Date().getFullYear()} PartyPlan. Plan Smart, Celebrate Beautifully.</p>
        </div>
      </footer>
    </div>
  )
}
