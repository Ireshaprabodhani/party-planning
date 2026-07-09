import { Router, Response, NextFunction } from 'express'
import { authenticate, AuthRequest } from '../middleware/auth'
import { getTasksByParty, createTask, updateTask, deleteTask, reorderTasks, generateSmartChecklist } from '../models/timeline.model'
import { getPartyById } from '../models/party.model'

const router = Router({ mergeParams: true })
router.use(authenticate)

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const tasks = await getTasksByParty(req.params.partyId)
    res.json({ tasks })
  } catch (err) { next(err) }
})

router.post('/generate', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const tasks = await generateSmartChecklist(req.params.partyId, party.type)
    res.status(201).json({ tasks })
  } catch (err) { next(err) }
})

router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const task = await createTask({ ...req.body, party_id: req.params.partyId })
    res.status(201).json({ task })
  } catch (err) { next(err) }
})

router.post('/reorder', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    await reorderTasks(req.params.partyId, req.body.ids ?? [])
    res.json({ message: 'Reordered' })
  } catch (err) { next(err) }
})

router.patch('/:taskId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const task = await updateTask(req.params.taskId, req.params.partyId, req.body)
    if (!task) { res.status(404).json({ error: 'Task not found' }); return }
    res.json({ task })
  } catch (err) { next(err) }
})

router.delete('/:taskId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const deleted = await deleteTask(req.params.taskId, req.params.partyId)
    if (!deleted) { res.status(404).json({ error: 'Task not found' }); return }
    res.json({ message: 'Deleted' })
  } catch (err) { next(err) }
})

export default router
