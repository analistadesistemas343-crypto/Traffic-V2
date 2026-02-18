import { Controller, Get, Post, Body, Patch, Param, Delete, Res, Headers, HttpCode } from '@nestjs/common';
import { GeneratePdfService } from './generate-pdf.service';
import { CreateGeneratePdfDto } from './dto/create-generate-pdf.dto';
import { UpdateGeneratePdfDto, UpdateCertifiedPdfDto } from './dto/update-generate-pdf.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { constants } from 'http2';
import { EditedGeneratedPdfDto } from './dto/edite-generate-pdf.dto';

@Controller('generatePdf')
export class GeneratePdfController {
  constructor(private readonly generatePdfService: GeneratePdfService) {}
  // ENDPOINT PARA ENVIAR PATH AL FRONT PARA GUARDAR EN BASE DE DATOS
  @Post()
  @Auth()
  create(@Body() createGeneratePdfDto: CreateGeneratePdfDto, @Headers() {authorization}: any) {
    return this.generatePdfService.create(createGeneratePdfDto, authorization);
  }

  // ENDPOINT PARA VER PDF EN CONTRUCCION EN POSTMAN
  // @Post()
  // @Auth()
  // @HttpCode(constants.HTTP_STATUS_OK)
  // async create(@Body() createGeneratePdfDto: CreateGeneratePdfDto, @Res() res, @Headers() {authorization}: any) {
  //   // return this.generatePdfService.create(createGeneratePdfDto);

  //   const pdfBuffer = await this.generatePdfService.create(createGeneratePdfDto, authorization);

  //   // Set HTTP response headers for PDF download
  //   res.setHeader('Content-Type', 'application/pdf');
  //   res.setHeader('Content-Disposition', 'attachment; filename="customized_output.pdf"');
  //   res.send(pdfBuffer);
  // }



  @Patch()
  @Auth()
  editPdfFromCreated(@Body() createGeneratePdfDto: EditedGeneratedPdfDto, @Headers() {authorization}: any) {
    return this.generatePdfService.editCreatedPdf(createGeneratePdfDto, authorization);
  }

  // @Patch()
  // @Auth()
  // async editPdfFromCreated(@Body() createGeneratePdfDto: EditedGeneratedPdfDto, @Res() res, @Headers() {authorization}: any) {
  //      // return this.generatePdfService.create(createGeneratePdfDto);

  //   const pdfBuffer = await this.generatePdfService.editCreatedPdf(createGeneratePdfDto, authorization);

  //   // Set HTTP response headers for PDF download
  //   res.setHeader('Content-Type', 'application/pdf');
  //   res.setHeader('Content-Disposition', 'attachment; filename="customized_output.pdf"');
  //   res.send(pdfBuffer);
  // }

  @Patch('/certificates')
  @Auth()
  editPdfFromCertified(@Body() createGeneratePdfDto: UpdateCertifiedPdfDto, @Headers() {authorization}: any) {
    return this.generatePdfService.editCertificatePdf(createGeneratePdfDto, authorization);
  }

  // @Patch('/certificates')
  // @Auth()
  // async editPdfFromCertified(@Body() createGeneratePdfDto: UpdateCertifiedPdfDto, @Res() res, @Headers() {authorization}: any) {
  //      // return this.generatePdfService.create(createGeneratePdfDto);

  //   const pdfBuffer = await this.generatePdfService.editCertificatePdf(createGeneratePdfDto, authorization);

  //   // Set HTTP response headers for PDF download
  //   res.setHeader('Content-Type', 'application/pdf');
  //   res.setHeader('Content-Disposition', 'attachment; filename="customized_output.pdf"');
  //   res.send(pdfBuffer);
  // }
}
