-- Cloudflare D1 Schema for VZ Codeplace (codeplace.vz.gay)
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  primary_domain TEXT NOT NULL,
  alt_domains TEXT DEFAULT '[]',
  category TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('live', 'development', 'coming_soon')),
  name_id TEXT NOT NULL,
  name_en TEXT NOT NULL,
  tagline_id TEXT NOT NULL,
  tagline_en TEXT NOT NULL,
  description_id TEXT NOT NULL,
  description_en TEXT NOT NULL,
  client_domain_patterns TEXT DEFAULT '[]',
  redirect_rules TEXT DEFAULT '[]',
  live_children TEXT DEFAULT '[]',
  architecture_notes_id TEXT DEFAULT '',
  architecture_notes_en TEXT DEFAULT '',
  sponsor TEXT DEFAULT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS redirect_rules (
  id TEXT PRIMARY KEY,
  source_host TEXT NOT NULL UNIQUE,
  target_url TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301,
  service_id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS codeplace_submissions (
  id TEXT PRIMARY KEY,
  submission_type TEXT NOT NULL CHECK (submission_type IN ('submit_code', 'custom_request')),
  project_title TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  owner_sub TEXT DEFAULT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'in_review', 'published', 'archived')),
  primary_stack TEXT NOT NULL,
  demo_or_repo_url TEXT DEFAULT '',
  license_model TEXT NOT NULL,
  notes TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_codeplace_submissions_email
  ON codeplace_submissions(lower(contact_email));

CREATE INDEX IF NOT EXISTS idx_codeplace_submissions_owner_sub
  ON codeplace_submissions(owner_sub);

INSERT OR REPLACE INTO redirect_rules (id, source_host, target_url, status_code, service_id) VALUES
  ('redir-code-omnipostai', 'omnipostai.code.vz.gay', 'https://omnipostai.code.vz.gay/', 301, 'omnipostai'),
  ('redir-code-lensastudio', 'lensastudio.code.vz.gay', 'https://lensastudio.code.vz.gay/', 301, 'lensastudio'),
  ('redir-code-jajanan', 'demo.jajanan.online', 'https://demo.jajanan.online/', 301, 'jajanan-selfhosted'),
  ('redir-code-wiyataxlms', 'wiyataxlms.code.vz.gay', 'https://wiyataxlms.orgz.top/', 301, 'wiyataxlms');
