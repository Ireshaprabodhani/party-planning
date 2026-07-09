import { pool } from '../config/database'

export interface Party {
  id: string
  user_id: string
  name: string
  type: string
  description: string | null
  date: Date | null
  time: string | null
  venue_name: string | null
  venue_address: string | null
  theme_color_primary: string | null
  theme_color_secondary: string | null
  cover_image_url: string | null
  is_public: boolean
  invite_token: string | null
  total_budget: number
  card_template: 'classic' | 'elegant' | 'bold' | 'botanical' | null
  card_headline: string | null
  card_message: string | null
  card_footer_note: string | null
  created_at: Date
  updated_at: Date
}

export async function getPartiesByUser(userId: string): Promise<Party[]> {
  const { rows } = await pool.query(
    'SELECT * FROM parties WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  )
  return rows
}

export async function getPartyById(id: string, userId: string): Promise<Party | null> {
  const { rows } = await pool.query('SELECT * FROM parties WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ])
  return rows[0] ?? null
}

export async function createParty(data: {
  user_id: string
  name: string
  type: string
  description?: string
  date?: string
  time?: string
  venue_name?: string
  venue_address?: string
  theme_color_primary?: string
  theme_color_secondary?: string
  cover_image_url?: string
  total_budget?: number
}): Promise<Party> {
  const { rows } = await pool.query(
    `INSERT INTO parties (user_id, name, type, description, date, time, venue_name, venue_address,
      theme_color_primary, theme_color_secondary, cover_image_url, total_budget)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [
      data.user_id,
      data.name,
      data.type,
      data.description ?? null,
      data.date ?? null,
      data.time ?? null,
      data.venue_name ?? null,
      data.venue_address ?? null,
      data.theme_color_primary ?? null,
      data.theme_color_secondary ?? null,
      data.cover_image_url ?? null,
      data.total_budget ?? 0,
    ]
  )
  return rows[0]
}

export async function updateParty(
  id: string,
  userId: string,
  data: Partial<Omit<Party, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
): Promise<Party | null> {
  const fields = Object.entries(data)
    .filter(([, v]) => v !== undefined)
    .map(([k], i) => `${k} = $${i + 3}`)
    .join(', ')
  if (!fields) return getPartyById(id, userId)
  const values = Object.values(data).filter((v) => v !== undefined)
  const { rows } = await pool.query(
    `UPDATE parties SET ${fields} WHERE id = $1 AND user_id = $2 RETURNING *`,
    [id, userId, ...values]
  )
  return rows[0] ?? null
}

export async function deleteParty(id: string, userId: string): Promise<boolean> {
  const { rowCount } = await pool.query('DELETE FROM parties WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ])
  return (rowCount ?? 0) > 0
}

export async function setInviteToken(
  id: string,
  userId: string,
  token: string | null,
  isPublic: boolean
): Promise<Party | null> {
  const { rows } = await pool.query(
    'UPDATE parties SET invite_token = $3, is_public = $4 WHERE id = $1 AND user_id = $2 RETURNING *',
    [id, userId, token, isPublic]
  )
  return rows[0] ?? null
}

export async function getPartyByToken(token: string): Promise<Party | null> {
  const { rows } = await pool.query(
    'SELECT * FROM parties WHERE invite_token = $1 AND is_public = true',
    [token]
  )
  return rows[0] ?? null
}

export async function getPartySummary(id: string, userId: string) {
  const [partyRes, guestRes, budgetRes, taskRes] = await Promise.all([
    pool.query('SELECT * FROM parties WHERE id = $1 AND user_id = $2', [id, userId]),
    pool.query(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN rsvp_status='accepted' THEN 1 ELSE 0 END) AS accepted,
        SUM(CASE WHEN rsvp_status='declined' THEN 1 ELSE 0 END) AS declined,
        SUM(CASE WHEN rsvp_status='pending' THEN 1 ELSE 0 END) AS pending
       FROM guests WHERE party_id = $1`,
      [id]
    ),
    pool.query(
      `SELECT
        COALESCE(SUM(estimated),0) AS total_estimated,
        COALESCE(SUM(COALESCE(actual, estimated)),0) AS total_spent
       FROM budget_items WHERE party_id = $1`,
      [id]
    ),
    pool.query(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN is_completed THEN 1 ELSE 0 END) AS completed
       FROM timeline_tasks WHERE party_id = $1`,
      [id]
    ),
  ])
  if (!partyRes.rows[0]) return null
  return {
    party: partyRes.rows[0],
    guests: guestRes.rows[0],
    budget: budgetRes.rows[0],
    tasks: taskRes.rows[0],
  }
}
