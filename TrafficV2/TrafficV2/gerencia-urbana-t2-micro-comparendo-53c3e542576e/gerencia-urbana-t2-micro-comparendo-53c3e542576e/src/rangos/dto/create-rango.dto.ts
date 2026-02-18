import { IsBoolean, IsNotEmpty, IsNotEmptyObject, IsNumber, IsObject, IsString, Matches, ValidateNested } from "class-validator";


const regex = /^\d+$/;

export class CreateRangoDto {

    @IsString()
    @IsNotEmpty()
    @Matches(
        regex, {
        message: 'Valor no valido - initial'
    })
    initial_range: string;

    @IsString()
    @IsNotEmpty()
    @Matches(
        regex, {
        message: 'Valor no valido - final'
    })
    final_range: string;

    @IsBoolean()
    @IsNotEmpty()
    state: boolean

    @IsNumber()
    @IsNotEmpty()
    secretarie_id: number;

}
