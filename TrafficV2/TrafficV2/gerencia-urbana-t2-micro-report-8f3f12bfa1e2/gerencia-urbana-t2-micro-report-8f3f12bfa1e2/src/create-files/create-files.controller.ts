import { Controller, Get, Post, Body, Patch, Param, Delete, Res } from '@nestjs/common';
import { CreateFilesService } from './create-files.service';
import { CreateCreateFileDto } from './dto/create-create-file.dto';
import { UpdateCreateFileDto } from './dto/update-create-file.dto';
import * as fs from 'fs';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Response } from 'express';

@Controller('createFiles')
export class CreateFilesController {
  constructor(private readonly createFilesService: CreateFilesService) {}

  @Post()
  @Auth()
  async createExcel(@Body() createCreateFileDto: CreateCreateFileDto[], @Res() res: Response) {
    const buffer = await this.createFilesService.createExcel(createCreateFileDto);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=excel-file.xlsx');
    res.send(buffer);
  }

    // ENDPOINT PARA VER PDF EN CONTRUCCION EN POSTMAN
  // @Post()
  // // @Auth()
  // // @HttpCode(constants.HTTP_STATUS_OK)
  // async create(@Body() createCreateFileDto: CreateCreateFileDto[], @Res() res) {
  //   const excelBuffer: any = await this.createFilesService.createExcel(createCreateFileDto);
  //   console.log('aqui');
  //   const filePath = 'example.xlsx';

  //   fs.writeFileSync(filePath, excelBuffer)
  //   return excelBuffer;
  //   // // Set HTTP response headers for excel download
  //   // res.setHeader('Content-Type', 'application/xlsx');
  //   // res.setHeader('Content-Disposition', 'attachment; filename="customized_output.xlsx"');
  //   // res.send(excelBuffer);
  // }

  @Get()
  findAll() {
    return this.createFilesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.createFilesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCreateFileDto: UpdateCreateFileDto) {
    return this.createFilesService.update(+id, updateCreateFileDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.createFilesService.remove(+id);
  }
}
