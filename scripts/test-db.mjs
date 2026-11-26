
import "dotenv/config";
import { neon } from "@neondatabase/serverless";

async function testDatabase() {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is missing from .env");
    }

    const sql = neon(process.env.DATABASE_URL);

    // Check database connection
    const connection = await sql.query(
      "SELECT current_database() AS database"
    );

    console.log("Database connection successful!");
    console.log("Database:", connection[0].database);

    // Check reservations table
    const result = await sql.query(
      "SELECT COUNT(*)::int AS total FROM reservations"
    );

    console.log("Reservations table found!");
    console.log("Current reservations:", result[0].total);

  } catch (error) {
    console.error("Database connection failed!");
    console.error(error.message);
    process.exitCode = 1;
  }
}

testDatabase();
