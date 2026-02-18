import { Injectable, Logger } from '@nestjs/common';
import { AwsService } from '../apis/aws';
import { handleDbException } from '../helpers/funtions';

@Injectable()
export class UploadService {

  private readonly logger = new Logger('UploadService');
  public awsService = new AwsService();


  async uploadFile(file: Express.Multer.File, atri: any) {
    const parseDataToJson = JSON.parse(atri.metadata);
    console.log("🚀 ~ UploadService ~ uploadFile ~ parseDataToJson:", parseDataToJson)
    const nameFilePlusExt = `${ parseDataToJson.id_number }_${ parseDataToJson.type }.${ file.mimetype.split('/')[1] }`;
    console.log("🚀 ~ UploadService ~ uploadFile ~ nameFilePlusExt:", nameFilePlusExt)
    try {
      console.log('buffer ->,', file.buffer);
      const paramToAws = await this.awsService.ParamsToUploadS3(nameFilePlusExt,  parseDataToJson.id_number, parseDataToJson.folder, file.buffer, parseDataToJson.option);
      const filePath = await this.awsService.uploadFileS3(paramToAws);
      return {
        status: 'ok',
        extension: file.mimetype,
        path: filePath,
      };
    } catch (error) {
      this.logger.error(`Error in uploadFile error - ${error}`);
      handleDbException(error);
    }
  }

  async uploadFile2(atri: any) {
    console.log("🚀 ~ UploadService ~ uploadFile2 ~ atri:", atri)
    const parseDataToJson = await JSON.parse(atri.metadata);
    const nameFilePlusExt = `${ parseDataToJson.id_number }_${ parseDataToJson.type }.pdf`;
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

  async uploadMultiFile(files: Array<Express.Multer.File>, atri: any) {
    const uploadFiles = [];
    console.log(files);

    // for (const file of files) {
    //   const parseDataToJson = JSON.parse(atri.metadata);
    //   const nameFilePlusExt = `${ parseDataToJson.id_number }_${ parseDataToJson.type }.${ file.mimetype.split('/')[1] }`;

    //   const paramToAws = await this.awsService.ParamsToUploadS3(nameFilePlusExt,  parseDataToJson.id_number, parseDataToJson.folder, file.buffer);
    //   console.log("🚀 ~ file: upload.service.ts:39 ~ UploadService ~ files.forEach ~ paramToAws:", paramToAws)
    // }
    // files.forEach(async (file) => {


    // });

    try {
      // const paramToAws = await this.awsService.ParamsToUploadS3(nameFilePlusExt,  parseDataToJson.id_number, file.buffer);
      // const filePath = await this.awsService.uploadFileS3(paramToAws);
      // return {
      //   status: 'ok',
      //   extension: file.mimetype.split('/')[1],
      //   path: filePath,
      // };
      return;
    } catch (error) {
      this.logger.error(`Error in creation role error - ${error}`);
      handleDbException(error);
    }
  }

  async findAll(id: string, folder: string) {
    const find = await this.awsService.ParamsToGetS3(id, folder);
    return await this.awsService.ListAllFilesS3(find);
  }

  async findOne(fileName, option) {
    try {
      this.logger.log('findOne', fileName, option);
      const params = await this.awsService.ParamsToGetOneFileS3(fileName, option);
      const reponseApi = await this.awsService.getFilesByPath(params);


      return reponseApi
    } catch (error) {
      this.logger.error(`Error in findOne error - ${error}`);
      handleDbException(error);
    }

  }

}
