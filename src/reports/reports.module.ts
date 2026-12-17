import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Workout, WorkoutSchema } from '../workouts/schemas/workout.schema';
import { Cardio, CardioSchema } from '../cardio/schemas/cardio.schema';
import { Grip, GripSchema } from '../grip/schemas/grip.schema';
import { BodyMetric, BodyMetricSchema } from '../metrics/schemas/body-metric.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Workout.name, schema: WorkoutSchema },
      { name: Cardio.name, schema: CardioSchema },
      { name: Grip.name, schema: GripSchema },
      { name: BodyMetric.name, schema: BodyMetricSchema },
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
