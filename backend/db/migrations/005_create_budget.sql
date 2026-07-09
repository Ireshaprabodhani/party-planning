CREATE TYPE expense_category AS ENUM (
  'venue', 'catering', 'decoration', 'entertainment',
  'photography', 'attire', 'invitations', 'transportation',
  'accommodation', 'other'
);

CREATE TABLE IF NOT EXISTS budget_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id    UUID NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  vendor_id   UUID REFERENCES vendors(id) ON DELETE SET NULL,
  name        VARCHAR(255) NOT NULL,
  category    expense_category NOT NULL,
  estimated   DECIMAL(12,2) NOT NULL DEFAULT 0,
  actual      DECIMAL(12,2),
  is_paid     BOOLEAN DEFAULT FALSE,
  due_date    DATE,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_budget_items_party_id ON budget_items(party_id);

CREATE TRIGGER budget_items_updated_at
  BEFORE UPDATE ON budget_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
