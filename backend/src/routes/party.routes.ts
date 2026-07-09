import { Router } from 'express'
import { authenticate, AuthRequest } from '../middleware/auth'
import {
  getPartiesByUser,
  createParty,
  getPartyById,
  updateParty,
  deleteParty,
  setInviteToken,
  getPartySummary,
} from '../models/party.model'
import { nanoid } from 'nanoid'
import { Response, NextFunction } from 'express'

const router = Router()
router.use(authenticate)

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const parties = await getPartiesByUser(req.user!.userId)
    res.json({ parties })
  } catch (err) { next(err) }
})

router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await createParty({ ...req.body, user_id: req.user!.userId })
    res.status(201).json({ party })
  } catch (err) { next(err) }
})

router.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.id, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    res.json({ party })
  } catch (err) { next(err) }
})

router.get('/:id/summary', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const summary = await getPartySummary(req.params.id, req.user!.userId)
    if (!summary) { res.status(404).json({ error: 'Party not found' }); return }
    res.json(summary)
  } catch (err) { next(err) }
})

router.patch('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await updateParty(req.params.id, req.user!.userId, req.body)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    res.json({ party })
  } catch (err) { next(err) }
})

router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const deleted = await deleteParty(req.params.id, req.user!.userId)
    if (!deleted) { res.status(404).json({ error: 'Party not found' }); return }
    res.json({ message: 'Party deleted' })
  } catch (err) { next(err) }
})

router.post('/:id/publish', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.id, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const isPublic = !party.is_public
    const token = isPublic ? nanoid(32) : null
    const updated = await setInviteToken(req.params.id, req.user!.userId, token, isPublic)
    res.json({ party: updated })
  } catch (err) { next(err) }
})

export default router
