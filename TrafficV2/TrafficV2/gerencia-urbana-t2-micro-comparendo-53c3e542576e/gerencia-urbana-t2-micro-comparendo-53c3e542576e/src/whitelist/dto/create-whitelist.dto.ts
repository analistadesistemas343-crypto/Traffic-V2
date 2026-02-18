import { IsBoolean, IsEmail, IsJSON, IsNotEmpty, IsNotEmptyObject, IsNumber, IsObject, IsOptional, IsPhoneNumber, IsString, Matches, MaxLength, ValidateNested } from "class-validator";

export class CreateWhitelistDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(10)
    @Matches(/^([A-Za-z]{3}\d{3}|[A-Za-z]{2}\d{4}|[A-Za-z]{2}\d{3}[A-Za-z]|[A-Za-z]\d{4,5}|[A-Za-z]{3}\d{2}[A-Za-z])$/g, {
        message: 'Placa no valida'
    })
    plate: string;

    @IsNumber()
    @IsNotEmpty()
    secretarie_id: number;
    
    @IsString()
    @IsOptional()
    observation?: string;
}
