import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { CreateCameraDto } from './create-camera.dto';
import { SettingsCamera } from './settings-camera.dto';

export class UpdateCameraDto extends PartialType(CreateCameraDto) {

    @IsOptional ()
    update_date?: Date = new Date;

    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => SettingsUpdate)
    settings?: any
}


class SettingsUpdate extends PartialType(SettingsCamera) {
    
}