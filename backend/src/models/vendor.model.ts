import { pool } from '../config/database'

export interface Vendor {
  id: string
  party_id: string
  name: string
  category: string
  status: string
  contact_name: string | null
  email: string | null
  phone: string | null
  website: string | null
  price: number | null
  notes: string | null
  created_at: Date
  updated_at: Date
}

export async function getVendorsByParty(partyId: string): Promise<Vendor[]> {
  const { rows } = await pool.query(
    'SELECT * FROM vendors WHERE party_id = $1 ORDER BY category, name',
    [partyId]
  )
  return rows
}

export async function createVendor(data: {
  party_id: string
  name: string
  category: string
  status?: string
  contact_name?: string
  email?: string
  phone?: string
  website?: string
  price?: number
  notes?: string
}): Promise<Vendor> {
  const { rows } = await pool.query(
    `INSERT INTO vendors (party_id, name, category, status, contact_name, email, phone, website, price, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [
      data.party_id,
      data.name,
      data.category,
      data.status ?? 'considering',
      data.contact_name ?? null,
      data.email ?? null,
      data.phone ?? null,
      data.website ?? null,
      data.price ?? null,
      data.notes ?? null,
    ]
  )
  return rows[0]
}

export async function updateVendor(
  id: string,
  partyId: string,
  data: Partial<Omit<Vendor, 'id' | 'party_id' | 'created_at' | 'updated_at'>>
): Promise<Vendor | null> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  if (entries.length === 0) return null
  const fields = entries.map(([k], i) => `${k} = $${i + 3}`).join(', ')
  const vals = entries.map(([, v]) => v)
  const { rows } = await pool.query(
    `UPDATE vendors SET ${fields} WHERE id = $1 AND party_id = $2 RETURNING *`,
    [id, partyId, ...vals]
  )
  return rows[0] ?? null
}

export async function deleteVendor(id: string, partyId: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    'DELETE FROM vendors WHERE id = $1 AND party_id = $2',
    [id, partyId]
  )
  return (rowCount ?? 0) > 0
}
