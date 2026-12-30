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
  Inject,
  Module,
  ValidationPipe
} from "@nestjs/common";

import { NestFactory } from "@nestjs/core";

import { DatabaseModule } from "./database.module.js";
import { BusinessModule } from "./business/business.module.js";
import { ChatModule } from "./chat/chat.module.js";
import { BusinessController } from "./business/business.controller.js";

import { JwtAuthGuard } from "./auth/jwt-auth.guard.js";
import { RolesGuard } from "./auth/roles.guard.js";

import {
  Controller,
  Get
} from "@nestjs/common";

import { DatabaseService } from "@enterprise/database";

@Controller("health")
class HealthController {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService
  ) {}

  @Get()
  async check() {
    const connected = await this.database.healthCheck();

    return {
      success: connected,
      service: "enterprise-ai-customer-service",
      database: connected ? "connected" : "disconnected"
    };
  }
}

@Module({
  imports: [
    DatabaseModule,
    BusinessModule,
    ChatModule
  ],
  controllers: [
    BusinessController,
    HealthController
  ],
  providers: [
    JwtAuthGuard,
    RolesGuard
  ]
})
class AppModule {}


async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );

  app.enableCors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ]
});

  await app.listen(Number(process.env.PORT ?? 3000));

  console.log("API running: http://localhost:3000");
}

bootstrap();

