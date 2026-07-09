export type PartyTypeKey =
  | 'birthday'
  | 'wedding'
  | 'engagement'
  | 'baby_shower'
  | 'gender_reveal'
  | 'graduation'
  | 'custom'

export type RsvpStatus = 'pending' | 'accepted' | 'declined' | 'maybe'
export type TaskPriority = 'low' | 'medium' | 'high'
export type VendorStatus = 'considering' | 'contacted' | 'booked' | 'paid' | 'cancelled'

export type CardTemplate = 'classic' | 'elegant' | 'bold' | 'botanical'

export interface Party {
  id: string
  user_id: string
  name: string
  type: PartyTypeKey
  description: string | null
  date: string | null
  time: string | null
  venue_name: string | null
  venue_address: string | null
  theme_color_primary: string | null
  theme_color_secondary: string | null
  cover_image_url: string | null
  is_public: boolean
  invite_token: string | null
  total_budget: number
  card_template: CardTemplate | null
  card_headline: string | null
  card_message: string | null
  card_footer_note: string | null
  created_at: string
  updated_at: string
}

export interface Guest {
  id: string
  party_id: string
  name: string
  email: string | null
  phone: string | null
  rsvp_status: RsvpStatus
  plus_one: boolean
  dietary_notes: string | null
  invite_sent_at: string | null
  responded_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface BudgetItem {
  id: string
  party_id: string
  vendor_id: string | null
  vendor_name?: string | null
  name: string
  category: string
  estimated: number
  actual: number | null
  is_paid: boolean
  due_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface TimelineTask {
  id: string
  party_id: string
  title: string
  description: string | null
  is_completed: boolean
  due_date: string | null
  priority: TaskPriority
  category: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Vendor {
  id: string
  party_id: string
  name: string
  category: string
  status: VendorStatus
  contact_name: string | null
  email: string | null
  phone: string | null
  website: string | null
  price: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface SeatingTable {
  id: string
  party_id: string
  label: string
  shape: 'round' | 'rectangular' | 'square'
  capacity: number
  position_x: number
  position_y: number
}

export interface SeatingAssignment {
  id: string
  party_id: string
  seating_table_id: string
  guest_id: string
  guest_name: string
  seat_number: number | null
}

export interface User {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  avatar_url: string | null
  created_at: string
}

export interface PartySummary {
  party: Party
  guests: {
    total: string
    accepted: string
    declined: string
    pending: string
  }
  budget: {
    total_estimated: string
    total_spent: string
  }
  tasks: {
    total: string
    completed: string
  }
}
