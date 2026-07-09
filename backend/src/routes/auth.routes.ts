import { Router } from 'express'
import { signup, login, logout, refresh, getMe, updateMe, changePassword } from '../controllers/auth.controller'
import { authenticate } from '../middleware/auth'

const router = Router()

router.post('/signup', signup)
router.post('/login', login)
router.post('/logout', logout)
router.post('/refresh', refresh)
router.get('/me', authenticate, getMe)
router.patch('/me', authenticate, updateMe)
router.patch('/me/password', authenticate, changePassword)

export default router
