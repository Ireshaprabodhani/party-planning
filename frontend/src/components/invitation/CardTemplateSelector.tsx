'use client'
import { cn } from '@/lib/utils'
import type { CardTemplate } from '@/types/party'

const TEMPLATES: { id: CardTemplate; label: string; desc: string; icon: string }[] = [
  { id: 'classic', label: 'Classic', desc: 'Gradient header, clean details', icon: '🎨' },
  { id: 'elegant', label: 'Elegant', desc: 'Refined border frame, serif style', icon: '✨' },
  { id: 'bold', label: 'Bold', desc: 'Full-bleed gradient, high impact', icon: '⚡' },
  { id: 'botanical', label: 'Botanical', desc: 'Illustrated nature border, white & fresh', icon: '🌿' },
]

interface Props {
  selected: CardTemplate
  onSelect: (t: CardTemplate) => void
  gradientFrom: string
  gradientTo: string
}

export function CardTemplateSelector({ selected, onSelect, gradientFrom, gradientTo }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted-foreground">Choose a template style</p>
      <div className="grid grid-cols-3 gap-3">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t.id)}
            className={cn(
              'rounded-xl border-2 p-3 text-left transition-all hover:shadow-md',
              selected === t.id
                ? 'border-violet-500 shadow-md bg-violet-50 dark:bg-violet-900/10'
                : 'border-border hover:border-violet-300'
            )}
          >
            <div
              className="h-12 rounded-lg mb-2"
              style={{
                background:
                  t.id === 'bold'
                    ? `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`
                    : t.id === 'elegant'
                      ? `#fdfaf5`
                      : t.id === 'botanical'
                        ? `#fefffe`
                        : `linear-gradient(135deg, ${gradientFrom}99, ${gradientTo}99)`,
                border:
                  t.id === 'elegant'
                    ? `2px solid ${gradientFrom}55`
                    : t.id === 'botanical'
                      ? `1.5px solid ${gradientFrom}50`
                      : undefined,
              }}
            />
            <div className="text-xs font-semibold">
              {t.icon} {t.label}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">{t.desc}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
