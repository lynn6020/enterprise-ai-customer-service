import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  UseGuards
} from "@nestjs/common";

import { BusinessService } from "./business.service.js";
import { CreateRefundDto } from "./dto/create-refund.dto.js";

import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { CurrentUser } from "../auth/current-user.decorator.js";

import type { AuthContext } from "../auth/auth.types.js";

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin", "agent")
export class BusinessController {
  constructor(
    @Inject(BusinessService)
    private readonly businessService: BusinessService
  ) {}

  @Get("orders/:orderNo")
  async getOrder(
    @Param("orderNo") orderNo: string,
    @CurrentUser() user: AuthContext
  ) {
    const data = await this.businessService.getOrder(
      user.tenantId,
      orderNo
    );

    return {
      success: true,
      data
    };
  }

  @Get("orders/:orderNo/logistics")
  async getLogistics(
    @Param("orderNo") orderNo: string,
    @CurrentUser() user: AuthContext
  ) {
    const data = await this.businessService.getLogistics(
      user.tenantId,
      orderNo
    );

    return {
      success: true,
      data
    };
  }

  @Post("orders/:orderNo/refunds")
  async createRefund(
    @Param("orderNo") orderNo: string,
    @Body() body: CreateRefundDto,
    @CurrentUser() user: AuthContext
  ) {
    const data = await this.businessService.createRefund(
      user.tenantId,
      orderNo,
      body.amount,
      body.reason
    );

    return {
      success: true,
      data
    };
  }
}