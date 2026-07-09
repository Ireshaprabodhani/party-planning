import { pool } from '../config/database'

export interface Guest {
  id: string
  party_id: string
  name: string
  email: string | null
  phone: string | null
  rsvp_status: 'pending' | 'accepted' | 'declined' | 'maybe'
  plus_one: boolean
  dietary_notes: string | null
  invite_sent_at: Date | null
  responded_at: Date | null
  notes: string | null
  created_at: Date
  updated_at: Date
}

export async function getGuestsByParty(partyId: string): Promise<Guest[]> {
  const { rows } = await pool.query(
    'SELECT * FROM guests WHERE party_id = $1 ORDER BY name ASC',
    [partyId]
  )
  return rows
}

export async function getGuestById(id: string, partyId: string): Promise<Guest | null> {
  const { rows } = await pool.query('SELECT * FROM guests WHERE id = $1 AND party_id = $2', [
    id,
    partyId,
  ])
  return rows[0] ?? null
}

export async function createGuest(data: {
  party_id: string
  name: string
  email?: string
  phone?: string
  dietary_notes?: string
  notes?: string
  plus_one?: boolean
}): Promise<Guest> {
  const { rows } = await pool.query(
    `INSERT INTO guests (party_id, name, email, phone, dietary_notes, notes, plus_one)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [
      data.party_id,
      data.name,
      data.email ?? null,
      data.phone ?? null,
      data.dietary_notes ?? null,
      data.notes ?? null,
      data.plus_one ?? false,
    ]
  )
  return rows[0]
}

export async function bulkCreateGuests(
  partyId: string,
  guests: Array<{ name: string; email?: string; phone?: string }>
): Promise<number> {
  if (guests.length === 0) return 0
  const values = guests
    .map((_, i) => `($1, $${i * 3 + 2}, $${i * 3 + 3}, $${i * 3 + 4})`)
    .join(', ')
  const params = [partyId, ...guests.flatMap((g) => [g.name, g.email ?? null, g.phone ?? null])]
  const { rowCount } = await pool.query(
    `INSERT INTO guests (party_id, name, email, phone) VALUES ${values} ON CONFLICT DO NOTHING`,
    params
  )
  return rowCount ?? 0
}

export async function updateGuest(
  id: string,
  partyId: string,
  data: Partial<Pick<Guest, 'name' | 'email' | 'phone' | 'rsvp_status' | 'plus_one' | 'dietary_notes' | 'notes'>>
): Promise<Guest | null> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  if (entries.length === 0) return getGuestById(id, partyId)
  const fields = entries.map(([k], i) => `${k} = $${i + 3}`).join(', ')
  const vals = entries.map(([, v]) => v)
  const { rows } = await pool.query(
    `UPDATE guests SET ${fields} WHERE id = $1 AND party_id = $2 RETURNING *`,
    [id, partyId, ...vals]
  )
  return rows[0] ?? null
}

export async function deleteGuest(id: string, partyId: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    'DELETE FROM guests WHERE id = $1 AND party_id = $2',
    [id, partyId]
  )
  return (rowCount ?? 0) > 0
}

export async function markInviteSent(id: string): Promise<void> {
  await pool.query('UPDATE guests SET invite_sent_at = NOW() WHERE id = $1', [id])
}

export async function rsvpByToken(
  partyId: string,
  name: string,
  status: 'accepted' | 'declined' | 'maybe',
  dietary_notes?: string,
  plus_one?: boolean
): Promise<Guest> {
  // Try to match by name first, otherwise create
  const { rows: existing } = await pool.query(
    'SELECT * FROM guests WHERE party_id = $1 AND LOWER(name) = LOWER($2)',
    [partyId, name]
  )
  if (existing[0]) {
    const { rows } = await pool.query(
      `UPDATE guests SET rsvp_status = $3, dietary_notes = COALESCE($4, dietary_notes),
        plus_one = COALESCE($5, plus_one), responded_at = NOW()
       WHERE id = $1 AND party_id = $2 RETURNING *`,
      [existing[0].id, partyId, status, dietary_notes ?? null, plus_one ?? null]
    )
    return rows[0]
  }
  const { rows } = await pool.query(
    `INSERT INTO guests (party_id, name, rsvp_status, dietary_notes, plus_one, responded_at)
     VALUES ($1,$2,$3,$4,$5,NOW()) RETURNING *`,
    [partyId, name, status, dietary_notes ?? null, plus_one ?? false]
  )
  return rows[0]
}
