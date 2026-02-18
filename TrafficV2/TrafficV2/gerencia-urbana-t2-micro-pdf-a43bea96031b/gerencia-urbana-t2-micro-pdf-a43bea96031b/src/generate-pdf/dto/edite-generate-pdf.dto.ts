import { IsArray, IsBase64, IsBoolean, IsObject, IsOptional, IsString } from "class-validator";
import { IreponseRunt } from '../../interfaces/Irunt.interfaces';

export class EditedGeneratedPdfDto {

    @IsString()
    filePathPdf: string;

    @IsString()
    infractionsCode: string;

    @IsString()
    idComparendo: string;

    @IsString()
    plate: string;

    @IsObject()
    infoComparendo: IreponseRunt;

    @IsString()
    descriptionInfractions: string;

    @IsString()
    idComparendoFolderS3: string;

    @IsBoolean()
    @IsOptional()
    isDecertificate: boolean;
}