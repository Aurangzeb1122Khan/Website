import { pool } from '@/lib/postgres';
import { customAlphabet } from 'nanoid';

const generateToken = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 36);

type PrivateLinkData = Record<string, unknown>;

type CreatePrivateLinkParams = {
  data: PrivateLinkData;
  expiresInHours?: number;
};

export async function createPrivateLink({ data, expiresInHours = 72 }: CreatePrivateLinkParams) {
  const token = generateToken();
  let expiresAt;
  if (expiresInHours > 0) {
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + expiresInHours);
    expiresAt = expiryDate;
  } else {
    expiresAt = null;
  }

  let client;
  try {
    client = await pool.connect();
    await client.query(
      'INSERT INTO private_links (token, data, expires_at) VALUES ($1, $2, $3)',
      [token, data, expiresAt]
    );
    return token;
  } catch (error) {
    console.error('Error creating private link:', error);
    throw new Error('Failed to create private link');
  } finally {
    if (client) client.release();
  }
}