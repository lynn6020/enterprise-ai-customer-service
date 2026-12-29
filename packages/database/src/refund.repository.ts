import type { DatabaseService } from "./database.service.js";
import { randomUUID } from "node:crypto";
export interface RefundDetail {
  id: string;
  refund_no: string;
  order_no: string;
  amount: string;
  status: string;
  created_at: Date;
}

export class RefundRepository {
  constructor(
    private readonly database: DatabaseService
  ) {}

  async create(
    tenantId: string,
    orderNo: string,
    amount: number,
    reason: string
  ): Promise<RefundDetail | null> {
    return this.database.transaction(async (client) => {
      const orderResult = await client.query<{
        id: string;
        total_amount: string;
        status: string;
      }>(
        `
        SELECT id, total_amount, status
        FROM ecs_orders
        WHERE tenant_id = $1
          AND order_no = $2
        FOR UPDATE
        `,
        [tenantId, orderNo]
      );

      const order = orderResult.rows[0];

      if (!order) {
        return null;
      }

      if (!["shipped", "delivered"].includes(order.status)) {
        throw new Error("Current order status does not allow refunds");
      }

      const refundSumResult = await client.query<{
        total: string;
      }>(
        `
        SELECT COALESCE(SUM(amount), 0) AS total
        FROM ecs_refunds
        WHERE tenant_id = $1
          AND order_id = $2
          AND status NOT IN ('rejected', 'cancelled')
        `,
        [tenantId, order.id]
      );

      const refundedAmount = Number(refundSumResult.rows[0]?.total ?? 0);
      const totalAmount = Number(order.total_amount);

      if (refundedAmount + amount > totalAmount) {
        throw new Error("Refund amount exceeds remaining order amount");
      }

      const refundNo = `RF-${crypto.randomUUID()}`;

      const result = await client.query<RefundDetail>(
        `
        INSERT INTO ecs_refunds (
          tenant_id,
          order_id,
          refund_no,
          amount,
          reason,
          status
        )
        VALUES ($1, $2, $3, $4, $5, 'pending')
        RETURNING
          id,
          refund_no,
          $6::text AS order_no,
          amount,
          status,
          created_at
        `,
        [tenantId, order.id, refundNo, amount, reason, orderNo]
      );

      return result.rows[0] ?? null;
    });
  }
}