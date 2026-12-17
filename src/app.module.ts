
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { CommonModule } from './common/common.module';
import { WorkoutsModule } from './workouts/workouts.module';
import { CardioModule } from './cardio/cardio.module';
import { GripModule } from './grip/grip.module';
import { MetricsModule } from './metrics/metrics.module';
import { ReportsModule } from './reports/reports.module';
import { AlexaModule } from './alexa/alexa.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>(
          'MONGODB_URI',
          'mongodb://127.0.0.1:27017/athena_fitness',
        ),
      }),
    }),

    CommonModule,
    WorkoutsModule,
    CardioModule,
    GripModule,
    MetricsModule,
    ReportsModule,
    AlexaModule,
  ],
})
export class AppModule {}
