import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Res } from '@nestjs/common';
import { ReportSubpoenaService } from './report-subpoena.service';
import { CreateReportSubpoenaDto } from './dto/create-report-subpoena.dto';
import { UpdateReportSubpoenaDto } from './dto/update-report-subpoena.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Response } from 'express';
import * as Papa from 'papaparse';

@Controller('reportSubpoena')
export class ReportSubpoenaController {
  constructor(private readonly reportSubpoenaService: ReportSubpoenaService) {}

  // @Post()
  // create(@Body() createReportSubpoenaDto: CreateReportSubpoenaDto) {
  //   return this.reportSubpoenaService.create(createReportSubpoenaDto);
  // }

  @Post()
  @Auth()
  findAll(@Query() paginationDto: PaginationDto, @Body() createReportSubpoenaDto: CreateReportSubpoenaDto) {
    return this.reportSubpoenaService.findBySubpoenaReport(paginationDto, createReportSubpoenaDto);
  }

  @Post("generate/excel")
  @Auth()
  async generateExcel(@Query() paginationDto: PaginationDto, @Body() createReportSubpoenaDto: CreateReportSubpoenaDto, @Res() res: Response) {
    const data = await this.reportSubpoenaService.generateExcelService(paginationDto, createReportSubpoenaDto);
    const csv = Papa.unparse(data);
    res.setHeader('Content-Disposition', 'attachment; filename=data.csv');
    res.setHeader('Content-Type', 'text/csv');
    res.send(csv);
  }

  @Post('chart')
  @Auth()
  findAllReportSupoenaChart(@Query() paginationDto: PaginationDto, @Body() createReportSubpoenaDto: CreateReportSubpoenaDto) {
    return this.reportSubpoenaService.chartReport(paginationDto, createReportSubpoenaDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reportSubpoenaService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateReportSubpoenaDto: UpdateReportSubpoenaDto) {
    return this.reportSubpoenaService.update(+id, updateReportSubpoenaDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reportSubpoenaService.remove(+id);
  }

  
  @Get('/runt/token')
  @Auth()
  getTokenRunt() {
    return this.reportSubpoenaService.getTokenRunt();
  }

  @Post('/runt/plate')
  @Auth()
  getInfoPlateRunt(@Body() createCreateSubpoenaDto: any, token: string) {
    return this.reportSubpoenaService.getInfoRuntPlate(createCreateSubpoenaDto, token);
  }
}
