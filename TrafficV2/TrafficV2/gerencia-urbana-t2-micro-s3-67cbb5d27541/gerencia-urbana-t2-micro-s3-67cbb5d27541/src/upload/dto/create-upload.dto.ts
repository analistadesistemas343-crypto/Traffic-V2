import { IsObject, IsOptional, IsString } from "class-validator";

export class CreateUploadDto {

    @IsString()
    metadata?: string;

    @IsOptional()
    file?: Buffer;
}
