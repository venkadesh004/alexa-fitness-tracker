import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type GripDocument = HydratedDocument<Grip>;

@Schema({ timestamps: true, collection: 'grip_logs' })
export class Grip {
  @Prop({ required: true, index: true }) userId: string;
  @Prop({ required: true, default: 'hand-gripper' }) exercise: string;
  @Prop({ required: true, enum: ['left', 'right', 'both'] }) hand: string;
  @Prop({ required: true, min: 1 }) sets: number;
  @Prop({ required: true, min: 1 }) repetitions: number;
  @Prop({ min: 0 }) holdSeconds?: number;
  @Prop({ trim: true, maxlength: 300 }) notes?: string;
  @Prop({ required: true, index: true }) performedAt: Date;
}

export const GripSchema = SchemaFactory.createForClass(Grip);
GripSchema.index({ userId: 1, performedAt: -1 });
