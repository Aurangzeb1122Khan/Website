import { createHmac } from "node:crypto";
import { headers } from "next/headers";

function getRateLimitSecret(): string {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "Missing or invalid RATE_LIMIT_SECRET: must be at least 32 characters"
    );
  }
  return secret;
}

export function hmacHex(secret: string, value: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function lower(s: string): string {
  return s.trim().toLowerCase();
}

async function getClientIp(): Promise<string> {
  const h = await headers();
  const xff = h.get("x-forwarded-for");
  if (xff) {
    const firstIp = xff.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const xri = h.get("x-real-ip")?.trim();
  if (xri) {
    return xri;
  }

  return "unknown";
}

export async function getIpHash(): Promise<string> {
  const ip = await getClientIp();
  return hmacHex(getRateLimitSecret(), `ip:${ip}`);
}

export async function getEmailIpKeyHash(
  email: string,
  ipHash?: string
): Promise<string> {
  const resolvedIpHash = ipHash ?? (await getIpHash());
  return hmacHex(
    getRateLimitSecret(),
    `login:${lower(email)}:${resolvedIpHash}`
  );
}