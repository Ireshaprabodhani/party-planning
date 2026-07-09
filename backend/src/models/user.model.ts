import { pool } from '../config/database'

export interface User {
  id: string
  email: string
  password_hash: string
  first_name: string | null
  last_name: string | null
  avatar_url: string | null
  created_at: Date
  updated_at: Date
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email])
  return rows[0] ?? null
}

export async function findUserById(id: string): Promise<User | null> {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id])
  return rows[0] ?? null
}

export async function createUser(data: {
  email: string
  password_hash: string
  first_name?: string
  last_name?: string
}): Promise<User> {
  const { rows } = await pool.query(
    `INSERT INTO users (email, password_hash, first_name, last_name)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [data.email, data.password_hash, data.first_name ?? null, data.last_name ?? null]
  )
  return rows[0]
}

export async function updateUser(
  id: string,
  data: { first_name?: string; last_name?: string; avatar_url?: string }
): Promise<User | null> {
  const { rows } = await pool.query(
    `UPDATE users SET
      first_name = COALESCE($2, first_name),
      last_name = COALESCE($3, last_name),
      avatar_url = COALESCE($4, avatar_url)
     WHERE id = $1 RETURNING *`,
    [id, data.first_name, data.last_name, data.avatar_url]
  )
  return rows[0] ?? null
}

export async function updatePassword(id: string, password_hash: string): Promise<void> {
  await pool.query('UPDATE users SET password_hash = $2 WHERE id = $1', [id, password_hash])
}

export async function saveRefreshToken(
  userId: string,
  token: string,
  expiresAt: Date
): Promise<void> {
  await pool.query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
    [userId, token, expiresAt]
  )
}

export async function findRefreshToken(token: string) {
  const { rows } = await pool.query(
    'SELECT * FROM refresh_tokens WHERE token = $1 AND expires_at > NOW()',
    [token]
  )
  return rows[0] ?? null
}

export async function deleteRefreshToken(token: string): Promise<void> {
  await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [token])
}
