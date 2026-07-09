import { Router, Response, NextFunction } from 'express'
import { authenticate, AuthRequest } from '../middleware/auth'
import { getVendorsByParty, createVendor, updateVendor, deleteVendor } from '../models/vendor.model'
import { getPartyById } from '../models/party.model'

const router = Router({ mergeParams: true })
router.use(authenticate)

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const vendors = await getVendorsByParty(req.params.partyId)
    res.json({ vendors })
  } catch (err) { next(err) }
})

router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const vendor = await createVendor({ ...req.body, party_id: req.params.partyId })
    res.status(201).json({ vendor })
  } catch (err) { next(err) }
})

router.patch('/:vendorId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const vendor = await updateVendor(req.params.vendorId, req.params.partyId, req.body)
    if (!vendor) { res.status(404).json({ error: 'Vendor not found' }); return }
    res.json({ vendor })
  } catch (err) { next(err) }
})

router.delete('/:vendorId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const party = await getPartyById(req.params.partyId, req.user!.userId)
    if (!party) { res.status(404).json({ error: 'Party not found' }); return }
    const deleted = await deleteVendor(req.params.vendorId, req.params.partyId)
    if (!deleted) { res.status(404).json({ error: 'Vendor not found' }); return }
    res.json({ message: 'Deleted' })
  } catch (err) { next(err) }
})

export default router
