-- CPR certificates: hashed identifiers + PDF, exact-match public search.
CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_norm TEXT NOT NULL,
  institute TEXT NOT NULL,
  cnic_hash TEXT NOT NULL UNIQUE,
  phone_hash TEXT,
  email_hash TEXT,
  filename TEXT NOT NULL,
  pdf_base64 TEXT NOT NULL,
  drive_file_id TEXT,
  drive_link TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cert_name ON certificates(name_norm);
CREATE INDEX IF NOT EXISTS idx_cert_phone ON certificates(phone_hash);
CREATE INDEX IF NOT EXISTS idx_cert_email ON certificates(email_hash);
