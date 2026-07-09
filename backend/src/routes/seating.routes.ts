import { Router, Response, NextFunction } from 'express'
import { authenticate, AuthRequest } from '../middleware/auth'
import { getSeatingLayout, createTable, updateTable, deleteTable, saveCanvasState } from '../models/seating.model'
import { getPartyById } from '../models/party.model'

const router = Router({ mergeParams: true })
router.use(authenticate)

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const layout = await getSeatingLayout(req.params.partyId)
    res.json(layout)
  } catch (err) { next(err) }
})

router.post('/tables', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const table = await createTable({ ...req.body, party_id: req.params.partyId })
    res.status(201).json({ table })
  } catch (err) { next(err) }
})

router.patch('/tables/:tableId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const table = await updateTable(req.params.tableId, req.params.partyId, req.body)
    if (!table) { res.status(404).json({ error: 'Table not found' }); return }
    res.json({ table })
  } catch (err) { next(err) }
})

router.delete('/tables/:tableId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const deleted = await deleteTable(req.params.tableId, req.params.partyId)
    if (!deleted) { res.status(404).json({ error: 'Table not found' }); return }
    res.json({ message: 'Deleted' })
  } catch (err) { next(err) }
})

router.post('/save', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    await saveCanvasState(req.params.partyId, req.body.tables ?? [], req.body.assignments ?? [])
    res.json({ message: 'Saved' })
  } catch (err) { next(err) }
})

export default router
