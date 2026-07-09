import { pool } from '../config/database'

export interface TimelineTask {
  id: string
  party_id: string
  title: string
  description: string | null
  is_completed: boolean
  due_date: Date | null
  priority: 'low' | 'medium' | 'high'
  category: string | null
  sort_order: number
  created_at: Date
  updated_at: Date
}

const SMART_CHECKLISTS: Record<string, Array<{ title: string; category: string; priority: 'low' | 'medium' | 'high' }>> = {
  birthday: [
    { title: 'Set the party date & time', category: 'Planning', priority: 'high' },
    { title: 'Choose a venue or location', category: 'Venue', priority: 'high' },
    { title: 'Create your guest list', category: 'Guests', priority: 'high' },
    { title: 'Send invitations (2-3 weeks before)', category: 'Invitations', priority: 'high' },
    { title: 'Choose a birthday theme', category: 'Decoration', priority: 'medium' },
    { title: 'Order birthday cake', category: 'Catering', priority: 'high' },
    { title: 'Plan the menu / catering', category: 'Catering', priority: 'medium' },
    { title: 'Buy decorations & supplies', category: 'Decoration', priority: 'medium' },
    { title: 'Plan party games & activities', category: 'Entertainment', priority: 'medium' },
    { title: 'Arrange music / playlist', category: 'Entertainment', priority: 'low' },
    { title: 'Confirm guest RSVPs', category: 'Guests', priority: 'medium' },
    { title: 'Arrange transportation / parking', category: 'Logistics', priority: 'low' },
    { title: 'Prepare party favors / goodie bags', category: 'Decoration', priority: 'low' },
    { title: 'Set up venue on the day', category: 'Logistics', priority: 'high' },
    { title: 'Capture photos & videos', category: 'Memories', priority: 'low' },
  ],
  wedding: [
    { title: 'Set your wedding date', category: 'Planning', priority: 'high' },
    { title: 'Define total budget', category: 'Budget', priority: 'high' },
    { title: 'Book your venue (12+ months ahead)', category: 'Venue', priority: 'high' },
    { title: 'Hire a wedding planner (optional)', category: 'Planning', priority: 'medium' },
    { title: 'Create the guest list', category: 'Guests', priority: 'high' },
    { title: 'Send save-the-dates (6-8 months ahead)', category: 'Invitations', priority: 'high' },
    { title: 'Choose & book photographers', category: 'Photography', priority: 'high' },
    { title: 'Choose & book videographers', category: 'Photography', priority: 'medium' },
    { title: 'Book catering / decide on menu', category: 'Catering', priority: 'high' },
    { title: 'Choose & order wedding cake', category: 'Catering', priority: 'high' },
    { title: 'Shop for wedding attire', category: 'Attire', priority: 'high' },
    { title: 'Book hair & makeup artists', category: 'Attire', priority: 'medium' },
    { title: 'Choose floral arrangements', category: 'Decoration', priority: 'medium' },
    { title: 'Book entertainment / band / DJ', category: 'Entertainment', priority: 'high' },
    { title: 'Send formal invitations (2-3 months ahead)', category: 'Invitations', priority: 'high' },
    { title: 'Plan honeymoon', category: 'Logistics', priority: 'medium' },
    { title: 'Confirm all vendors one week before', category: 'Logistics', priority: 'high' },
    { title: 'Final dress fitting', category: 'Attire', priority: 'high' },
    { title: 'Prepare seating chart', category: 'Guests', priority: 'medium' },
    { title: 'Write vows', category: 'Ceremony', priority: 'high' },
  ],
  engagement: [
    { title: 'Announce your engagement to family', category: 'Planning', priority: 'high' },
    { title: 'Set the party date', category: 'Planning', priority: 'high' },
    { title: 'Choose venue', category: 'Venue', priority: 'high' },
    { title: 'Create guest list', category: 'Guests', priority: 'high' },
    { title: 'Send invitations', category: 'Invitations', priority: 'high' },
    { title: 'Choose color scheme & decor theme', category: 'Decoration', priority: 'medium' },
    { title: 'Order engagement cake', category: 'Catering', priority: 'medium' },
    { title: 'Book photographer', category: 'Photography', priority: 'medium' },
    { title: 'Plan menu & drinks', category: 'Catering', priority: 'medium' },
    { title: 'Organize entertainment', category: 'Entertainment', priority: 'low' },
    { title: 'Prepare engagement photo display', category: 'Decoration', priority: 'low' },
    { title: 'Set up venue', category: 'Logistics', priority: 'high' },
  ],
  gender_reveal: [
    { title: 'Choose reveal date', category: 'Planning', priority: 'high' },
    { title: "Find out baby's gender from doctor (sealed envelope)", category: 'Planning', priority: 'high' },
    { title: 'Choose reveal method (cake, balloons, confetti cannon)', category: 'Planning', priority: 'high' },
    { title: 'Create guest list', category: 'Guests', priority: 'high' },
    { title: 'Send invitations', category: 'Invitations', priority: 'high' },
    { title: 'Order gender reveal cake or treats', category: 'Catering', priority: 'high' },
    { title: 'Get blue & pink decorations', category: 'Decoration', priority: 'medium' },
    { title: 'Prepare reveal activity / moment', category: 'Entertainment', priority: 'high' },
    { title: 'Book photographer or assign someone to record', category: 'Photography', priority: 'medium' },
    { title: 'Plan games & activities', category: 'Entertainment', priority: 'low' },
    { title: 'Prepare snacks & drinks', category: 'Catering', priority: 'medium' },
    { title: 'Set up reveal area', category: 'Logistics', priority: 'high' },
  ],
  baby_shower: [
    { title: 'Set shower date (6-8 weeks before due date)', category: 'Planning', priority: 'high' },
    { title: 'Choose venue', category: 'Venue', priority: 'high' },
    { title: 'Create guest list', category: 'Guests', priority: 'high' },
    { title: 'Send invitations (4-6 weeks ahead)', category: 'Invitations', priority: 'high' },
    { title: 'Set up baby registry', category: 'Planning', priority: 'high' },
    { title: 'Choose theme & decorations', category: 'Decoration', priority: 'medium' },
    { title: 'Order cake & desserts', category: 'Catering', priority: 'medium' },
    { title: 'Plan games (baby shower games)', category: 'Entertainment', priority: 'medium' },
    { title: 'Prepare food & drinks menu', category: 'Catering', priority: 'medium' },
    { title: 'Arrange gifts table & display area', category: 'Decoration', priority: 'low' },
    { title: 'Prepare party favors', category: 'Decoration', priority: 'low' },
    { title: 'Confirm RSVPs', category: 'Guests', priority: 'medium' },
  ],
  graduation: [
    { title: 'Confirm graduation date & ceremony time', category: 'Planning', priority: 'high' },
    { title: 'Set party date (same day or weekend after)', category: 'Planning', priority: 'high' },
    { title: 'Choose venue', category: 'Venue', priority: 'high' },
    { title: 'Create guest list', category: 'Guests', priority: 'high' },
    { title: 'Send invitations', category: 'Invitations', priority: 'high' },
    { title: 'Order graduation cake', category: 'Catering', priority: 'medium' },
    { title: 'Plan menu & catering', category: 'Catering', priority: 'medium' },
    { title: 'Order school colors decorations', category: 'Decoration', priority: 'medium' },
    { title: 'Create photo display / memory board', category: 'Decoration', priority: 'low' },
    { title: 'Plan activities & entertainment', category: 'Entertainment', priority: 'low' },
    { title: 'Arrange music', category: 'Entertainment', priority: 'low' },
    { title: 'Confirm RSVPs', category: 'Guests', priority: 'medium' },
  ],
  custom: [
    { title: 'Set party date', category: 'Planning', priority: 'high' },
    { title: 'Choose venue', category: 'Venue', priority: 'high' },
    { title: 'Create guest list', category: 'Guests', priority: 'high' },
    { title: 'Send invitations', category: 'Invitations', priority: 'high' },
    { title: 'Plan food & drinks', category: 'Catering', priority: 'medium' },
    { title: 'Arrange decorations', category: 'Decoration', priority: 'medium' },
    { title: 'Plan entertainment', category: 'Entertainment', priority: 'medium' },
    { title: 'Confirm all RSVPs', category: 'Guests', priority: 'medium' },
    { title: 'Set up venue', category: 'Logistics', priority: 'high' },
  ],
}

export async function getTasksByParty(partyId: string): Promise<TimelineTask[]> {
  const { rows } = await pool.query(
    'SELECT * FROM timeline_tasks WHERE party_id = $1 ORDER BY sort_order ASC, created_at ASC',
    [partyId]
  )
  return rows
}

export async function createTask(data: {
  party_id: string
  title: string
  description?: string
  due_date?: string
  priority?: 'low' | 'medium' | 'high'
  category?: string
}): Promise<TimelineTask> {
  const { rows: last } = await pool.query(
    'SELECT COALESCE(MAX(sort_order),0) as max_order FROM timeline_tasks WHERE party_id = $1',
    [data.party_id]
  )
  const sortOrder = (last[0].max_order as number) + 1
  const { rows } = await pool.query(
    `INSERT INTO timeline_tasks (party_id, title, description, due_date, priority, category, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [
      data.party_id,
      data.title,
      data.description ?? null,
      data.due_date ?? null,
      data.priority ?? 'medium',
      data.category ?? null,
      sortOrder,
    ]
  )
  return rows[0]
}

export async function generateSmartChecklist(partyId: string, partyType: string): Promise<TimelineTask[]> {
  const tasks = SMART_CHECKLISTS[partyType] ?? SMART_CHECKLISTS.custom
  const created: TimelineTask[] = []
  for (let i = 0; i < tasks.length; i++) {
    const { rows } = await pool.query(
      `INSERT INTO timeline_tasks (party_id, title, category, priority, sort_order)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [partyId, tasks[i].title, tasks[i].category, tasks[i].priority, i + 1]
    )
    created.push(rows[0])
  }
  return created
}

export async function updateTask(
  id: string,
  partyId: string,
  data: Partial<Pick<TimelineTask, 'title' | 'description' | 'is_completed' | 'priority' | 'category' | 'sort_order'> & { due_date?: string }>
): Promise<TimelineTask | null> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  if (entries.length === 0) return null
  const fields = entries.map(([k], i) => `${k} = $${i + 3}`).join(', ')
  const vals = entries.map(([, v]) => v)
  const { rows } = await pool.query(
    `UPDATE timeline_tasks SET ${fields} WHERE id = $1 AND party_id = $2 RETURNING *`,
    [id, partyId, ...vals]
  )
  return rows[0] ?? null
}

export async function deleteTask(id: string, partyId: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    'DELETE FROM timeline_tasks WHERE id = $1 AND party_id = $2',
    [id, partyId]
  )
  return (rowCount ?? 0) > 0
}

export async function reorderTasks(partyId: string, orderedIds: string[]): Promise<void> {
  for (let i = 0; i < orderedIds.length; i++) {
    await pool.query(
      'UPDATE timeline_tasks SET sort_order = $3 WHERE id = $1 AND party_id = $2',
      [orderedIds[i], partyId, i + 1]
    )
  }
}
