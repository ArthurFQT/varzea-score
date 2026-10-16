import "dotenv/config";

export const env = {
  databaseUrl: process.env.DATABASE_URL,
  port: Number(process.env.PORT || process.env.API_PORT || 3001),
};

export function requireDatabaseUrl() {
  if (!env.databaseUrl) {
    throw new Error("DATABASE_URL is required. Copy .env.example to .env and add the Neon connection string.");
  }

  return env.databaseUrl;
}
