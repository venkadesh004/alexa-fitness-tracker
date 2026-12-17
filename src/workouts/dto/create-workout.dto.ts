import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { FitnessPillar } from '../schemas/workout.schema';

export class CreateWorkoutDto {
  @IsString()
  @MaxLength(80)
  exercise: string;

  @IsEnum(FitnessPillar)
  pillar: FitnessPillar;

  @IsInt()
  @Min(1)
  @Max(30)
  sets: number;

  @IsInt()
  @Min(1)
  @Max(1000)
  repetitions: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(86400)
  durationSeconds?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @IsOptional()
  @IsDateString()
  performedAt?: string;
}
