import type { DatabaseService } from "./database.service.js";

export interface LogisticsDetail {
  order_no: string;
  order_status: string;
  tracking_number: string | null;
  carrier: string | null;
  logistics_status: string | null;
  estimated_delivery_at: Date | null;
  delivered_at: Date | null;
}

export class LogisticsRepository {
  constructor(
    private readonly database: DatabaseService
  ) {}

  async findByOrderNo(
    tenantId: string,
    orderNo: string
  ): Promise<LogisticsDetail | null> {
    const result = await this.database.query<LogisticsDetail>(
      `
      SELECT
        o.order_no,
        o.status AS order_status,
        l.tracking_number,
        l.carrier,
        l.status AS logistics_status,
        l.estimated_delivery_at,
        l.delivered_at
      FROM ecs_orders o
      LEFT JOIN ecs_logistics l
        ON l.tenant_id = o.tenant_id
       AND l.order_id = o.id
      WHERE o.tenant_id = $1
        AND o.order_no = $2
      LIMIT 1
      `,
      [tenantId, orderNo]
    );

    return result.rows[0] ?? null;
  }
}