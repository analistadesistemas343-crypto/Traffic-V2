import { IsNotEmpty, IsString } from "class-validator"



export class FilePathDto {

    @IsString()
    @IsNotEmpty()
    mimetype: string

    @IsString()
    @IsNotEmpty()
    filename: string;

    @IsString()
    @IsNotEmpty()
    option: string;

}
