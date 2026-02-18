import { Controller, Get, Post, Param,  UseInterceptors, UploadedFile, BadRequestException, Body, UploadedFiles, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Res, StreamableFile, Headers } from '@nestjs/common';
import { UploadService } from './upload.service';
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { fileFilter } from '../helpers/fileFilter.helper';
import { CreateUploadDto } from './dto/create-upload.dto';
import { createReadStream } from 'fs';
import { join } from 'path';
import type { Response } from 'express';
import { FilePathDto } from './dto/files-path.dto';
import { Base64 } from 'aws-sdk/clients/ecr';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('file')
  @UseInterceptors( FileInterceptor('file', {
    fileFilter: fileFilter,
  }))
  uploadFile( @UploadedFile() file: Express.Multer.File, @Body() atributes: CreateUploadDto) {
    if ( !file ) throw new BadRequestException('Make sure that file is a image')
    return this.uploadService.uploadFile( file, atributes );
  }

  @Post('pdf')
  uploadFile2( @Body() atributes: CreateUploadDto ) {
    return this.uploadService.uploadFile2( atributes );
  }

  @Post('multifiles')
  @UseInterceptors(FilesInterceptor('files', 100, {
    fileFilter: fileFilter,
  }))
  uploadMultiFiles(files: Array<Express.Multer.File>, @Body() atributes: CreateUploadDto) {
    if ( !files ) throw new BadRequestException('Make sure that file is a images')
    return this.uploadService.uploadMultiFile( files, atributes );
  }


  @Get(':id')
  async listFilesS3( @Param('id') id: string, @Headers() folder: string ) {
    return await this.uploadService.findAll(id, folder['x-folder']);
  }

  @Post('byname/file')
  async getFileByName(@Body() params: FilePathDto) {
    const { mimetype, filename, option } = params;
    const file: any = await this.uploadService.findOne(filename, option);
    const reponse = {
      base64: file,
      filename: filename.split('/')[1],
      mimetype,
      type: filename.split('/')[2].split('.')[0].split('_')[1]
    }
    return reponse;
  }

}
