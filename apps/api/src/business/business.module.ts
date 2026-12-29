import { Module } from "@nestjs/common";
import { BusinessService } from "./business.service.js";

@Module({
  providers: [BusinessService],
  exports: [BusinessService]
})
export class BusinessModule {}