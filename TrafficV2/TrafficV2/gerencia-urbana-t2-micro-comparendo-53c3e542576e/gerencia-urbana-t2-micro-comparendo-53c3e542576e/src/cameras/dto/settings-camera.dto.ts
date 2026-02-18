import { IsNotEmpty, IsOptional, IsString, Matches } from "class-validator";
import { IsOptionalCustom } from "src/decorators/email-validator-cv.decorator";

const numberRegex = /^[0-9-.]*$/;

export class SettingsCamera {

    @IsString()
    @IsOptional()
    @Matches(
        numberRegex , {
        message: 'Valor no valido latitud'
        }
    )
    latitud?: string;

    @IsString()
    @IsOptional()
    @Matches(
        numberRegex , {
        message: 'Valor no valido logitud'
        }
    )
    longitud?: string;

    @IsString()
    @IsNotEmpty()
    address: string;
    
    @IsString()
    @IsNotEmpty()
    localidad: string;

    @IsString()
    @IsNotEmpty()
    pri_via: string;

    @IsString()
    @IsNotEmpty()
    pri_tipo_via: string;

    @IsString()
    @IsNotEmpty()
    sec_via: string;

    @IsString()
    @IsNotEmpty()
    sec_tipo_via: string;
}

// /^[0-9-]*$/