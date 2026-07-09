CREATE TYPE vendor_category AS ENUM (
  'catering', 'photography', 'videography', 'decoration',
  'entertainment', 'venue', 'florist', 'cake', 'transportation', 'other'
);

CREATE TYPE vendor_status AS ENUM ('considering', 'contacted', 'booked', 'paid', 'cancelled');

CREATE TABLE IF NOT EXISTS vendors (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id      UUID NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  name          VARCHAR(255) NOT NULL,
  category      vendor_category NOT NULL,
  status        vendor_status DEFAULT 'considering',
  contact_name  VARCHAR(255),
  email         VARCHAR(255),
  phone         VARCHAR(30),
  website       TEXT,
  price         DECIMAL(12,2),
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_vendors_party_id ON vendors(party_id);

CREATE TRIGGER vendors_updated_at
  BEFORE UPDATE ON vendors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
