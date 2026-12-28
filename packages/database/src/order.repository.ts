import type { DatabaseService } from "./database.service.js";

export interface OrderDetail {
  id: string;
  order_no: string;
  status: string;
  total_amount: string;
  customer_name: string;
  tracking_number: string | null;
  logistics_status: string | null;
}

export class OrderRepository {
  constructor(
    private readonly database: DatabaseService
  ) {}

  async findByOrderNo(
    tenantId: string,
    orderNo: string
  ): Promise<OrderDetail | null> {
    const result = await this.database.query<OrderDetail>(
      `
      SELECT
        o.id,
        o.order_no,
        o.status,
        o.total_amount,
        c.name AS customer_name,
        l.tracking_number,
        l.status AS logistics_status
      FROM ecs_orders o

      JOIN ecs_customers c
        ON c.id = o.customer_id
       AND c.tenant_id = o.tenant_id

      LEFT JOIN ecs_logistics l
        ON l.order_id = o.id
       AND l.tenant_id = o.tenant_id

      WHERE o.tenant_id = $1
        AND o.order_no = $2

      LIMIT 1
      `,
      [tenantId, orderNo]
    );

    return result.rows[0] ?? null;
  }
}