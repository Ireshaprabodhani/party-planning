CREATE TYPE table_shape AS ENUM ('round', 'rectangular', 'square');

CREATE TABLE IF NOT EXISTS seating_tables (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id    UUID NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  label       VARCHAR(100) NOT NULL,
  shape       table_shape DEFAULT 'round',
  capacity    INTEGER NOT NULL DEFAULT 8,
  position_x  DECIMAL(8,2) DEFAULT 100,
  position_y  DECIMAL(8,2) DEFAULT 100,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_seating_tables_party_id ON seating_tables(party_id);

CREATE TABLE IF NOT EXISTS seating_assignments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id          UUID NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  seating_table_id  UUID NOT NULL REFERENCES seating_tables(id) ON DELETE CASCADE,
  guest_id          UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  seat_number       INTEGER,
  UNIQUE(party_id, guest_id)
);

CREATE INDEX idx_seating_assignments_party_id ON seating_assignments(party_id);
