import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { hashPassword, comparePassword } from '../utils/hash'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt'
import {
  createUser,
  findUserByEmail,
  findUserById,
  saveRefreshToken,
  findRefreshToken,
  deleteRefreshToken,
  updateUser,
  updatePassword,
} from '../models/user.model'
import { AuthRequest } from '../middleware/auth'

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  first_name: z.string().min(1).optional(),
  last_name: z.string().min(1).optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

function tokenExpiry() {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
}

function safeUser(u: { id: string; email: string; first_name: string | null; last_name: string | null; avatar_url: string | null; created_at: Date }) {
  return {
    id: u.id,
    email: u.email,
    first_name: u.first_name,
    last_name: u.last_name,
    avatar_url: u.avatar_url,
    created_at: u.created_at,
  }
}

export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    const data = signupSchema.parse(req.body)
    const existing = await findUserByEmail(data.email)
    if (existing) {
      res.status(409).json({ error: 'Email already in use' })
      return
    }
    const password_hash = await hashPassword(data.password)
    const user = await createUser({ ...data, password_hash })
    const payload = { userId: user.id, email: user.email }
    const accessToken = signAccessToken(payload)
    const refreshToken = signRefreshToken(payload)
    await saveRefreshToken(user.id, refreshToken, tokenExpiry())
    res.status(201).json({ user: safeUser(user), accessToken, refreshToken })
  } catch (err) {
    next(err)
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body)
    const user = await findUserByEmail(data.email)
    if (!user || !(await comparePassword(data.password, user.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password' })
      return
    }
    const payload = { userId: user.id, email: user.email }
    const accessToken = signAccessToken(payload)
    const refreshToken = signRefreshToken(payload)
    await saveRefreshToken(user.id, refreshToken, tokenExpiry())
    res.json({ user: safeUser(user), accessToken, refreshToken })
  } catch (err) {
    next(err)
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body
    if (refreshToken) await deleteRefreshToken(refreshToken)
    res.json({ message: 'Logged out' })
  } catch (err) {
    next(err)
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) {
      res.status(401).json({ error: 'No refresh token' })
      return
    }
    const stored = await findRefreshToken(refreshToken)
    if (!stored) {
      res.status(401).json({ error: 'Invalid refresh token' })
      return
    }
    const payload = verifyRefreshToken(refreshToken)
    await deleteRefreshToken(refreshToken)
    const newRefresh = signRefreshToken({ userId: payload.userId, email: payload.email })
    await saveRefreshToken(payload.userId, newRefresh, tokenExpiry())
    const accessToken = signAccessToken({ userId: payload.userId, email: payload.email })
    res.json({ accessToken, refreshToken: newRefresh })
  } catch (err) {
    next(err)
  }
}

export async function getMe(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await findUserById(req.user!.userId)
    if (!user) {
      res.status(404).json({ error: 'User not found' })
      return
    }
    res.json({ user: safeUser(user) })
  } catch (err) {
    next(err)
  }
}

export async function updateMe(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      first_name: z.string().optional(),
      last_name: z.string().optional(),
      avatar_url: z.string().url().optional(),
    })
    const data = schema.parse(req.body)
    const user = await updateUser(req.user!.userId, data)
    res.json({ user: safeUser(user!) })
  } catch (err) {
    next(err)
  }
}

export async function changePassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      current_password: z.string(),
      new_password: z.string().min(8),
    })
    const data = schema.parse(req.body)
    const user = await findUserById(req.user!.userId)
    if (!user || !(await comparePassword(data.current_password, user.password_hash))) {
      res.status(401).json({ error: 'Current password is incorrect' })
      return
    }
    const hash = await hashPassword(data.new_password)
    await updatePassword(user.id, hash)
    res.json({ message: 'Password updated' })
  } catch (err) {
    next(err)
  }
}
