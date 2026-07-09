CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');

CREATE TABLE IF NOT EXISTS timeline_tasks (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id      UUID NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  title         VARCHAR(255) NOT NULL,
  description   TEXT,
  is_completed  BOOLEAN DEFAULT FALSE,
  due_date      DATE,
  priority      task_priority DEFAULT 'medium',
  category      VARCHAR(100),
  sort_order    INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_timeline_party_id ON timeline_tasks(party_id);

CREATE TRIGGER timeline_tasks_updated_at
  BEFORE UPDATE ON timeline_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
