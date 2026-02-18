import { IsNumber, IsObject, IsString } from "class-validator";

export class CreateInfractorDto {

    @IsString()
    identification: string;

    @IsString()
    names: string;

    @IsString()
    last_names: string;

    @IsString()
    email: string;

    @IsString()
    adress: string;

    @IsString()
    phone: string;

    @IsString()
    city: string;

    @IsNumber()
    subpoenaId: number;

    @IsObject()
    settigns: any
}
