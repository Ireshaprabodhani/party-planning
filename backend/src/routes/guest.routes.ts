import { Router, Response, NextFunction } from 'express'
import { authenticate, AuthRequest } from '../middleware/auth'
import {
  getGuestsByParty,
  createGuest,
  getGuestById,
  updateGuest,
  deleteGuest,
  bulkCreateGuests,
  markInviteSent,
} from '../models/guest.model'
import { getPartyById } from '../models/party.model'
import nodemailer from 'nodemailer'
import { env } from '../config/env'

function buildInviteEmailHtml(
  guestName: string,
  party: {
    name: string
    date: Date | null
    time: string | null
    venue_name: string | null
    venue_address: string | null
    theme_color_primary: string | null
    theme_color_secondary: string | null
    card_template: string | null
    card_headline: string | null
    card_message: string | null
    card_footer_note: string | null
  },
  inviteUrl: string
): string {
  const primaryColor = party.theme_color_primary ?? '#7c3aed'
  const secondaryColor = party.theme_color_secondary ?? '#ec4899'
  const headline = party.card_headline ?? `You're invited to ${party.name}!`
  const message = party.card_message ?? ''
  const dateStr = party.date
    ? new Date(party.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Date TBD'
  const timeStr = party.time ? ` at ${party.time}` : ''
  const footerNote = party.card_footer_note ?? ''

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:32px 0">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.12)">
        <tr>
          <td style="background:linear-gradient(135deg,${primaryColor},${secondaryColor});padding:48px 32px;text-align:center">
            <p style="margin:0 0 8px;color:rgba(255,255,255,0.85);font-size:13px;text-transform:uppercase;letter-spacing:2px">You are invited</p>
            <h1 style="margin:0 0 12px;color:#ffffff;font-size:28px;font-weight:700;line-height:1.2">${headline}</h1>
            ${message ? `<p style="margin:0;color:rgba(255,255,255,0.9);font-size:15px;max-width:400px;margin:0 auto">${message}</p>` : ''}
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;padding:32px">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr><td style="padding:8px 0;border-bottom:1px solid #f0f0f0">
                <span style="font-size:16px">📅</span>
                <span style="margin-left:10px;font-size:14px;color:#111">${dateStr}${timeStr}</span>
              </td></tr>
              ${party.venue_name ? `<tr><td style="padding:8px 0;border-bottom:1px solid #f0f0f0">
                <span style="font-size:16px">📍</span>
                <span style="margin-left:10px;font-size:14px;color:#111">${party.venue_name}</span>
              </td></tr>` : ''}
              ${party.venue_address ? `<tr><td style="padding:8px 0;border-bottom:1px solid #f0f0f0">
                <span style="font-size:16px">🗺️</span>
                <span style="margin-left:10px;font-size:13px;color:#666">${party.venue_address}</span>
              </td></tr>` : ''}
              ${footerNote ? `<tr><td style="padding:8px 0">
                <span style="font-size:16px">📝</span>
                <span style="margin-left:10px;font-size:13px;color:#666;font-style:italic">${footerNote}</span>
              </td></tr>` : ''}
            </table>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;padding:0 32px 40px;text-align:center">
            <p style="color:#666;margin:0 0 20px;font-size:14px">Hi ${guestName}, please let us know if you can make it!</p>
            <a href="${inviteUrl}" style="display:inline-block;padding:16px 40px;border-radius:50px;background:linear-gradient(135deg,${primaryColor},${secondaryColor});color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px">RSVP Now 🎉</a>
          </td>
        </tr>
        <tr>
          <td style="background:#f8f8f8;padding:16px 32px;text-align:center;border-top:1px solid #eee">
            <p style="margin:0;font-size:12px;color:#999">You received this invite from PartyPlan.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

const router = Router({ mergeParams: true })
router.use(authenticate)

async function assertPartyOwner(partyId: string, userId: string, res: Response): Promise<boolean> {
  const party = await getPartyById(partyId, userId)
  if (!party) { res.status(404).json({ error: 'Party not found' }); return false }
  return true
}

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!await assertPartyOwner(req.params.partyId, req.user!.userId, res)) return
    const guests = await getGuestsByParty(req.params.partyId)
    res.json({ guests })
  } catch (err) { next(err) }
})

router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!await assertPartyOwner(req.params.partyId, req.user!.userId, res)) return
    const guest = await createGuest({ ...req.body, party_id: req.params.partyId })
    res.status(201).json({ guest })
  } catch (err) { next(err) }
})

router.post('/bulk', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!await assertPartyOwner(req.params.partyId, req.user!.userId, res)) return
    const count = await bulkCreateGuests(req.params.partyId, req.body.guests ?? [])
    res.status(201).json({ inserted: count })
  } catch (err) { next(err) }
})

router.get('/:guestId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!await assertPartyOwner(req.params.partyId, req.user!.userId, res)) return
    const guest = await getGuestById(req.params.guestId, req.params.partyId)
    if (!guest) { res.status(404).json({ error: 'Guest not found' }); return }
    res.json({ guest })
  } catch (err) { next(err) }
})

router.patch('/:guestId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!await assertPartyOwner(req.params.partyId, req.user!.userId, res)) return
    const guest = await updateGuest(req.params.guestId, req.params.partyId, req.body)
    if (!guest) { res.status(404).json({ error: 'Guest not found' }); return }
    res.json({ guest })
  } catch (err) { next(err) }
})

router.delete('/:guestId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!await assertPartyOwner(req.params.partyId, req.user!.userId, res)) return
    const deleted = await deleteGuest(req.params.guestId, req.params.partyId)
    if (!deleted) { res.status(404).json({ error: 'Guest not found' }); return }
    res.json({ message: 'Guest removed' })
  } catch (err) { next(err) }
})

router.post('/:guestId/invite', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const guest = await getGuestById(req.params.guestId, req.params.partyId)
    if (!guest || !guest.email) { res.status(400).json({ error: 'Guest has no email' }); return }

    const inviteUrl = `${env.FRONTEND_URL}/invite/${party.invite_token ?? ''}`
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: guest.email,
      subject: `You're invited to ${party.name}!`,
      html: buildInviteEmailHtml(guest.name, party, inviteUrl),
    })
    await markInviteSent(guest.id)
    res.json({ message: 'Invite sent' })
  } catch (err) { next(err) }
})

router.post('/invite-all', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const guests = await getGuestsByParty(req.params.partyId)
    const withEmail = guests.filter((g) => g.email && !g.invite_sent_at)
    let sent = 0
    const inviteUrl = `${env.FRONTEND_URL}/invite/${party.invite_token ?? ''}`
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST, port: env.SMTP_PORT,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
    for (const g of withEmail) {
      try {
        await transporter.sendMail({
          from: env.EMAIL_FROM,
          to: g.email!,
          subject: `You're invited to ${party.name}!`,
          html: buildInviteEmailHtml(g.name, party, inviteUrl),
        })
        await markInviteSent(g.id)
        sent++
      } catch (_) { /* skip failed emails */ }
    }
    res.json({ sent })
  } catch (err) { next(err) }
})

export default router
