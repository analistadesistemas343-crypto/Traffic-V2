import { IsBoolean, IsEmail, IsJSON, IsNotEmpty, IsNotEmptyObject, IsObject, IsOptional, IsPhoneNumber, IsString, Matches, MaxLength, ValidateNested } from "class-validator";


export class CreateInfraccioneDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    code: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    description: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    value: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(10)
    interval_days: string;

    @IsOptional()
    @IsBoolean()
    status?: boolean;
}
