import { IsArray, IsNotEmpty, IsString } from "class-validator";


export class InserUrlsDto {

    @IsArray()
    @IsNotEmpty()
    files: any

}