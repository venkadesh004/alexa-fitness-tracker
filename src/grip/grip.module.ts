import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Grip, GripSchema } from './schemas/grip.schema';
import { GripController } from './grip.controller';
import { GripService } from './grip.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Grip.name, schema: GripSchema }])],
  controllers: [GripController],
  providers: [GripService],
  exports: [GripService],
})
export class GripModule {}
