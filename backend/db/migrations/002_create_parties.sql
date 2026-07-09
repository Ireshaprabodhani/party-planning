CREATE TYPE party_type AS ENUM (
  'birthday', 'wedding', 'engagement', 'baby_shower',
  'gender_reveal', 'graduation', 'custom'
);

CREATE TABLE IF NOT EXISTS parties (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name                  VARCHAR(255) NOT NULL,
  type                  party_type NOT NULL,
  description           TEXT,
  date                  DATE,
  time                  TIME,
  venue_name            VARCHAR(255),
  venue_address         TEXT,
  theme_color_primary   VARCHAR(7),
  theme_color_secondary VARCHAR(7),
  cover_image_url       TEXT,
  is_public             BOOLEAN DEFAULT FALSE,
  invite_token          VARCHAR(64) UNIQUE,
  total_budget          DECIMAL(12,2) DEFAULT 0,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_parties_user_id ON parties(user_id);
CREATE INDEX idx_parties_invite_token ON parties(invite_token);

CREATE TRIGGER parties_updated_at
  BEFORE UPDATE ON parties
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
