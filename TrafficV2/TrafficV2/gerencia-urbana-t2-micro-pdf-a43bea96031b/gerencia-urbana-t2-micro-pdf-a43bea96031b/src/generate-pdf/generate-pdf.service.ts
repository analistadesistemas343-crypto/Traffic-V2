import { Injectable, Logger } from '@nestjs/common';
import { CreateGeneratePdfDto } from './dto/create-generate-pdf.dto';
import { UpdateGeneratePdfDto, UpdateCertifiedPdfDto } from './dto/update-generate-pdf.dto';
import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import * as fs from 'fs';
import * as path from 'path';
import { cordenadasMes, cordenadasPlaca } from 'src/utils/dictPDF';
import fetch from 'node-fetch';

import { cordenadasHora, cordenadasMinutos, cordenadasTipoVia, cordenadasTipoVia2, cordenadasPlacaNumeros, cordenadasLetrasInfraccion, cordenadasInfraccionesNumeros, cordenadasPlacaMoto, tipoVehiculo, claseServicio, modalidadDeTransporte, tipoDeDocumento } from '../utils/dictPDF';
import { HttpService } from '@nestjs/axios';
import { UploadServiceApi } from '../apis/upload.api';
import { handleDbException, generateBarCode } from '../helpers/funtions';
import { EditedGeneratedPdfDto } from './dto/edite-generate-pdf.dto';
import { AwsService } from '../apis/aws';
@Injectable()
export class GeneratePdfService {
  private readonly logger = new Logger('GeneratePdfService');

  private http = new HttpService();
  private uploadService = new UploadServiceApi(this.http);
  public awsService = new AwsService();

  async create(createGeneratePdfDto: CreateGeneratePdfDto, token: string): Promise<any> {
    let { logoheaders, fecha, placa, configCamera, ciudad, codeInfraction, evidencias, secretarieConfig, idComparendo, idComparendoFolderS3 }: any = createGeneratePdfDto;


    try {
      const templatePath = path.join(__dirname, 'template', 'comparendo_template.pdf');
      const templatePdfBuffer: any = fs.readFileSync(templatePath);
      const pdfDoc = await PDFDocument.load(templatePdfBuffer);
      const [page, page2] = pdfDoc.getPages();
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

      // Create a new PDF document using pdf-lib

      // PAGE 0
      const base64Image = logoheaders[0].fileBase64; // Replace with your actual base64 image
      const logoimageBytes = Uint8Array.from(Buffer.from(base64Image.split(',')[1], 'base64')); // Decode the base64 image

      const pngImage = await pdfDoc.embedPng(logoimageBytes)
      // Add content to the PDF
      const jpgDims = pngImage.scale(0.7);



      const fecha1 = fecha.split(' ')[0].trim().split('-');
      const horaAndMinute = fecha.split(' ')[1].trim().split(':');
      // SECCION 1. FECHA Y HORA

      // anio
      page.drawText(fecha1[0], {
        x: 28,
        y: 735,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })
      // dia
      page.drawText(fecha1[2], {
        x: 32,
        y: 713,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })

      // mes
      page.drawCircle({
        x: cordenadasMes[fecha1[1]]?.x,
        y: cordenadasMes[fecha1[1]]?.y,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })

      // Hora
      page.drawCircle({
        x: cordenadasHora[horaAndMinute[0]]?.x,
        y: cordenadasHora[horaAndMinute[0]]?.y,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })

      // Minutos
      let minute = '';
      if (Number(horaAndMinute[1]) >= 0 && Number(horaAndMinute[1]) <= 9) {
        minute = '00'
      } else if (Number(horaAndMinute[1]) >= 10 && Number(horaAndMinute[1]) <= 19) {
        minute = '10'
      } else if (Number(horaAndMinute[1]) >= 20 && Number(horaAndMinute[1]) <= 29) {
        minute = '20'
      } else if (Number(horaAndMinute[1]) >= 30 && Number(horaAndMinute[1]) <= 39) {
        minute = '30'
      } else if (Number(horaAndMinute[1]) >= 40 && Number(horaAndMinute[1]) <= 49) {
        minute = '40'
      } else {
        minute = '50'
      }
      page.drawCircle({
        x: cordenadasMinutos[minute]?.x,
        y: cordenadasMinutos[minute]?.y,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })


      // SECCION 2. LUGAR DE LA INFRACCION


      // via principal - tipo via

      page.drawCircle({
        x: cordenadasTipoVia[configCamera.pri_tipo_via]?.x,
        y: cordenadasTipoVia[configCamera.pri_tipo_via]?.y,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })

      // via principal - numero o nombre

      page.drawText(configCamera.pri_via.toUpperCase(), {
        x: 85,
        y: 666,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })

      // via secundaria - tipo via

      page.drawCircle({
        x: cordenadasTipoVia2[configCamera.sec_tipo_via]?.x,
        y: cordenadasTipoVia2[configCamera.sec_tipo_via]?.y,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })

      // via secundaria - numero o nombre

      page.drawText(configCamera.sec_via.toUpperCase(), {
        x: 286,
        y: 666,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })


      // Municipio - rectángulo: x 415–505, y 665–680; texto centrado horizontal y verticalmente
      const ciudadText = ciudad.toUpperCase();
      const municipioBoxMaxWidth = 505 - 415;
      const municipioBoxMaxHeight = 680 - 665;
      const municipioBaseSize = 8;
      const ciudadWidth = helveticaFont.widthOfTextAtSize(ciudadText, municipioBaseSize);
      const municipioFontSize =
        ciudadWidth > municipioBoxMaxWidth
          ? municipioBaseSize * (municipioBoxMaxWidth / ciudadWidth)
          : municipioBaseSize;
      const ciudadWidthAtSize = helveticaFont.widthOfTextAtSize(ciudadText, municipioFontSize);
      const municipioX = 415 + (municipioBoxMaxWidth - ciudadWidthAtSize) / 2;
      const municipioY = 665 + (municipioBoxMaxHeight - municipioFontSize) / 2;
      page.drawText(ciudadText, {
        x: municipioX,
        y: municipioY,
        size: municipioFontSize,
        color: rgb(0, 0, 0),
        font: helveticaFont,
      });

      // Localidad


      page.drawText(configCamera.localidad, {
        x: 520,
        y: 670,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })


      // LOGOS1
      page.drawImage(pngImage, {
        x: page.getWidth() / 2 - jpgDims.width / 2 + 170,
        y: page.getHeight() / 2 - jpgDims.height / 2 + 350,
        width: jpgDims.width,
        height: jpgDims.height,
      });


      // PAGE 2
      const base64Image2 = logoheaders[1].fileBase64; // Replace with your actual base64 image
      const logoimageBytes2 = Uint8Array.from(Buffer.from(base64Image2.split(',')[1], 'base64')); // Decode the base64 image

      const pngImage2 = await pdfDoc.embedPng(logoimageBytes2)
      // Add content to the PDF
      const jpgDims2 = pngImage2.scale(0.9);

      // HEADERS PAGE 2
      // LOGOS2

      page2.drawImage(pngImage2, {
        x: page2.getWidth() / 2 - jpgDims2.width / 2 - 220,
        y: page2.getHeight() / 2 - jpgDims.height / 2 + 355,
        width: jpgDims2.width,
        height: jpgDims2.height,
      });

      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      // TEXTO ARRIBA DEL CODIGO DE BARRAS
      page2.drawText(secretarieConfig.name, {
        x: 240,
        y: 780,
        size: 12,
        color: rgb(0, 0, 0), // Black color
        font: boldFont
      });



      // Ciudad form 1
      page2.drawText(ciudad.toUpperCase(), {
        x: 18,
        y: 598,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })


      // INFORMACION DEL LUGAR DE LA INFRACCION - FORM 2

      // Ciudad form 2
      page2.drawText(ciudad.toUpperCase(), {
        x: 54,
        y: 550,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })
      // fecha
      const fecha2 = fecha.split(' ')[0].trim()
      page2.drawText(fecha2.toUpperCase(), {
        x: 54,
        y: 537,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })


      // Ciudad form 3
      page2.drawText(ciudad.toUpperCase(), {
        x: 173,
        y: 440,
        size: 6.5,
        color: rgb(0, 0, 0), // Black color
      })


      // PARRAFO DE CODIGO CON DIRECCION DE LA CAMARA

      page2.drawText(`Su vehículo fue detectado mediante el uso de medios electrónicos en la comisión de una infracción de`, {
        x: 14,
        y: 430,
        size: 7,
        color: rgb(0, 0, 0), // Black color
      })
      page2.drawText(`tránsito. Las evidencias fueron captadas por un dispositivo SAST autorizado y debidamente señalizado`, {
        x: 14,
        y: 422,
        size: 7,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText(`,ubicado en la`, {
        x: 14,
        y: 414,
        size: 7,
        color: rgb(0, 0, 0), // Black color
      })

      const addressText = configCamera.address.toUpperCase();
      const addressSize = addressText.length > 60 ? 6 : 7;
      const addressSize2 = 7;
      // DIRECCION FORM 2
      if (addressText.length > 25) {
        const newAddressText = addressText.slice(0, 25);
        page2.drawText(newAddressText, {
          x: 220,
          y: 554,
          size: addressSize2,
          color: rgb(0, 0, 0), // Black color
        })
        page2.drawText(addressText.slice(25, addressText.length), {
          x: 220,
          y: 547,
          size: addressSize2,
          color: rgb(0, 0, 0), // Black color
        })
      } else {
        page2.drawText(addressText, {
          x: 220,
          y: 552,
          size: addressSize,
          color: rgb(0, 0, 0), // Black color
        })
      }

      const addressDisplayText = `${addressText}, `;
      page2.drawText(addressDisplayText, {
        x: 60,
        y: 414,
        size: addressSize,
        color: rgb(0, 0, 0), // Black color
      })

      const textColor = rgb(0, 0, 0);
      const textSize = 7;
      const disclaimerMaxX = page2.getWidth() - 14;
      const addressWidth = helveticaFont.widthOfTextAtSize(addressDisplayText, addressSize);
      let disclaimerStartX = 60 + addressWidth + 3;
      const disclaimerLineY = 414;
      const disclaimerNextLineY = 406;
      let disclaimerFirstY = disclaimerLineY;
      let disclaimerSecondY = 406;
      let disclaimerThirdY = 398;
      if (disclaimerStartX > disclaimerMaxX - 80) {
        disclaimerStartX = 14;
        disclaimerFirstY = disclaimerNextLineY;
        disclaimerSecondY = 398;
        disclaimerThirdY = 390;
      }

      if (addressText.length >= 40) {
        page2.drawText(`esta información`, {
          x: disclaimerStartX,
          y: disclaimerFirstY,
          size: textSize,
          color: textColor,
          font: helveticaFont,
        })

        page2.drawText(`se encuentra respaldada en la resolución de autorización expedida por la Agencia Nacional de`, {
          x: 14,
          y: disclaimerSecondY,
          size: textSize,
          color: textColor,
        })

        page2.drawText(`Seguridad Vial, la cual puede ser consultada en el portal oficial: https://fotodeteccion.ansv.gov.co`, {
          x: 14,
          y: disclaimerThirdY,
          size: textSize,
          color: textColor,
        })
      } else if (addressText.length >= 25) {
        page2.drawText(`esta información se encuentra respaldada`, {
          x: disclaimerStartX,
          y: disclaimerFirstY,
          size: textSize,
          color: textColor,
          font: helveticaFont,
        })

        page2.drawText(` en la resolución de autorización expedida por la Agencia Nacional de Seguridad Vial, la cual puede `, {
          x: 14,
          y: disclaimerSecondY,
          size: textSize,
          color: textColor,
        })

        page2.drawText(`serconsultada en el portal oficial: https://fotodeteccion.ansv.gov.co`, {
          x: 14,
          y: disclaimerThirdY,
          size: textSize,
          color: textColor,
        })
      } else {
        const segment1 = `Esta `;
        const segment2 = `información se encuentra respaldada en la resolución `;
        page2.drawText(segment1, {
          x: disclaimerStartX,
          y: disclaimerFirstY,
          size: textSize,
          color: textColor,
          font: helveticaFont,
        })

        const segment1Width = helveticaFont.widthOfTextAtSize(segment1, textSize);
        page2.drawText(segment2, {
          x: disclaimerStartX + segment1Width,
          y: disclaimerFirstY,
          size: textSize,
          color: textColor,
          font: helveticaFont,
        })

        page2.drawText(`de autorización expedida por la Agencia Nacional de Seguridad Vial, la cual puede ser consultada`, {
          x: 14,
          y: disclaimerSecondY,
          size: textSize,
          color: textColor,
        })

        page2.drawText(`en el portal oficial: https://fotodeteccion.ansv.gov.co`, {
          x: 14,
          y: disclaimerThirdY,
          size: textSize,
          color: textColor,
        })
      }

      // VELOCIDAD PERMITIDA
      page2.drawText(` km/h`, {
        x: 127,
        y: 513,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })


      // hora
      page2.drawText(`${fecha.split(' ')[1].trim()} ${fecha.split(' ')[2].trim()}`.toUpperCase(), {
        x: 200,
        y: 537,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })

      // VELOCIDAD DEL VEHICULO
      page2.drawText(` km/h`, {
        x: 290,
        y: 513,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })


      // INFORMACION DEL INFRACTOR SE ACTULIZA CON EL RUNT TODO - FORM 3


      // EVIDENCIAS
      let evidnecias1: any;
      let evidnecias2: any;
      evidencias = evidencias.filter(evidencias => evidencias.trim().split('/')[5].split('.')[1] !== ('mp4' || 'avi'));

      if (evidencias.length < 2 && evidencias.length > 1) {
        evidencias.push('https://trafficsoftcomparendoss3.s3.amazonaws.com/not_found_image.jpg')
      } else if (evidencias.length === 0) {
        evidencias.push('https://trafficsoftcomparendoss3.s3.amazonaws.com/not_found_image.jpg', 'https://trafficsoftcomparendoss3.s3.amazonaws.com/not_found_image.jpg')
      }

      evidnecias1 = await fetch(evidencias[0]).then((res) => res.arrayBuffer());
      evidnecias2 = await fetch(evidencias[1]).then((res) => res.arrayBuffer());

      const jpgImage1 = await pdfDoc.embedJpg(evidnecias1);
      const jpgImage2 = await pdfDoc.embedJpg(evidnecias2);

      page2.drawImage(jpgImage1, {
        x: 340,
        y: 530,
        width: 240,
        height: 150,
      })
      page2.drawImage(jpgImage2, {
        x: 340,
        y: 370,
        width: 240,
        height: 150,
      })


      // SECCION DE INFORMACION

      // PARA COMPARECER O PAGAR

      page2.drawText('PARA COMPARECER O PAGAR', {
        x: 370,
        y: 355,
        size: 12,
        color: rgb(1, 1, 1), // Black color
      })

      page2.drawText(secretarieConfig.settings.comparecer.toUpperCase(), {
        x: 340,
        y: 340,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })
      page2.drawText(secretarieConfig.address, {
        x: 340,
        y: 330,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })
      page2.drawText(secretarieConfig.settings.page, {
        x: 340,
        y: 320,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })


      page2.drawText("Linea Nacional", {
        x: 340,
        y: 295,
        size: 10,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText(secretarieConfig.phone, {
        x: 340,
        y: 283,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })


      // HORARIO CALL CENTER

      page2.drawText('HORARIO CALL CENTER', {
        x: 385,
        y: 258,
        size: 12,
        color: rgb(1, 1, 1), // Black color
      })

      page2.drawText(secretarieConfig.settings.days_attentions.toUpperCase(), {
        x: 410,
        y: 230,
        size: 12,
        color: rgb(0, 0, 0), // Black color
      })


      page2.drawText(secretarieConfig.settings.working_hours_am.toUpperCase(), {
        x: 410,
        y: 220,
        size: 12,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText(secretarieConfig.settings.working_hours_pm.toUpperCase(), {
        x: 410,
        y: 210,
        size: 12,
        color: rgb(0, 0, 0), // Black color
      })




      // DESCUENTOS

      page2.drawText('DESCUENTOS', {
        x: 420,
        y: 174,
        size: 12,
        color: rgb(1, 1, 1), // Black color
      })
      page2.drawText('1 a 11 dias hábiles: 50%', {
        x: 380,
        y: 154,
        size: 10,
        color: rgb(0, 0, 0), // Black color
      })
      page2.drawText('12 a 26 dias hábiles: 25%', {
        x: 380,
        y: 144,
        size: 10,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText('27 a 30 dias hábiles: 0%', {
        x: 380,
        y: 134,
        size: 10,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText('Para más de 30 Días hábiles: INTERESES', {
        x: 380,
        y: 124,
        size: 10,
        color: rgb(0, 0, 0), // Black color
      })

      // Serialize the modified PDF as a Buffer
      const modifiedPdfBytes = await pdfDoc.save();
      const modifiedPdfBuffer = Buffer.from(modifiedPdfBytes);

      // const data = await this.uploadService.uploadFileService(modifiedPdfBuffer,idComparendo, codeInfraction, token, idComparendoFolderS3);

      const data2 = {
        file: modifiedPdfBuffer,
        metadata: JSON.stringify({
          "id_folder": idComparendoFolderS3,
          "id_number": idComparendo,
          "type": codeInfraction,
          "folder": 'comparendos',
          "option": 'public'
        })
      }
      const reponseFromUpload = await this.uploadFile2(data2);
      // this.logger.log("🚀 ~ GeneratePdfService ~ create ~ reponseFromUpload:", reponseFromUpload)
      // Return the customized PDF as a Buffer
      // return modifiedPdfBuffer;
      return reponseFromUpload;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }

  }

  async editCreatedPdf(editedGeneratedPdfDto: EditedGeneratedPdfDto, token: string): Promise<any> {
    const { filePathPdf, idComparendo, infractionsCode, plate, infoComparendo, descriptionInfractions, idComparendoFolderS3, isDecertificate } = editedGeneratedPdfDto;
    try {
      // const templatePath = path.join(__dirname, 'template', '115_D10.pdf');
      // const templatePdfBuffer = fs.readFileSync(templatePath);
      const existingPdfBytes = await fetch(filePathPdf).then(res => res.arrayBuffer());
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      // const pdfDoc = await PDFDocument.load(templatePdfBuffer);
      const [page, page2] = pdfDoc.getPages();

      if (isDecertificate) {
        const templateImage: any = path.join(__dirname, 'template', 'fondo_blanco.png');
        const templateImageFondoBlanco1: any = path.join(__dirname, 'template', 'fondo_blanco_firma_uno.png');


        const templatePdfBuffer: any = fs.readFileSync(templateImage);
        const templatePdfBufferFondoBlanco1: any = fs.readFileSync(templateImageFondoBlanco1);


        const pngImage = await pdfDoc.embedPng(templatePdfBuffer)
        const pngImageFondoBlanco1 = await pdfDoc.embedPng(templatePdfBufferFondoBlanco1);

        // Add content to the PDF
        const pngDims = pngImage.scale(0.3);

        page.drawImage(pngImage, {
          x: page.getWidth() / 2 - pngDims.width / 2 + 158,
          y: page.getHeight() / 2 - pngDims.height / 2 + 382,
          width: pngDims.width,
          height: pngDims.height,
        });

        // FONDO BLANCO FIRMA UNO - esquina inferior primera página (donde va la firma del agente)
        const pngDimsFondoBlanco1 = pngImageFondoBlanco1.scale(0.9);
        const firmaAreaX = 28;
        const firmaAreaY = 29.5;
        page.drawImage(pngImageFondoBlanco1, {
          x: firmaAreaX,
          y: firmaAreaY,
          width: pngDimsFondoBlanco1.width,
          height: pngDimsFondoBlanco1.height,
        });

        // Tapar solo el nombre del agente
        page.drawRectangle({
          x: 15,
          y: 211,
          width: 200,
          height: 9,
          color: rgb(1, 1, 1),
          borderWidth: 0,
        });

        // Tapar placa del agente
        const placaAgentBoxY = 211;
        const placaAgentBoxHeight = 11;
        const placaAgentBoxWidth = 11;
        const placaAgentGap = 3;
        const placaAgentFirstCharX = 230;
        for (let i = 0; i < 6; i++) {
          page.drawRectangle({
            x: placaAgentFirstCharX + i * (placaAgentBoxWidth + placaAgentGap),
            y: placaAgentBoxY,
            width: placaAgentBoxWidth,
            height: placaAgentBoxHeight,
            color: rgb(1, 1, 1),
            borderWidth: 0,
          });
        }

        // Tapar entidad/secretaría
        const lastPlacaBoxEndX = placaAgentFirstCharX + 6 * (placaAgentBoxWidth + placaAgentGap) - placaAgentGap;
        const entidadGapFromPlaca = 11;
        page.drawRectangle({
          x: lastPlacaBoxEndX + entidadGapFromPlaca,
          y: 211,
          width: 270,
          height: 10,
          color: rgb(1, 1, 1),
          borderWidth: 0,
        });
      }

      // PLACA - SE PONE CUANDO SE MANDA A CERTIFICAR
      const validationVehicleRegexCarro = /^([a-zA-Z]{3}\d{3})$/;
      const regexMoto = /^([a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2})$/
      let vehicle = '';
      if (validationVehicleRegexCarro.test(plate)) {
        vehicle = 'carro';
      } else if (regexMoto.test(plate)) {
        vehicle = 'moto';
      } else {
        vehicle = '';
      }

      // PLACA - EN PDF POR CERTIFICAR
      const plateSplited = plate.toLowerCase().trim().split('');
      page.drawCircle({
        x: cordenadasPlaca[plateSplited[0]]?.x,
        y: cordenadasPlaca[plateSplited[0]]?.y,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })
      page.drawCircle({
        x: cordenadasPlaca[plateSplited[1]]?.x,
        y: cordenadasPlaca[plateSplited[1]]?.y - 10,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })
      page.drawCircle({
        x: cordenadasPlaca[plateSplited[2]]?.x,
        y: cordenadasPlaca[plateSplited[2]]?.y - 20,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })
      page.drawCircle({
        x: cordenadasPlacaNumeros[plateSplited[3]]?.x,
        y: cordenadasPlacaNumeros[plateSplited[3]]?.y,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })
      page.drawCircle({
        x: cordenadasPlacaNumeros[plateSplited[4]]?.x,
        y: cordenadasPlacaNumeros[plateSplited[4]]?.y - 10,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })

      switch (vehicle) {
        case 'carro':
          page.drawCircle({
            x: cordenadasPlacaNumeros[plateSplited[5]]?.x,
            y: cordenadasPlacaNumeros[plateSplited[5]]?.y - 20,
            size: 6,
            borderWidth: 2,
            borderColor: rgb(0, 0, 0),
            opacity: 1,
          })
          break;
        case 'moto':
          page.drawCircle({
            x: cordenadasPlacaMoto[plateSplited[5]]?.x,
            y: cordenadasPlacaMoto[plateSplited[5]]?.y,
            size: 6,
            borderWidth: 2,
            borderColor: rgb(0, 0, 0),
            opacity: 1,
          })
          break;
        default:
          break;
      }

      // INFRACTIONS CODE -

      const codeInfractionSplited = infractionsCode.toLowerCase().split('');

      page.drawCircle({
        x: cordenadasLetrasInfraccion[codeInfractionSplited[0]]?.x + 413,
        y: cordenadasLetrasInfraccion[codeInfractionSplited[0]]?.y - 51,
        size: 8,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })
      page.drawCircle({
        x: cordenadasInfraccionesNumeros[codeInfractionSplited[1]]?.x + 413,
        y: cordenadasInfraccionesNumeros[codeInfractionSplited[1]]?.y - 24,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      })
      page.drawCircle({
        x: cordenadasInfraccionesNumeros[codeInfractionSplited[2]]?.x + 413,
        y: cordenadasInfraccionesNumeros[codeInfractionSplited[2]]?.y - 36,
        size: 6,
        borderWidth: 2,
        borderColor: rgb(0, 0, 0),
        opacity: 1,
      });

      // TIPO VEHICULO - solo dibujar si las coordenadas existen (evita "X" en esquina por undefined)
      const coordsTipoVehiculo = infoComparendo.objVehiculoDto?.tipoVehTraffic?.id_pdf != null && tipoVehiculo[infoComparendo.objVehiculoDto.tipoVehTraffic.id_pdf];
      if (coordsTipoVehiculo?.x != null && coordsTipoVehiculo?.y != null) {
        page.drawText('X', {
          x: coordsTipoVehiculo.x,
          y: coordsTipoVehiculo.y,
          size: 10,
          color: rgb(0, 0, 0),
        });
      }

      // TIPI INFRACTOR
      page.drawText('X', {
        x: 228,
        y: 390,
        size: 10,
        color: rgb(0, 0, 0),
      });

      // CLASE DE SERVICIO - solo dibujar si las coordenadas existen (core envía pdf_id, no id_pdf)
      const idPdfClase = infoComparendo.objVehiculoDto?.claseServiTraffic?.pdf_id;
      const coordsClaseServicio = typeof idPdfClase === 'number' && claseServicio[idPdfClase];
      if (coordsClaseServicio?.x != null && coordsClaseServicio?.y != null) {
        page.drawText('X', {
          x: coordsClaseServicio.x,
          y: coordsClaseServicio.y,
          size: 10,
          color: rgb(0, 0, 0),
        });
      }

      // TODO: RADIO DE ACCION - NO SE A DEFINIDO

      // MODALIDAD DE TRANSPORTE - solo dibujar si las coordenadas existen
      const coordsModalidad = modalidadDeTransporte[1];
      if (coordsModalidad?.x != null && coordsModalidad?.y != null) {
        page.drawText('X', {
          x: coordsModalidad.x,
          y: coordsModalidad.y,
          size: 10,
          color: rgb(0, 0, 0),
        });
      }

      // DATOS DEL PROPIETARIO

      // tipo de documento - solo dibujar si las coordenadas existen
      const idTipoDoc = infoComparendo.objPersonaDto?.idtipodocumento?.toUpperCase();
      const coordsTipoDoc = idTipoDoc && tipoDeDocumento[idTipoDoc];
      if (coordsTipoDoc?.x != null && coordsTipoDoc?.y != null) {
        page.drawText('X', {
          x: coordsTipoDoc.x,
          y: coordsTipoDoc.y,
          size: 10,
          color: rgb(0, 0, 0),
        });
      }

      // # DE DOCUMENTO DE IDENTIDAD
      const numeroDocumento = infoComparendo.objPersonaDto.nroDocumentoPersona.toString().split('');
      let countLetter = 401;
      numeroDocumento.forEach((letra) => {
        page.drawText(letra, {
          x: countLetter += 17,
          y: 418,
          size: 10,
          color: rgb(0, 0, 0),
        });
      });

      // NOMBRES Y APELLIDOS
      const nombresYApellidos = `${infoComparendo.objPersonaDto.primerNombre || ""} ${infoComparendo.objPersonaDto.segudoNombre || ""} ${infoComparendo.objPersonaDto.primerApellido || ""} ${infoComparendo.objPersonaDto.segudoApellido || ""}`;

      page.drawText(nombresYApellidos.toUpperCase(), {
        x: 367,
        y: 375,
        size: 10,
        color: rgb(0, 0, 0),
      });

      // DIRECCION
      const direccion = infoComparendo.objPersonaDto['dirección'];
      const direccionSliced = direccion.length > 46 ? direccion.slice(0,40) : direccion;

      page.drawText( direccionSliced , {
        x: 305,
        y: 360,
        size: 10,
        color: rgb(0, 0, 0),
      });

      // EDAD

      page.drawText(infoComparendo.objPersonaDto['edad'], {
        x: 263,
        y: 336,
        size: 10,
        color: rgb(0, 0, 0),
      });

      // TELEFONO O/Y CELULAR
      let telYCelular = infoComparendo.objPersonaDto['celular'];
      if (infoComparendo.objPersonaDto['telefono'] !== '0000000') {
        telYCelular = `${telYCelular} - ${infoComparendo.objPersonaDto['telefono']}`;
      }
      page.drawText(telYCelular, {
        x: 349,
        y: 336,
        size: 10,
        color: rgb(0, 0, 0),
      });

      // EMAIL

      page.drawText(infoComparendo.objPersonaDto['email'], {
        x: 349,
        y: 323,
        size: 10,
        color: rgb(0, 0, 0),
      });


      //13. DATOS DEL PROPIETARIO (conductor) - tipo de documento, solo dibujar si las coordenadas existen
      const coordsTipoDocConductor = idTipoDoc && tipoDeDocumento[idTipoDoc];
      if (coordsTipoDocConductor?.x != null && coordsTipoDocConductor?.y != null) {
        page.drawText('X', {
          x: coordsTipoDocConductor.x - 245,
          y: coordsTipoDocConductor.y - 128,
          size: 10,
          color: rgb(0, 0, 0),
        });
      }

      // # DE DOCUMENTO DE IDENTIDAD
      let countLetter2 = 153;
      numeroDocumento.forEach((letra) => {
        page.drawText(letra, {
          x: countLetter2 += 14,
          y: 289,
          size: 10,
          color: rgb(0, 0, 0),
        });
      });

      // NOMBRE Y APELLIDO
      page.drawText(nombresYApellidos.toUpperCase(), {
        x: 355,
        y: 289,
        size: 10,
        color: rgb(0, 0, 0),
      });


      // PAGUINA 2
      if (isDecertificate) {
        const templateImage2: any = path.join(__dirname, 'template', 'fondo_blanco.png');
        const templateImageFondoBlanco2: any = path.join(__dirname, 'template', 'fondo_blanco_firma_dos.png');
        const templateImageFondoBlancoNombreFecha: any = path.join(__dirname, 'template', 'fondo_blanco_nombre_fecha.png');

        const templatePdfBuffer2: any = fs.readFileSync(templateImage2);
        const templatePdfBufferFondoBlanco2: any = fs.readFileSync(templateImageFondoBlanco2);
        const templatePdfBufferFondoBlancoNombreFecha: any = fs.readFileSync(templateImageFondoBlancoNombreFecha);

        const pngImage2 = await pdfDoc.embedPng(templatePdfBuffer2)
        const pngImageFondoBlanco2 = await pdfDoc.embedPng(templatePdfBufferFondoBlanco2);
        const pngImageFondoBlancoNombreFecha = await pdfDoc.embedPng(templatePdfBufferFondoBlancoNombreFecha);
        // Add content to the PDF
        const pngDims2 = pngImage2.scale(0.8);

        page2.drawImage(pngImage2, {
          x: page2.getWidth() / 2 - pngDims2.width / 2 + 570,
          y: page2.getHeight() / 2 - pngDims2.height / 2 + 337,
          width: pngDims2.width,
          height: pngDims2.height,
        });

        // FONDO BLANCO FIRMA DOS - encima de la firma del agente en página 2
        const pngDimsFondoBlanco2 = pngImageFondoBlanco2.scale(0.7);
        page2.drawImage(pngImageFondoBlanco2, {
          x: 25,
          y: 50,
          width: pngDimsFondoBlanco2.width,
          height: pngDimsFondoBlanco2.height,
        });

        // FONDO BLANCO NOMBRE Y FECHA - encima del texto "Firmado digitalmente por... Fecha..."
        const pngDimsFondoBlancoNombreFecha = pngImageFondoBlancoNombreFecha.scale(0.6);
        page2.drawImage(pngImageFondoBlancoNombreFecha, {
          x: 14,
          y: 20,
          width: pngDimsFondoBlancoNombreFecha.width,
          height: pngDimsFondoBlancoNombreFecha.height,
        });
      }

      // PLACA GRANDE - SE PONE CUANDO SE MANDA A CERTIFICAR

      page2.drawText(plate.toUpperCase(), {
        x: 160,
        y: 656,
        size: 25,
        color: rgb(0, 0, 0), // Black color
      })


      // INFOMACION INFRACTOR FORM 1

      // INFO DEL RUNT SE COMPLETA CUANDO SE PASE A CERTIFICAR - TEXTO DE EJEMPLO CUANDO SE CERTIFICAR
      page2.drawText(nombresYApellidos.toUpperCase(), {
        x: 18,
        y: 628,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })
      // DIRECCION
      page2.drawText(infoComparendo.objPersonaDto['dirección'], {
        x: 18,
        y: 618,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })
      page2.drawText(infoComparendo.objPersonaDto['celular'].toUpperCase(), {
        x: 18,
        y: 608,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })
      // page2.drawText(`NO REGISTRA`.toUpperCase(),{
      //   x: 18,
      //   y: 598,
      //   size: 8,
      //   color: rgb(0, 0, 0), // Black color
      // })

      // "REFERENCIA AVISO COMPARENDO POR" - se pone en por certificar
      page2.drawText(`REFERENCIA AVISO COMPARENDO POR (${infractionsCode})`.toUpperCase(), {
        x: 18,
        y: 588,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })

      const proccesTextDesc = (description, maxLength) => {
        const chunks = [];
        let start = 0;
      
        while (start < description.length) {
          chunks.push(description.substring(start, start + maxLength));
          start += maxLength;
        }
        return chunks;
      }

      const proccesedText = proccesTextDesc(descriptionInfractions, 100);

      page2.drawText(proccesedText[0] || '', {
        x: 18,
        y: 581,
        size: 5,
        color: rgb(0, 0, 0), 
      })

      page2.drawText(proccesedText[1] || '', {
        x: 18,
        y: 576,
        size: 5,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText(proccesedText[2] || '', {
        x: 18,
        y: 570,
        size: 5,
        color: rgb(0, 0, 0), // Black color
      })

      // placa - SE PONE CUANDO SE MANDA A CERTIFICAR
      page2.drawText(plate.toUpperCase(), {
        x: 54,
        y: 525,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      })

      // FORM 3 INFORMACION DEL INFRACTOR

      page2.drawText(nombresYApellidos.toUpperCase(), {
        x: 173,
        y: 488,
        size: 6.5,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText(infoComparendo.objPersonaDto.nroDocumentoPersona.toString(), {
        x: 173,
        y: 476,
        size: 6.5,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText(direccionSliced, {
        x: 173,
        y: 464,
        size: 6.5,
        color: rgb(0, 0, 0), // Black color
      })

      page2.drawText(infoComparendo.objPersonaDto['telefono'], {
        x: 173,
        y: 452,
        size: 6.5,
        color: rgb(0, 0, 0), // Black color
      })

      const modifiedPdfBytes = await pdfDoc.save();
      const modifiedPdfBuffer = Buffer.from(modifiedPdfBytes);

      // const data = await this.uploadService.uploadFileService(modifiedPdfBuffer, idComparendo, infractionsCode, token, idComparendoFolderS3);
      const data2 = {
        file: modifiedPdfBuffer,
        metadata: JSON.stringify({
          "id_folder": idComparendoFolderS3,
          "id_number": idComparendo,
          "type": infractionsCode,
          "folder": 'comparendos',
          "option": 'public'
        })
      }
      const reponseFromUpload = await this.uploadFile2(data2);

      // return modifiedPdfBuffer; // CAMBIAR POR EL RETURN DE LA UPLOAD
      return reponseFromUpload;      

    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }
  }

  async editCertificatePdf(editedGeneratedPdfDto: UpdateCertifiedPdfDto, token: string): Promise<any> {
    const { filePathPdf, idComparendo, infractionsCode, plate, infoComparendo, descriptionInfractions, range_number, user_agent_info, idComparendoFolderS3 } = editedGeneratedPdfDto;
    try {
      const agentInfo = user_agent_info ?? {};
      const agentName = (agentInfo.name != null ? String(agentInfo.name) : '').trim();
      const agentPlateStr = (agentInfo.agent_plate != null ? String(agentInfo.agent_plate) : '').trim();
      const secretarieName = (agentInfo.secretarie_name != null ? String(agentInfo.secretarie_name) : '').trim();
      const firmaFile = (agentInfo.firma_file != null ? String(agentInfo.firma_file) : '').trim();

      const existingPdfBytes = await fetch(filePathPdf).then(res => res.arrayBuffer());
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      const page = pages[0];
      const page2 = pages[1];

      if (!page) {
        throw new Error('El PDF no tiene páginas');
      }

      // Helper para asegurar que x/y sean números válidos (evitar NaN)
      const num = (v: number, fallback: number) => (typeof v === 'number' && !Number.isNaN(v) ? v : fallback);

      // Add range 1 page 1
      page.drawText(range_number ?? '', {
        x: 263,
        y: 770,
        size: 13,
        color: rgb(0, 0, 0), // Black color
      });

      // nombre apellido agente
      page.drawText(agentName.toUpperCase(), {
        x: 17,
        y: 213,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      });

      // placa agente (6 caracteres) - posición a la izquierda para que quepan todos
      const plate_agent_split = agentPlateStr.split('');
      const placaAgentStartX = 220; // 4px a la izquierda respecto a 215
      let countLetter2 = placaAgentStartX;
      plate_agent_split.forEach((letra) => {
        countLetter2 += 14;
        const xPos = num(countLetter2, placaAgentStartX);
        page.drawText(letra, {
          x: xPos,
          y: 213,
          size: 10,
          color: rgb(0, 0, 0),
        });
      });

      // nombre secretaria
      page.drawText(secretarieName.toUpperCase(), {
        x: 322,
        y: 213,
        size: 8,
        color: rgb(0, 0, 0), // Black color
      });

      const fileSplited = firmaFile.split('/');
      const extencionFile = firmaFile.split('.')[4];

      const fifiletype = `image/${extencionFile}`;
      const folderS3 = `${fileSplited[3]}/${fileSplited[4]}/${fileSplited[5]}`;

      const base64Sing = await this.uploadService.getFileByName(fifiletype, folderS3, token);
      let base64FileMod = `data:image/${extencionFile};base64,` + base64Sing.base64;
      const logoimageBytes2 = Uint8Array.from(Buffer.from(base64FileMod.split(',')[1], 'base64')); // Decode the base64 image

      const pngImage2 = extencionFile !== 'png' ? await pdfDoc.embedJpg(logoimageBytes2) : await pdfDoc.embedPng(logoimageBytes2)
      // // Add content to the PDF
      const jpgDims2 = pngImage2.scale(0.7);

      page.drawImage(pngImage2, {
        x: 35,
        y: 30,
        width: 100,
        height: 35,
      });

      // PAGE 2

      if (page2) {
        // cracion de codigo de barras
        const barcode = await generateBarCode(range_number ?? '');
        const barcodeEmb = await pdfDoc.embedPng(Uint8Array.from(barcode));
        page2.drawImage(barcodeEmb, {
          x: 360,
          y: 710,
          width: 180,
          height: 40,
        });
        // firma y nombre page 2
        page2.drawImage(pngImage2, {
          x: 60,
          y: 50,
          width: 100,
          height: 35,
        });
        // firmado digitalmente
        page2.drawText(`Firmado digitalmente por: ${agentName.toUpperCase()}  Fecha: ${new Date().toLocaleDateString()}`, {
          x: 30,
          y: 35,
          size: 7,
          color: rgb(0, 0, 0), // Black color
        });
      }

      const modifiedPdfBytes = await pdfDoc.save();
      const modifiedPdfBuffer = Buffer.from(modifiedPdfBytes);

      // const data = await this.uploadService.uploadFileService(modifiedPdfBuffer, idComparendo, infractionsCode, token, idComparendoFolderS3);

      const data2 = {
        file: modifiedPdfBuffer,
        metadata: JSON.stringify({
          "id_folder": idComparendoFolderS3,
          "id_number": idComparendo,
          "type": infractionsCode,
          "folder": 'comparendos',
          "option": 'public'
        })
      }
      // console.log("🚀 ~ GeneratePdfService ~ create ~ data2:", data2)
      const reponseFromUpload = await this.uploadFile2(data2);


      // return modifiedPdfBuffer;
      return reponseFromUpload;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }
  }

  async uploadFile2(atri: any) {
    const parseDataToJson = await JSON.parse(atri.metadata);
    const nameFilePlusExt = `${parseDataToJson.id_number}_${parseDataToJson.type}.pdf`;
    try {
      const data = Buffer.from(atri.file)
      const paramToAws = await this.awsService.ParamsToUploadS3Pdf(nameFilePlusExt, parseDataToJson.folder, data, parseDataToJson.option, parseDataToJson.id_folder);
      const filePath = await this.awsService.uploadFileS3(paramToAws);
      return {
        status: 'ok',
        extension: 'pdf',
        path: filePath,
      };
    } catch (error) {
      this.logger.error(`Error in uploadFile2 error - ${error}`);
      handleDbException(error);
    }
  }

}