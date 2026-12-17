import { IsDateString, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class CreateWeightDto {
  @IsNumber() @Min(20) @Max(350) weightKg: number;
  @IsOptional() @IsNumber() @Min(100) @Max(230) heightCm?: number;
  @IsOptional() @IsNumber() @Min(30) @Max(250) waistCm?: number;
  @IsOptional() @IsDateString() measuredAt?: string;
}
