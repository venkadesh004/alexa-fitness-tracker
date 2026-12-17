import { IsDateString, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateGripDto {
  @IsOptional() @IsString() @MaxLength(80) exercise?: string;
  @IsIn(['left', 'right', 'both']) hand: 'left' | 'right' | 'both';
  @IsInt() @Min(1) @Max(20) sets: number;
  @IsInt() @Min(1) @Max(500) repetitions: number;
  @IsOptional() @IsInt() @Min(0) @Max(600) holdSeconds?: number;
  @IsOptional() @IsString() @MaxLength(300) notes?: string;
  @IsOptional() @IsDateString() performedAt?: string;
}
