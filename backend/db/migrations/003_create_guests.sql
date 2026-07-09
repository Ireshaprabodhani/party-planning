CREATE TYPE rsvp_status AS ENUM ('pending', 'accepted', 'declined', 'maybe');

CREATE TABLE IF NOT EXISTS guests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id        UUID NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  email           VARCHAR(255),
  phone           VARCHAR(30),
  rsvp_status     rsvp_status DEFAULT 'pending',
  plus_one        BOOLEAN DEFAULT FALSE,
  dietary_notes   TEXT,
  invite_sent_at  TIMESTAMPTZ,
  responded_at    TIMESTAMPTZ,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_guests_party_id ON guests(party_id);

CREATE TRIGGER guests_updated_at
  BEFORE UPDATE ON guests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
