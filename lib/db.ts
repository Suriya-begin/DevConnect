import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

let connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is missing. Set it in .env.local to a Postgres connection string.",
  );
}

// Fix for pg SSL warning: replace sslmode=require with sslmode=verify-full
if (connectionString.includes("sslmode=require")) {
  connectionString = connectionString.replace("sslmode=require", "sslmode=verify-full");
}

if (!/^postgres(ql)?:\/\//i.test(connectionString)) {
  throw new Error(
    `DATABASE_URL must be a Postgres connection string (postgres:// or postgresql://). Received: ${connectionString}`,
  );
}

const needsSsl = /(\.|^)neon\.tech(?=[:/?]|$)/i.test(connectionString);

const pool = new Pool({
  connectionString,
  connectionTimeoutMillis: 5_000,
  ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : null),
});

export const db = drizzle(pool);