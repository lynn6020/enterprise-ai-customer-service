import "reflect-metadata";

import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Load the repo-root `.env` regardless of the process working directory
// (pnpm runs this package's scripts from apps/api, not the repo root).
config({
  path: resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../../../.env"
  )
});

import {
  Controller,
  Get,
  Inject,
  Module,
  Param,
  Query
} from "@nestjs/common";

import { NestFactory } from "@nestjs/core";

import {
  DatabaseService,
  OrderRepository
} from "@enterprise/database";

import { DatabaseModule } from "./database.module.js";

const TENANT_ID =
  "10000000-0000-4000-8000-000000000001";

@Controller()
class AppController {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
    @Inject(OrderRepository)
    private readonly orderRepository: OrderRepository
  ) {}

  @Get("health")
  async health() {
    const databaseConnected =
      await this.database.healthCheck();

    return {
      success: databaseConnected,
      service: "enterprise-ai-customer-service",
      database: databaseConnected ? "connected" : "disconnected"
    };
  }

  @Get("orders/:orderNo")
  async getOrder(
    @Param("orderNo") orderNo: string,
    @Query("tenantId") tenantId: string
  ) {
    const order = await this.orderRepository.findByOrderNo(
      tenantId,
      orderNo
    );

    return {
      success: true,
      data: order
    };
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AppController]
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();

  await app.listen(Number(process.env.PORT ?? 3000));

  console.log("API running: http://localhost:3000");
}

bootstrap();