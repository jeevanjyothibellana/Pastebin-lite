
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

export async function testDatabaseConnection() {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("Neon database connected successfully!");
    console.log("Database time:", result.rows[0].now);
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
}


export async function createPastesTable() {
  const query = `
    CREATE TABLE IF NOT EXISTS pastes (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ,
      max_views INTEGER CHECK (max_views IS NULL OR max_views >= 1),
      views INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0)
    );
  `;

  await pool.query(query);
  console.log("Pastes table is ready!");
}

export default pool;

