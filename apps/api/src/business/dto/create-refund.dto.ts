import {
  IsNumber,
  IsString,
  Min,
  MinLength,
  MaxLength
} from "class-validator";

import { Type } from "class-transformer";

export class CreateRefundDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount!: number;

  @IsString()
  @MinLength(2)
  @MaxLength(500)
  reason!: string;
}