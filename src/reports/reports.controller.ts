import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}
  @Get('daily') daily(@Query('date') date?: string) { return this.service.daily(date); }
  @Get('weekly') weekly(@Query('date') date?: string) { return this.service.weekly(date); }
}
