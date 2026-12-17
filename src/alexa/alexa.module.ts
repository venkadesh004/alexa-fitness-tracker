
import { Module } from '@nestjs/common';

import { AlexaController } from './alexa.controller';
import { AlexaService } from './alexa.service';

import { WorkoutsModule } from '../workouts/workouts.module';
import { CardioModule } from '../cardio/cardio.module';
import { GripModule } from '../grip/grip.module';
import { MetricsModule } from '../metrics/metrics.module';
import { ReportsModule } from '../reports/reports.module';

@Module({
  imports: [
    WorkoutsModule,
    CardioModule,
    GripModule,
    MetricsModule,
    ReportsModule,
  ],
  controllers: [AlexaController],
  providers: [AlexaService],
})
export class AlexaModule {}
