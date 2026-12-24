import pg from "pg";
import config from "./index.js";

const { Pool } = pg;

const isNeon = config.connection_string.includes("neon.tech");

export const pool = new Pool({
  connectionString: config.connection_string,
  ...(isNeon ? { ssl: true } : {}),
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});
