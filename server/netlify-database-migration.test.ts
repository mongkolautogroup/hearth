import { NetlifyDB } from "@netlify/database-dev";
import { Client } from "pg";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let database: NetlifyDB;
let client: Client;

beforeAll(async () => {
  database = new NetlifyDB();
  const connectionString = await database.start();
  await database.applyMigrations(
    resolve(process.cwd(), "netlify/database/migrations"),
  );

  client = new Client({ connectionString });
  await client.connect();
});

afterAll(async () => {
  await client?.end();
  await database?.stop();
});

describe("Netlify Database baseline migration", () => {
  it("creates all Hearth data tables", async () => {
    const { rows } = await client.query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public'
       ORDER BY table_name`,
    );

    expect(rows.map(row => row.table_name)).toEqual([
      "blocks",
      "chat_messages",
      "date_plans",
      "matches",
      "profiles",
      "safety_reports",
      "swipes",
      "user_ratings",
      "users",
      "verification_requests",
    ]);
  });

  it("enforces safe relationship and rating constraints", async () => {
    const firstUser = await client.query<{ id: string }>(
      `INSERT INTO users (identity_id, email) VALUES ('identity-one', 'one@example.test') RETURNING id`,
    );
    const secondUser = await client.query<{ id: string }>(
      `INSERT INTO users (identity_id, email) VALUES ('identity-two', 'two@example.test') RETURNING id`,
    );

    const firstId = firstUser.rows[0]?.id;
    const secondId = secondUser.rows[0]?.id;
    expect(firstId).toBeDefined();
    expect(secondId).toBeDefined();

    await expect(
      client.query(
        `INSERT INTO matches (first_user_id, second_user_id) VALUES ($1, $2)`,
        [secondId, firstId],
      ),
    ).rejects.toThrow();

    const pair = [firstId, secondId].sort();
    const match = await client.query<{ id: string }>(
      `INSERT INTO matches (first_user_id, second_user_id) VALUES ($1, $2) RETURNING id`,
      pair,
    );

    await expect(
      client.query(
        `INSERT INTO user_ratings (author_user_id, target_user_id, match_id, rating)
         VALUES ($1, $2, $3, 6)`,
        [firstId, secondId, match.rows[0]?.id],
      ),
    ).rejects.toThrow();
  });
});
