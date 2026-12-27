CREATE TABLE IF NOT EXISTS private_links (
    token VARCHAR(36) PRIMARY KEY,
    data JSONB NOT NULL,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_private_links_expires_at ON private_links(expires_at);