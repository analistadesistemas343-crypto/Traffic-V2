import { Injectable } from '@nestjs/common';
import { CreateCreateFileDto } from './dto/create-create-file.dto';
import { UpdateCreateFileDto } from './dto/update-create-file.dto';
import * as XLSX from 'xlsx';
import * as ExcelJS from 'exceljs';

@Injectable()
export class CreateFilesService {
  async createExcel(createCreateFileDto: CreateCreateFileDto[]) {

    const workbook = new ExcelJS.Workbook();
    
    const worksheet = workbook.addWorksheet('Traffic');

    const columnHeaders = Object.keys(createCreateFileDto[0]);

    const columns = columnHeaders.map((header) => ({
      header,
      key: header,
      width: 20,
    }));

    worksheet.columns = columns;

    worksheet.addRows(createCreateFileDto);

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);;
  }

  findAll() {
    return `This action returns all createFiles`;
  }

  findOne(id: number) {
    return `This action returns a #${id} createFile`;
  }

  update(id: number, updateCreateFileDto: UpdateCreateFileDto) {
    return `This action updates a #${id} createFile`;
  }

  remove(id: number) {
    return `This action removes a #${id} createFile`;
  }
}
