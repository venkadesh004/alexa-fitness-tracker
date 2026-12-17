import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateGripDto } from './dto/create-grip.dto';
import { GripService } from './grip.service';

@Controller('grip')
export class GripController {
  constructor(private readonly service: GripService) {}
  @Post() create(@Body() dto: CreateGripDto) { return this.service.create(dto); }
  @Get() findAll(@Query('from') from?: string, @Query('to') to?: string) { return this.service.findAll(from, to); }
}
