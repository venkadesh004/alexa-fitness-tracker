import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WorkoutDocument = HydratedDocument<Workout>;

export enum FitnessPillar {
  STRENGTH = 'strength',
  CORE = 'core',
  POSTURE = 'posture',
  GRIP = 'grip',
  MOBILITY = 'mobility',
}

@Schema({ timestamps: true, collection: 'workout_logs' })
export class Workout {
  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true, trim: true, lowercase: true })
  exercise: string;

  @Prop({ required: true, enum: Object.values(FitnessPillar) })
  pillar: FitnessPillar;

  @Prop({ required: true, min: 1 })
  sets: number;

  @Prop({ required: true, min: 1 })
  repetitions: number;

  @Prop({ min: 0 })
  durationSeconds?: number;

  @Prop({ trim: true, maxlength: 500 })
  notes?: string;

  @Prop({ required: true, index: true })
  performedAt: Date;
}

export const WorkoutSchema = SchemaFactory.createForClass(Workout);
WorkoutSchema.index({ userId: 1, performedAt: -1 });
