import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import rateLimit from 'express-rate-limit'

import authRoutes from './routes/auth.routes'
import partyRoutes from './routes/party.routes'
import guestRoutes from './routes/guest.routes'
import budgetRoutes from './routes/budget.routes'
import timelineRoutes from './routes/timeline.routes'
import vendorRoutes from './routes/vendor.routes'
import seatingRoutes from './routes/seating.routes'
import inviteRoutes from './routes/invite.routes'
import { errorHandler, notFound } from './middleware/errorHandler'
import { env } from './config/env'

const app = express()

// Security & utility middleware
app.use(helmet())
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }))
app.use(compression())
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'))
app.use(express.json({ limit: '10mb' }))

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 })
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 })
app.use('/api', limiter)
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/signup', authLimiter)

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/parties', partyRoutes)
app.use('/api/parties/:partyId/guests', guestRoutes)
app.use('/api/parties/:partyId/budget', budgetRoutes)
app.use('/api/parties/:partyId/timeline', timelineRoutes)
app.use('/api/parties/:partyId/vendors', vendorRoutes)
app.use('/api/parties/:partyId/seating', seatingRoutes)
app.use('/api/invite', inviteRoutes)

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.use(notFound)
app.use(errorHandler)

export default app
