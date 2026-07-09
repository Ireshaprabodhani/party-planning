'use client'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type { CardConfig } from './InvitationCardPreview'

interface Props {
  config: CardConfig
  onChange: (updater: (c: CardConfig) => CardConfig) => void
}

export function CardTextEditor({ config, onChange }: Props) {
  const set = (key: keyof CardConfig) => (value: string) =>
    onChange((c) => ({ ...c, [key]: value }))

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="card-headline" className="text-sm font-medium mb-1.5 block">
          Headline
        </Label>
        <Input
          id="card-headline"
          value={config.card_headline}
          onChange={(e) => set('card_headline')(e.target.value)}
          placeholder="You're invited to Emma's 30th Birthday!"
          maxLength={100}
        />
        <p className="text-xs text-muted-foreground mt-1">{config.card_headline.length}/100</p>
      </div>

      <div>
        <Label htmlFor="card-message" className="text-sm font-medium mb-1.5 block">
          Message
        </Label>
        <Textarea
          id="card-message"
          value={config.card_message}
          onChange={(e) => set('card_message')(e.target.value)}
          placeholder="Come celebrate with drinks, dinner and dancing"
          rows={3}
          maxLength={200}
        />
        <p className="text-xs text-muted-foreground mt-1">{config.card_message.length}/200</p>
      </div>

      <div>
        <Label htmlFor="card-footer" className="text-sm font-medium mb-1.5 block">
          Footer Note{' '}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Input
          id="card-footer"
          value={config.card_footer_note}
          onChange={(e) => set('card_footer_note')(e.target.value)}
          placeholder="Black tie preferred · Kids welcome · Parking available"
          maxLength={120}
        />
      </div>
    </div>
  )
}
