import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { DashboardService } from './dashboard.service';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('/all-states')
  @Auth()
  getAllStates() {
    return this.dashboardService.getAllStates();
  }

  @Get('/all-by-days-mini')
  @Auth()
  getAllSubpoenasGraphiMini() {
    return this.dashboardService.getAllSubpoenasGraphiMini();
  }

  @Get('/all-tops')
  @Auth()
  getAllTopSubpoenaAndInfractor() {
    return this.dashboardService.getAllTopSubpoenaAndInfractor();
  }
}
