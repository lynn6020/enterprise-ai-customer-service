import "reflect-metadata";

import {
  Controller,
  Get,
  Module
} from "@nestjs/common";

import { NestFactory } from "@nestjs/core";

@Controller("health")
class HealthController {
  @Get()
  check() {
    return {
      success: true,
      service: "enterprise-ai-customer-service",
      status: "running"
    };
  }
}

@Module({
  controllers: [HealthController]
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  await app.listen(3000);

  console.log("API running: http://localhost:3000");
}

bootstrap();