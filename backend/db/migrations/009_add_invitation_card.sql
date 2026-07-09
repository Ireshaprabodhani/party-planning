-- Migration 009: Add digital invitation card fields to parties table

ALTER TABLE parties
  ADD COLUMN IF NOT EXISTS card_template    VARCHAR(50)  DEFAULT 'classic',
  ADD COLUMN IF NOT EXISTS card_headline    VARCHAR(255),
  ADD COLUMN IF NOT EXISTS card_message     TEXT,
  ADD COLUMN IF NOT EXISTS card_footer_note VARCHAR(255);
