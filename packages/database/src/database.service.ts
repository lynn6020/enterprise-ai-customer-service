import {
  Pool,
  type PoolClient,
  type QueryResult,
  type QueryResultRow
} from "pg";
export class DatabaseService {
  private readonly pool: Pool;

  constructor(connectionString: string) {
    if (!connectionString) {
      throw new Error("DATABASE_URL is required");
    }

    this.pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000
    });

    this.pool.on("error", (error) => {
      console.error("[Database] Unexpected pool error:", error);
    });
  }

  async transaction<T>(
    callback: (client: PoolClient) => Promise<T>
    ): Promise<T> {
    const client = await this.pool.connect();

    try {
        await client.query("BEGIN");

        const result = await callback(client);

        await client.query("COMMIT");

        return result;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
    }

  async query<T extends QueryResultRow = QueryResultRow>(
    sql: string,
    values: unknown[] = []
  ): Promise<QueryResult<T>> {
    return this.pool.query<T>(sql, values);
  }

  async healthCheck(): Promise<boolean> {
    const result = await this.pool.query("SELECT 1 AS result");
    return result.rows[0]?.result === 1;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}