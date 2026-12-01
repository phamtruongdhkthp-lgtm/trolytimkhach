-- Trợ lý Tìm Khách — máy chủ bản quyền (Cloudflare D1 "timkhach-khach")
-- status: pending (chờ duyệt) | approved (đang dùng) | blocked (đã khóa); exp = hạn dùng (ms, 0 = không hạn); maxdev = số máy tối đa
CREATE TABLE IF NOT EXISTS customers (email TEXT PRIMARY KEY, name TEXT, picture TEXT, status TEXT NOT NULL DEFAULT 'pending', exp INTEGER NOT NULL DEFAULT 0, maxdev INTEGER NOT NULL DEFAULT 2, note TEXT, created INTEGER, approved_at INTEGER, last_seen INTEGER, last_ver TEXT);
CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, email TEXT NOT NULL, kind TEXT NOT NULL, device TEXT, created INTEGER, last INTEGER);
CREATE INDEX IF NOT EXISTS sessions_email ON sessions(email);
CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT, ver TEXT, created INTEGER, last INTEGER);
CREATE INDEX IF NOT EXISTS devices_email ON devices(email);
CREATE TABLE IF NOT EXISTS device_codes (code TEXT PRIMARY KEY, poll TEXT NOT NULL, name TEXT, dev TEXT, ver TEXT, created INTEGER, email TEXT, err TEXT);
CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT);
INSERT OR IGNORE INTO settings (k, v) VALUES ('contact', 'Liên hệ người bán để được duyệt.');
