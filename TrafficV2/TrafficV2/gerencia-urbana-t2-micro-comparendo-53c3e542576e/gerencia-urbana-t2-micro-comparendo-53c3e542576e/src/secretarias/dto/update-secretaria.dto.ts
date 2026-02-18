import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsTimeZone, ValidateNested } from 'class-validator';
import { CreateSecretariaDto } from './create-secretaria.dto';
import { Settings } from './settings-secretarias.dto';

export class UpdateSecretariaDto extends PartialType(CreateSecretariaDto) {

    @IsTimeZone()
    @IsNotEmpty()
    @IsOptional()
    editedAt: string;

    @IsOptional()
    files?: any

    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => SettingsUpdate)
    settings?: any
}


class SettingsUpdate extends PartialType(Settings) {
    
}