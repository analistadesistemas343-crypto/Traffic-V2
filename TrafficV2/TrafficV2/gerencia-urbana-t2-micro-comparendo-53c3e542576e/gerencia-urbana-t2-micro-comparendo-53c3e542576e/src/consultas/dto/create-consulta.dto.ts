import { IsBoolean, IsNotEmpty, IsOptional, IsString, Matches } from "class-validator";

export class CreateConsultaDto {

    @IsString()
    @IsOptional()
    documentType: string;

    @IsString()
    @IsOptional()
    documentNumber: string;

    @IsString()
    @IsOptional()
    // @Matches(
    //     /^([a-zA-Z]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2})$/,
    //     {
    //         message: 'Numero de placa no valida'
    //     } 
    // )
    plate: string;

}
