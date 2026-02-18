import { IsArray, IsDate, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Matches } from "class-validator";

enum formatEnum {
    am = 'AM',
    pm = 'PM',
}

export class CreateCreateSubpoenaDto {

    @IsString()
    @IsNotEmpty()
    @Matches(
        /^([a-zA-Z0-9]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2}|\d{3}[a-zA-Z]{3})$/,
        {
            message: 'Numero de placa no valida'
        } 
    )
    numberPlate: string;

    @IsNumber()
    @IsNotEmpty()
    cameraId: number;

    @IsNumber()
    @IsNotEmpty()
    infractionId: number;

    @IsString()
    @IsNotEmpty()
    date: string;


    @IsString()
    @IsNotEmpty()
    hour_minute: string;

    @IsOptional()
    files: any;

    @IsNumber()
    @IsOptional()
    state: number

    @IsNumber()
    @IsOptional()
    step: number
}
