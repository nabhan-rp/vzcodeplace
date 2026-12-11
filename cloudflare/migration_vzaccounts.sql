-- Migration for existing vz_codeplace_db instances:
-- Run with: npx wrangler d1 execute vz_codeplace_db --remote --file=./cloudflare/migration_vzaccounts.sql

ALTER TABLE codeplace_submissions ADD COLUMN owner_sub TEXT DEFAULT NULL;
ALTER TABLE codeplace_submissions ADD COLUMN status TEXT NOT NULL DEFAULT 'submitted';

CREATE INDEX IF NOT EXISTS idx_codeplace_submissions_email
  ON codeplace_submissions(lower(contact_email));

CREATE INDEX IF NOT EXISTS idx_codeplace_submissions_owner_sub
  ON codeplace_submissions(owner_sub);
