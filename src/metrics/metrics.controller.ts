import { Body, Controller, Get, Post } from '@nestjs/common';
import { CreateWeightDto } from './dto/create-weight.dto';
import { MetricsService } from './metrics.service';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly service: MetricsService) {}
  @Post('weight') createWeight(@Body() dto: CreateWeightDto) { return this.service.createWeight(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Get('latest') latest() { return this.service.latest(); }
}
