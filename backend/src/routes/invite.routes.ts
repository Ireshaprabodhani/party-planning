import { Router, Request, Response, NextFunction } from 'express'
import { getPartyByToken } from '../models/party.model'
import { rsvpByToken } from '../models/guest.model'

const router = Router()

router.get('/:token', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyByToken(req.params.token)
    if (!party) { res.status(404).json({ error: 'Invite not found' }); return }
    res.json({
      party: {
        id: party.id,
        name: party.name,
        type: party.type,
        description: party.description,
        date: party.date,
        time: party.time,
        venue_name: party.venue_name,
        venue_address: party.venue_address,
        cover_image_url: party.cover_image_url,
        theme_color_primary: party.theme_color_primary,
        theme_color_secondary: party.theme_color_secondary,
        card_template: party.card_template,
        card_headline: party.card_headline,
        card_message: party.card_message,
        card_footer_note: party.card_footer_note,
      },
    })
  } catch (err) { next(err) }
})

router.post('/:token/rsvp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyByToken(req.params.token)
    if (!party) { res.status(404).json({ error: 'Invite not found' }); return }
    const { name, status, dietary_notes, plus_one } = req.body
    if (!name || !status) { res.status(400).json({ error: 'Name and status required' }); return }
    const guest = await rsvpByToken(party.id, name, status, dietary_notes, plus_one)
    res.json({ guest })
  } catch (err) { next(err) }
})

export default router
