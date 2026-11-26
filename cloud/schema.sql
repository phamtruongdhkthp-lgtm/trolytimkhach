-- Milky Way: máy chủ đồng bộ của Trợ Lý Tìm Khách (Cloudflare D1)
CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, role TEXT NOT NULL DEFAULT 'member', added_at INTEGER, added_by TEXT);
CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, email TEXT NOT NULL, kind TEXT NOT NULL, device TEXT, created INTEGER, last INTEGER);
CREATE INDEX IF NOT EXISTS sessions_device ON sessions(device);
CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY, name TEXT, email TEXT, created INTEGER, last INTEGER);
CREATE TABLE IF NOT EXISTS device_codes (code TEXT PRIMARY KEY, poll TEXT NOT NULL, name TEXT, dev TEXT, created INTEGER, email TEXT);
-- mỗi mục dữ liệu (bài, nhóm, khách...) là 1 dòng; rev tăng dần để các máy kéo phần thay đổi
CREATE TABLE IF NOT EXISTS items (k TEXT NOT NULL, id TEXT NOT NULL, d TEXT, rev INTEGER NOT NULL, del INTEGER NOT NULL DEFAULT 0, by TEXT, at INTEGER, PRIMARY KEY (k, id));
CREATE INDEX IF NOT EXISTS items_rev ON items(rev);
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL);
INSERT OR IGNORE INTO meta (k, v) VALUES ('rev', 0);
