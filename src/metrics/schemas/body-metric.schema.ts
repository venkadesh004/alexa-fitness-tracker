import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type BodyMetricDocument = HydratedDocument<BodyMetric>;

@Schema({ timestamps: true, collection: 'body_metrics' })
export class BodyMetric {
  @Prop({ required: true, index: true }) userId: string;
  @Prop({ required: true, min: 20, max: 350 }) weightKg: number;
  @Prop({ required: true, min: 100, max: 230 }) heightCm: number;
  @Prop({ min: 30, max: 250 }) waistCm?: number;
  @Prop({ required: true, index: true }) measuredAt: Date;
}
export const BodyMetricSchema = SchemaFactory.createForClass(BodyMetric);
BodyMetricSchema.index({ userId: 1, measuredAt: -1 });
