import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CardioDocument = HydratedDocument<Cardio>;

export enum CardioActivity {
  WALKING = 'walking',
  RUNNING = 'running',
  CYCLING = 'cycling',
  SWIMMING = 'swimming',
  OTHER = 'other',
}

@Schema({ timestamps: true, collection: 'cardio_logs' })
export class Cardio {
  @Prop({ required: true, index: true }) userId: string;
  @Prop({ required: true, enum: Object.values(CardioActivity) }) activity: CardioActivity;
  @Prop({ required: true, min: 1 }) durationMinutes: number;
  @Prop({ min: 0 }) distanceKm?: number;
  @Prop({ enum: ['easy', 'moderate', 'vigorous'], default: 'easy' }) intensity: string;
  @Prop({ trim: true, maxlength: 500 }) notes?: string;
  @Prop({ required: true, index: true }) performedAt: Date;
}

export const CardioSchema = SchemaFactory.createForClass(Cardio);
CardioSchema.index({ userId: 1, performedAt: -1 });
