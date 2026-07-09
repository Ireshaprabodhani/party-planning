import { Router, Response, NextFunction } from 'express'
import { authenticate, AuthRequest } from '../middleware/auth'
import { getBudgetItems, createBudgetItem, updateBudgetItem, deleteBudgetItem } from '../models/budget.model'
import { getPartyById } from '../models/party.model'

const router = Router({ mergeParams: true })
router.use(authenticate)

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const data = await getBudgetItems(req.params.partyId)
    res.json(data)
  } catch (err) { next(err) }
})

router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const item = await createBudgetItem({ ...req.body, party_id: req.params.partyId })
    res.status(201).json({ item })
  } catch (err) { next(err) }
})

router.patch('/:itemId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const item = await updateBudgetItem(req.params.itemId, req.params.partyId, req.body)
    if (!item) { res.status(404).json({ error: 'Item not found' }); return }
    res.json({ item })
  } catch (err) { next(err) }
})

router.delete('/:itemId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const deleted = await deleteBudgetItem(req.params.itemId, req.params.partyId)
    if (!deleted) { res.status(404).json({ error: 'Item not found' }); return }
    res.json({ message: 'Deleted' })
  } catch (err) { next(err) }
})

export default router
