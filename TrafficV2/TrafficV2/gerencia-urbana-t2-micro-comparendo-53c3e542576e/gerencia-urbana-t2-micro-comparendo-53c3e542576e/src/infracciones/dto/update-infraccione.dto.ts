import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString } from 'class-validator';
import { CreateInfraccioneDto } from './create-infraccione.dto';

export class UpdateInfraccioneDto extends PartialType(CreateInfraccioneDto) {


    @IsOptional()
    update_date?: Date = new Date;
}
