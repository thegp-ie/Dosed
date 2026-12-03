-- Dosed family sync: one row per encrypted item.
-- The server never sees family data: "blob" is AES-GCM ciphertext made on the phone,
-- and "room" is a hash derived from the family passcode.
CREATE TABLE IF NOT EXISTS rooms (
  room TEXT PRIMARY KEY,
  seq  INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS items (
  room TEXT NOT NULL,
  id   TEXT NOT NULL,
  seq  INTEGER NOT NULL,
  blob TEXT NOT NULL,
  PRIMARY KEY (room, id)
);
CREATE INDEX IF NOT EXISTS items_room_seq ON items (room, seq);
