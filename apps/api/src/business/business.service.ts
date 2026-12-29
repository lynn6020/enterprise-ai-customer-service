import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException
} from "@nestjs/common";

import {
  OrderRepository,
  LogisticsRepository,
  RefundRepository
} from "@enterprise/database";

@Injectable()
export class BusinessService {
  constructor(
    @Inject(OrderRepository)
    private readonly orders: OrderRepository,
    @Inject(LogisticsRepository)
    private readonly logistics: LogisticsRepository,
    @Inject(RefundRepository)
    private readonly refunds: RefundRepository
  ) {}

  async getOrder(tenantId: string, orderNo: string) {
    const order = await this.orders.findByOrderNo(
      tenantId,
      orderNo
    );

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return order;
  }

  async getLogistics(tenantId: string, orderNo: string) {
    const logistics = await this.logistics.findByOrderNo(
      tenantId,
      orderNo
    );

    if (!logistics) {
      throw new NotFoundException("Order not found");
    }

    return logistics;
  }

  async createRefund(
    tenantId: string,
    orderNo: string,
    amount: number,
    reason: string
  ) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException("Invalid refund amount");
    }

    try {
      const refund = await this.refunds.create(
        tenantId,
        orderNo,
        amount,
        reason
      );

      if (!refund) {
        throw new NotFoundException("Order not found");
      }

      return refund;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      if (error instanceof Error) {
        if (
          error.message.includes("does not allow refunds") ||
          error.message.includes("exceeds remaining")
        ) {
          throw new BadRequestException(error.message);
        }
      }

      throw error;
    }
  }
}