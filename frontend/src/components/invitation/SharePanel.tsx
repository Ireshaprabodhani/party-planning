'use client'
import { toast } from 'sonner'
import { useTogglePublish } from '@/hooks/useParties'

interface Props {
  inviteUrl: string | null
  isPublic: boolean
  partyId: string
}

export function SharePanel({ inviteUrl, isPublic, partyId }: Props) {
  const togglePublish = useTogglePublish(partyId)

  function copyLink() {
    if (!inviteUrl) return
    navigator.clipboard.writeText(inviteUrl)
    toast.success('Link copied to clipboard!')
  }

  async function handleToggle() {
    try {
      await togglePublish.mutateAsync()
      toast.success(isPublic ? 'Invite page closed' : 'Invite page is now live!')
    } catch {
      toast.error('Failed to update publish state')
    }
  }

  return (
    <div className="space-y-5">
      {/* Publish toggle */}
      <div className="rounded-xl border border-border bg-white dark:bg-card p-4">
        <h3 className="text-sm font-semibold mb-1">
          {isPublic ? '🟢 Invite page is Live' : '⚪ Invite page is not published'}
        </h3>
        <p className="text-xs text-muted-foreground mb-3">
          {isPublic
            ? 'Guests can access your RSVP page. Share the link below.'
            : 'Publish to generate a shareable RSVP link with your card design.'}
        </p>
        <button
          onClick={handleToggle}
          disabled={togglePublish.isPending}
          className={`px-4 py-2 rounded-full text-sm font-semibold transition disabled:opacity-60 ${
            isPublic
              ? 'border border-border hover:bg-muted'
              : 'bg-gradient-to-r from-violet-600 to-pink-500 text-white hover:opacity-90'
          }`}
        >
          {togglePublish.isPending ? '...' : isPublic ? '🔒 Unpublish' : '🌐 Publish Now'}
        </button>
      </div>

      {/* Share link */}
      {isPublic && inviteUrl && (
        <div className="space-y-3">
          <div className="rounded-xl border border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800 p-4">
            <p className="text-xs font-medium text-green-800 dark:text-green-200 mb-2">
              Your invite link
            </p>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={inviteUrl}
                className="flex-1 text-xs px-3 py-1.5 rounded-lg bg-white dark:bg-card border border-border"
              />
              <button
                onClick={copyLink}
                className="px-3 py-1.5 text-xs rounded-lg bg-green-600 text-white hover:bg-green-700 transition shrink-0"
              >
                Copy
              </button>
            </div>
          </div>

          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`You're invited! RSVP here: ${inviteUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-green-300 text-green-700 text-sm font-medium hover:bg-green-50 transition"
          >
            <span>💬</span> Share via WhatsApp
          </a>
        </div>
      )}

      <div className="text-xs text-muted-foreground bg-muted rounded-lg p-3">
        Use the <strong>Download PNG</strong> button at the top to save your card as an image — perfect for sharing on Instagram, Facebook, or messaging apps.
      </div>
    </div>
  )
}
