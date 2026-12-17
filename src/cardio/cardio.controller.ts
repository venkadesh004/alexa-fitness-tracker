import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CardioService } from './cardio.service';
import { CreateCardioDto } from './dto/create-cardio.dto';

@Controller('cardio')
export class CardioController {
  constructor(private readonly service: CardioService) {}
  @Post() create(@Body() dto: CreateCardioDto) { return this.service.create(dto); }
  @Get() findAll(@Query('from') from?: string, @Query('to') to?: string) { return this.service.findAll(from, to); }
  @Get('today') today() { return this.service.today(); }
}
