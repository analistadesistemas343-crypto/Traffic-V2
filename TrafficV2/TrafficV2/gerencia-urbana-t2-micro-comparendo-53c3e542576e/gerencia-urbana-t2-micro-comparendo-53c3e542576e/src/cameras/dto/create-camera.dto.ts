import { Type } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsNotEmptyObject, IsNumber, IsObject, IsString, Matches, ValidateNested } from "class-validator";
import { IsOptionalCustom } from "src/decorators/email-validator-cv.decorator";
import { SettingsCamera } from './settings-camera.dto';


export class CreateCameraDto {


    @IsString()
    @IsNotEmpty()
    code: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    @IsOptionalCustom('page',{
        message: "The page address is invalid"
    })
    url: string;

    @IsBoolean()
    @IsNotEmpty()
    status: boolean;
    
    @IsString()
    @IsNotEmpty()
    type_status: string;

    @IsString()
    @IsNotEmpty()
    @Matches(
        /^\d+$/, {
        message: 'Valor no valido velocidad maxima'
    }
    )
    velMax: string;

    @IsNumber()
    @IsNotEmpty()
    secretarie_id: number;

    @IsObject()
    @IsNotEmptyObject()
    @ValidateNested({ each: true })
    @Type(() => SettingsCamera)
    settings: {
        latitud: string;
        longitud: string;
        address: string;
        localidad: string;
        pri_via: string,
        pri_tipo_via: string,
        sec_via: string,
        sec_tipo_via: string,
    };
}
