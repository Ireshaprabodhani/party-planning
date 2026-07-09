'use client'
import { forwardRef } from 'react'
import type { Party, CardTemplate } from '@/types/party'
import type { PartyTheme } from '@/config/partyTypes'
import { formatDate } from '@/lib/utils'

export interface CardConfig {
  card_template: CardTemplate
  card_headline: string
  card_message: string
  card_footer_note: string
}

interface TemplateProps {
  party: Party
  config: CardConfig
  gradientFrom: string
  gradientTo: string
  theme: PartyTheme
}

// ─── Classic Template ────────────────────────────────────────────────────────
const ClassicTemplate = forwardRef<HTMLDivElement, TemplateProps>(
  ({ party, config, gradientFrom, gradientTo, theme }, ref) => (
    <div
      ref={ref}
      className="w-full max-w-md mx-auto rounded-2xl overflow-hidden shadow-2xl"
      style={{ fontFamily: 'Arial, sans-serif', background: '#fff' }}
    >
      {/* Header */}
      <div
        className="px-8 py-10 text-center"
        style={{ background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }}
      >
        <div className="text-6xl mb-3">{theme.emoji}</div>
        <p
          className="text-white/80 text-xs uppercase mb-2"
          style={{ letterSpacing: '0.2em' }}
        >
          You are cordially invited to
        </p>
        <h2 className="text-white font-bold text-2xl leading-tight mb-2 drop-shadow">
          {config.card_headline || party.name}
        </h2>
        {config.card_message && (
          <p className="text-white/90 text-sm mt-2 max-w-xs mx-auto">{config.card_message}</p>
        )}
      </div>

      {/* Body */}
      <div className="bg-white px-8 py-6 space-y-3">
        {party.date && (
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <span className="text-lg">📅</span>
            <span className="font-medium">
              {formatDate(party.date)}
              {party.time ? ` · ${party.time}` : ''}
            </span>
          </div>
        )}
        {party.venue_name && (
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <span className="text-lg">📍</span>
            <span>{party.venue_name}</span>
          </div>
        )}
        {party.venue_address && (
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span className="text-lg">🗺️</span>
            <span>{party.venue_address}</span>
          </div>
        )}
        {config.card_footer_note && (
          <div
            className="mt-4 pt-4 border-t text-center text-xs text-gray-400 italic"
            style={{ borderColor: `${gradientFrom}44` }}
          >
            {config.card_footer_note}
          </div>
        )}
        <div
          className="mt-4 h-1 rounded-full"
          style={{ background: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})` }}
        />
      </div>
    </div>
  )
)
ClassicTemplate.displayName = 'ClassicTemplate'

// ─── Elegant Template ────────────────────────────────────────────────────────
const ElegantTemplate = forwardRef<HTMLDivElement, TemplateProps>(
  ({ party, config, gradientFrom, gradientTo, theme }, ref) => (
    <div
      ref={ref}
      className="w-full max-w-md mx-auto rounded-xl overflow-hidden shadow-xl"
      style={{
        background: '#fdfaf5',
        border: `2px solid ${gradientFrom}55`,
        fontFamily: 'Georgia, serif',
      }}
    >
      <div
        className="h-2 w-full"
        style={{ background: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})` }}
      />

      <div className="px-10 py-10 text-center">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mx-auto mb-4"
          style={{
            background: `linear-gradient(135deg, ${gradientFrom}22, ${gradientTo}22)`,
            border: `1px solid ${gradientFrom}44`,
          }}
        >
          {theme.emoji}
        </div>

        <p
          className="text-xs uppercase tracking-widest mb-3"
          style={{ color: gradientFrom, letterSpacing: '0.25em' }}
        >
          {theme.label}
        </p>

        <h2 className="font-bold text-gray-800 text-2xl leading-snug mb-1">
          {config.card_headline || party.name}
        </h2>

        <div className="flex items-center gap-3 my-5 justify-center">
          <div className="h-px flex-1" style={{ background: `${gradientFrom}55` }} />
          <span className="text-lg" style={{ color: gradientFrom }}>✦</span>
          <div className="h-px flex-1" style={{ background: `${gradientFrom}55` }} />
        </div>

        {config.card_message && (
          <p className="text-gray-600 text-sm italic mb-6 max-w-xs mx-auto">
            &ldquo;{config.card_message}&rdquo;
          </p>
        )}

        <div className="text-sm text-gray-700 space-y-2">
          {party.date && (
            <p className="font-medium">
              {formatDate(party.date)}
              {party.time ? ` at ${party.time}` : ''}
            </p>
          )}
          {party.venue_name && <p>{party.venue_name}</p>}
          {party.venue_address && <p className="text-gray-400 text-xs">{party.venue_address}</p>}
        </div>

        {config.card_footer_note && (
          <p className="mt-6 text-xs text-gray-400 italic">{config.card_footer_note}</p>
        )}
      </div>

      <div
        className="h-2 w-full"
        style={{ background: `linear-gradient(90deg, ${gradientTo}, ${gradientFrom})` }}
      />
    </div>
  )
)
ElegantTemplate.displayName = 'ElegantTemplate'

// ─── Bold Template ───────────────────────────────────────────────────────────
const BoldTemplate = forwardRef<HTMLDivElement, TemplateProps>(
  ({ party, config, gradientFrom, gradientTo, theme }, ref) => (
    <div
      ref={ref}
      className="w-full max-w-md mx-auto rounded-2xl overflow-hidden shadow-2xl relative"
      style={{
        background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
        minHeight: '360px',
      }}
    >
      {/* Dot-pattern overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />

      <div className="relative z-10 p-8">
        <div className="flex items-center gap-2 mb-8">
          <div className="h-px flex-1 bg-white/30" />
          <p className="text-white/70 text-xs font-bold uppercase tracking-widest">
            {theme.label} · {theme.emoji}
          </p>
          <div className="h-px flex-1 bg-white/30" />
        </div>

        <h2 className="text-white font-black text-3xl leading-tight mb-3 drop-shadow-lg">
          {config.card_headline || party.name}
        </h2>

        {config.card_message && (
          <p className="text-white/85 text-base mb-6 max-w-xs">{config.card_message}</p>
        )}

        <div className="flex flex-wrap gap-2 mt-6">
          {party.date && (
            <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-white/25 text-white">
              📅 {formatDate(party.date)}
              {party.time ? ` · ${party.time}` : ''}
            </span>
          )}
          {party.venue_name && (
            <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-white/25 text-white">
              📍 {party.venue_name}
            </span>
          )}
        </div>

        {config.card_footer_note && (
          <p className="text-white/60 text-xs mt-4 italic">{config.card_footer_note}</p>
        )}

        <div className="mt-8 text-center">
          <span
            className="inline-block px-5 py-2 rounded-full bg-white text-sm font-bold"
            style={{ color: gradientFrom }}
          >
            RSVP · Tap to Respond
          </span>
        </div>
      </div>
    </div>
  )
)
BoldTemplate.displayName = 'BoldTemplate'

// ─── Botanical Template ───────────────────────────────────────────────────────

function getBotanicalSVG(themeKey: string, color1: string, color2: string) {
  const c1 = color1
  const c2 = color2

  if (themeKey === 'wedding' || themeKey === 'engagement') {
    return (
      <svg viewBox="0 0 400 60" xmlns="http://www.w3.org/2000/svg" width="100%" height="60">
        {/* Stem */}
        <path d="M20 50 Q200 10 380 50" stroke={c1} strokeWidth="1.5" fill="none" opacity="0.6" />
        {/* Roses */}
        {[60, 140, 200, 260, 340].map((x, i) => (
          <g key={i} transform={`translate(${x}, ${i % 2 === 0 ? 22 : 28})`}>
            <circle cx="0" cy="0" r="7" fill={c1} opacity="0.25" />
            <circle cx="0" cy="0" r="4" fill={c1} opacity="0.5" />
            <circle cx="0" cy="0" r="2" fill={c2} opacity="0.8" />
          </g>
        ))}
        {/* Leaves */}
        {[40, 110, 175, 230, 305, 365].map((x, i) => (
          <ellipse key={i} cx={x} cy={i % 2 === 0 ? 35 : 18} rx="8" ry="4"
            fill={c2} opacity="0.35" transform={`rotate(${i % 2 === 0 ? 30 : -30}, ${x}, ${i % 2 === 0 ? 35 : 18})`} />
        ))}
      </svg>
    )
  }

  if (themeKey === 'birthday') {
    return (
      <svg viewBox="0 0 400 60" xmlns="http://www.w3.org/2000/svg" width="100%" height="60">
        <path d="M10 50 Q200 5 390 50" stroke={c1} strokeWidth="1" fill="none" opacity="0.4" />
        {/* Balloon clusters */}
        {[50, 130, 200, 270, 350].map((x, i) => (
          <g key={i} transform={`translate(${x}, ${i % 2 === 0 ? 20 : 28})`}>
            <ellipse cx="0" cy="0" rx="6" ry="8" fill={i % 3 === 0 ? c1 : c2} opacity="0.5" />
            <line x1="0" y1="8" x2="0" y2="18" stroke={c1} strokeWidth="0.8" opacity="0.4" />
          </g>
        ))}
        {/* Confetti dots */}
        {[30, 90, 160, 240, 310, 370].map((x, i) => (
          <rect key={i} x={x} y={i % 2 === 0 ? 10 : 42} width="5" height="5"
            fill={i % 2 === 0 ? c1 : c2} opacity="0.4"
            transform={`rotate(${i * 25}, ${x + 2.5}, ${(i % 2 === 0 ? 10 : 42) + 2.5})`} />
        ))}
      </svg>
    )
  }

  if (themeKey === 'baby_shower' || themeKey === 'gender_reveal') {
    return (
      <svg viewBox="0 0 400 60" xmlns="http://www.w3.org/2000/svg" width="100%" height="60">
        <path d="M10 45 Q200 15 390 45" stroke={c1} strokeWidth="1.2" fill="none" opacity="0.4" />
        {/* Stars */}
        {[55, 130, 200, 270, 345].map((x, i) => (
          <g key={i} transform={`translate(${x}, ${i % 2 === 0 ? 22 : 32})`}>
            <polygon points="0,-8 2,-3 7,-3 3,1 5,7 0,3 -5,7 -3,1 -7,-3 -2,-3"
              fill={i % 2 === 0 ? c1 : c2} opacity="0.5" />
          </g>
        ))}
        {/* Small cloud-like dots */}
        {[35, 100, 170, 240, 315, 380].map((x, i) => (
          <circle key={i} cx={x} cy={i % 2 === 0 ? 48 : 14} r="4"
            fill={c2} opacity="0.3" />
        ))}
      </svg>
    )
  }

  if (themeKey === 'graduation') {
    return (
      <svg viewBox="0 0 400 60" xmlns="http://www.w3.org/2000/svg" width="100%" height="60">
        <path d="M10 50 Q200 10 390 50" stroke={c1} strokeWidth="1.5" fill="none" opacity="0.5" />
        {/* Laurel leaf pairs */}
        {[60, 140, 200, 260, 340].map((x, i) => (
          <g key={i}>
            <ellipse cx={x - 8} cy={i % 2 === 0 ? 28 : 22} rx="10" ry="5"
              fill={c1} opacity="0.4" transform={`rotate(-30, ${x - 8}, ${i % 2 === 0 ? 28 : 22})`} />
            <ellipse cx={x + 8} cy={i % 2 === 0 ? 28 : 22} rx="10" ry="5"
              fill={c2} opacity="0.4" transform={`rotate(30, ${x + 8}, ${i % 2 === 0 ? 28 : 22})`} />
          </g>
        ))}
      </svg>
    )
  }

  // Default: generic fern leaves / wildflowers
  return (
    <svg viewBox="0 0 400 60" xmlns="http://www.w3.org/2000/svg" width="100%" height="60">
      <path d="M10 50 Q200 8 390 50" stroke={c1} strokeWidth="1.5" fill="none" opacity="0.5" />
      {/* Leaves alternating */}
      {[40, 100, 160, 200, 240, 300, 360].map((x, i) => (
        <ellipse key={i} cx={x} cy={i % 2 === 0 ? 30 : 20} rx="12" ry="5"
          fill={i % 2 === 0 ? c1 : c2} opacity="0.35"
          transform={`rotate(${i % 2 === 0 ? 25 : -25}, ${x}, ${i % 2 === 0 ? 30 : 20})`} />
      ))}
      {/* Small wildflower dots */}
      {[70, 130, 200, 275, 335].map((x, i) => (
        <g key={i} transform={`translate(${x}, ${i % 2 === 0 ? 15 : 45})`}>
          {[0, 60, 120, 180, 240, 300].map((angle, j) => (
            <ellipse key={j} cx={Math.cos((angle * Math.PI) / 180) * 5}
              cy={Math.sin((angle * Math.PI) / 180) * 5} rx="3" ry="2"
              fill={c1} opacity="0.3"
              transform={`rotate(${angle}, ${Math.cos((angle * Math.PI) / 180) * 5}, ${Math.sin((angle * Math.PI) / 180) * 5})`} />
          ))}
          <circle cx="0" cy="0" r="2" fill={c2} opacity="0.6" />
        </g>
      ))}
    </svg>
  )
}

const BotanicalTemplate = forwardRef<HTMLDivElement, TemplateProps>(
  ({ party, config, gradientFrom, gradientTo, theme }, ref) => (
    <div
      ref={ref}
      className="w-full max-w-md mx-auto rounded-2xl overflow-hidden shadow-xl"
      style={{ background: '#fefffe', fontFamily: 'Georgia, serif' }}
    >
      {/* Top botanical border */}
      <div className="w-full" style={{ background: '#fefffe' }}>
        {getBotanicalSVG(party.type, gradientFrom, gradientTo)}
      </div>

      {/* Content */}
      <div className="px-10 py-6 text-center" style={{ background: '#fefffe' }}>
        {/* Event badge */}
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-2xl mx-auto mb-4"
          style={{
            background: `${gradientFrom}18`,
            border: `1.5px solid ${gradientFrom}40`,
          }}
        >
          {theme.emoji}
        </div>

        {/* Event type label */}
        <p
          className="text-xs uppercase font-semibold tracking-widest mb-3"
          style={{ color: gradientFrom, letterSpacing: '0.22em' }}
        >
          {theme.label} Invitation
        </p>

        {/* Headline */}
        <h2
          className="font-bold text-gray-800 text-2xl leading-snug mb-4"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          {config.card_headline || party.name}
        </h2>

        {/* Botanical divider */}
        <div className="flex items-center gap-2 my-4 justify-center">
          <div className="h-px flex-1" style={{ background: `${gradientFrom}40` }} />
          <svg width="24" height="16" viewBox="0 0 24 16" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="4" cy="8" rx="5" ry="3" fill={gradientFrom} opacity="0.4"
              transform="rotate(-30, 4, 8)" />
            <circle cx="12" cy="8" r="3" fill={gradientTo} opacity="0.6" />
            <ellipse cx="20" cy="8" rx="5" ry="3" fill={gradientFrom} opacity="0.4"
              transform="rotate(30, 20, 8)" />
          </svg>
          <div className="h-px flex-1" style={{ background: `${gradientFrom}40` }} />
        </div>

        {/* Message */}
        {config.card_message && (
          <p
            className="text-gray-500 text-sm italic mb-5 max-w-xs mx-auto"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            &ldquo;{config.card_message}&rdquo;
          </p>
        )}

        {/* Event details */}
        <div className="text-sm text-gray-700 space-y-2 mb-4">
          {party.date && (
            <p className="font-medium">
              {formatDate(party.date)}
              {party.time ? ` · ${party.time}` : ''}
            </p>
          )}
          {party.venue_name && (
            <p style={{ color: gradientFrom }}>{party.venue_name}</p>
          )}
          {party.venue_address && (
            <p className="text-xs text-gray-400">{party.venue_address}</p>
          )}
        </div>

        {/* Footer note */}
        {config.card_footer_note && (
          <p className="text-xs text-gray-400 italic mt-2">{config.card_footer_note}</p>
        )}
      </div>

      {/* Bottom botanical border (flipped) */}
      <div className="w-full" style={{ background: '#fefffe', transform: 'scaleY(-1)' }}>
        {getBotanicalSVG(party.type, gradientFrom, gradientTo)}
      </div>
    </div>
  )
)
BotanicalTemplate.displayName = 'BotanicalTemplate'

// ─── Main export ─────────────────────────────────────────────────────────────
interface Props extends TemplateProps {}

export const InvitationCardPreview = forwardRef<HTMLDivElement, Props>(
  (props, ref) => {
    if (props.config.card_template === 'elegant') {
      return <ElegantTemplate ref={ref} {...props} />
    }
    if (props.config.card_template === 'bold') {
      return <BoldTemplate ref={ref} {...props} />
    }
    if (props.config.card_template === 'botanical') {
      return <BotanicalTemplate ref={ref} {...props} />
    }
    return <ClassicTemplate ref={ref} {...props} />
  }
)
InvitationCardPreview.displayName = 'InvitationCardPreview'
