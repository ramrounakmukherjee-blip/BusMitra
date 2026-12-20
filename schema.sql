-- BusMitra · Cloudflare D1 schema
-- Initialize with:
--   npx wrangler d1 execute transit-db --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    user_name TEXT NOT NULL,
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    route_code TEXT NOT NULL,
    ticket_type TEXT DEFAULT 'SINGLE', -- SINGLE, RETURN, PASS, COMBO
    passengers INTEGER DEFAULT 1,
    fare INTEGER NOT NULL,
    status TEXT DEFAULT 'ACTIVE',      -- ACTIVE, USED, CANCELLED
    qr_code_data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS crowd_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stop_name TEXT NOT NULL,
    route_code TEXT NOT NULL,
    crowd_level TEXT NOT NULL, -- LOW, MEDIUM, HIGH
    reported_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets (status);
CREATE INDEX IF NOT EXISTS idx_tickets_created_at ON tickets (created_at);
CREATE INDEX IF NOT EXISTS idx_crowd_reports_stop ON crowd_reports (stop_name);
