import { IsArray, IsBase64, IsObject, IsOptional, IsString } from "class-validator";

export class CreateGeneratePdfDto {

    @IsArray()
    logoheaders: []

    @IsString()
    fecha: string;

    @IsString()
    @IsOptional()
    placa?: string;

    @IsString()
    ciudad: string;

    @IsObject()
    configCamera: string;

    @IsString()
    codeInfraction: string;

    @IsArray()
    evidencias: [];

    @IsString()
    idComparendo: string;

    @IsObject()
    secretarieConfig: string;

    @IsString()
    idComparendoFolderS3: string;
}