import { pool } from '../config/database'

export async function getSeatingLayout(partyId: string) {
  const [tablesRes, assignmentsRes] = await Promise.all([
    pool.query('SELECT * FROM seating_tables WHERE party_id = $1 ORDER BY label', [partyId]),
    pool.query(
      `SELECT sa.*, g.name as guest_name FROM seating_assignments sa
       JOIN guests g ON sa.guest_id = g.id
       WHERE sa.party_id = $1`,
      [partyId]
    ),
  ])
  return { tables: tablesRes.rows, assignments: assignmentsRes.rows }
}

export async function createTable(data: {
  party_id: string
  label: string
  shape?: string
  capacity?: number
  position_x?: number
  position_y?: number
}) {
  const { rows } = await pool.query(
    `INSERT INTO seating_tables (party_id, label, shape, capacity, position_x, position_y)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [
      data.party_id,
      data.label,
      data.shape ?? 'round',
      data.capacity ?? 8,
      data.position_x ?? 100,
      data.position_y ?? 100,
    ]
  )
  return rows[0]
}

export async function updateTable(id: string, partyId: string, data: {
  label?: string
  shape?: string
  capacity?: number
  position_x?: number
  position_y?: number
}) {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  if (entries.length === 0) return null
  const fields = entries.map(([k], i) => `${k} = $${i + 3}`).join(', ')
  const vals = entries.map(([, v]) => v)
  const { rows } = await pool.query(
    `UPDATE seating_tables SET ${fields} WHERE id = $1 AND party_id = $2 RETURNING *`,
    [id, partyId, ...vals]
  )
  return rows[0] ?? null
}

export async function deleteTable(id: string, partyId: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    'DELETE FROM seating_tables WHERE id = $1 AND party_id = $2',
    [id, partyId]
  )
  return (rowCount ?? 0) > 0
}

export async function saveCanvasState(
  partyId: string,
  tables: Array<{ id: string; position_x: number; position_y: number }>,
  assignments: Array<{ guest_id: string; seating_table_id: string; seat_number?: number }>
): Promise<void> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (const t of tables) {
      await client.query(
        'UPDATE seating_tables SET position_x = $3, position_y = $4 WHERE id = $1 AND party_id = $2',
        [t.id, partyId, t.position_x, t.position_y]
      )
    }
    await client.query('DELETE FROM seating_assignments WHERE party_id = $1', [partyId])
    for (const a of assignments) {
      await client.query(
        `INSERT INTO seating_assignments (party_id, seating_table_id, guest_id, seat_number)
         VALUES ($1,$2,$3,$4)`,
        [partyId, a.seating_table_id, a.guest_id, a.seat_number ?? null]
      )
    }
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
