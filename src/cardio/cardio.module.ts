import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Cardio, CardioSchema } from './schemas/cardio.schema';
import { CardioController } from './cardio.controller';
import { CardioService } from './cardio.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Cardio.name, schema: CardioSchema }])],
  controllers: [CardioController],
  providers: [CardioService],
  exports: [CardioService],
})
export class CardioModule {}
