import { IsDateString, IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { CardioActivity } from '../schemas/cardio.schema';

export class CreateCardioDto {
  @IsEnum(CardioActivity) activity: CardioActivity;
  @IsInt() @Min(1) @Max(1440) durationMinutes: number;
  @IsOptional() @IsNumber() @Min(0) @Max(500) distanceKm?: number;
  @IsOptional() @IsString() intensity?: 'easy' | 'moderate' | 'vigorous';
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
  @IsOptional() @IsDateString() performedAt?: string;
}
