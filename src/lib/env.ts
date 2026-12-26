function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing environment variable: ${name}. Add it to .env.local and restart the dev server.`
    );
  }
  return value;
}

export const env = {
  get databaseUrl() {
    return required("DATABASE_URL", process.env.DATABASE_URL);
  },
  get directUrl() {
    return required("DIRECT_URL", process.env.DIRECT_URL);
  },
  get sessionSecret() {
    return required("SESSION_SECRET", process.env.SESSION_SECRET);
  },
  get rateLimitSecret() {
    return required(
      "RATE_LIMIT_SECRET",
      process.env.RATE_LIMIT_SECRET
    );
  },
  };