import {
  IsString,
  MinLength,
  MaxLength
} from "class-validator";

export class CreateConversationDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  title!: string;
}