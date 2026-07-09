import { pool } from '../config/database'

export interface BudgetItem {
  id: string
  party_id: string
  vendor_id: string | null
  name: string
  category: string
  estimated: number
  actual: number | null
  is_paid: boolean
  due_date: Date | null
  notes: string | null
  created_at: Date
  updated_at: Date
}

export async function getBudgetItems(partyId: string) {
  const { rows } = await pool.query(
    `SELECT b.*, v.name as vendor_name FROM budget_items b
     LEFT JOIN vendors v ON b.vendor_id = v.id
     WHERE b.party_id = $1 ORDER BY b.created_at ASC`,
    [partyId]
  )
  const totals = await pool.query(
    `SELECT
      COALESCE(SUM(estimated),0) as total_estimated,
      COALESCE(SUM(COALESCE(actual,estimated)),0) as total_spent,
      COALESCE(SUM(CASE WHEN is_paid THEN COALESCE(actual,estimated) ELSE 0 END),0) as total_paid
     FROM budget_items WHERE party_id = $1`,
    [partyId]
  )
  return { items: rows, summary: totals.rows[0] }
}

export async function createBudgetItem(data: {
  party_id: string
  name: string
  category: string
  estimated: number
  actual?: number
  vendor_id?: string
  due_date?: string
  notes?: string
}): Promise<BudgetItem> {
  const { rows } = await pool.query(
    `INSERT INTO budget_items (party_id, name, category, estimated, actual, vendor_id, due_date, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [
      data.party_id,
      data.name,
      data.category,
      data.estimated,
      data.actual ?? null,
      data.vendor_id ?? null,
      data.due_date ?? null,
      data.notes ?? null,
    ]
  )
  return rows[0]
}

export async function updateBudgetItem(
  id: string,
  partyId: string,
  data: Partial<Pick<BudgetItem, 'name' | 'category' | 'estimated' | 'actual' | 'is_paid' | 'notes'> & { due_date?: string; vendor_id?: string }>
): Promise<BudgetItem | null> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  if (entries.length === 0) return null
  const fields = entries.map(([k], i) => `${k} = $${i + 3}`).join(', ')
  const vals = entries.map(([, v]) => v)
  const { rows } = await pool.query(
    `UPDATE budget_items SET ${fields} WHERE id = $1 AND party_id = $2 RETURNING *`,
    [id, partyId, ...vals]
  )
  return rows[0] ?? null
}

export async function deleteBudgetItem(id: string, partyId: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    'DELETE FROM budget_items WHERE id = $1 AND party_id = $2',
    [id, partyId]
  )
  return (rowCount ?? 0) > 0
}
