import { PartialType } from '@nestjs/mapped-types';
import { IsNumber, IsObject, IsOptional, IsString } from 'class-validator';
import { CreateCreateSubpoenaDto } from './create-create-subpoena.dto';

export class UpdateCreateSubpoenaDto extends PartialType(CreateCreateSubpoenaDto) {


    @IsString()
    @IsOptional()
    rangeNumber?: string;


    @IsNumber()
    @IsOptional()
    rangeIdDb?: number;


    @IsObject()
    @IsOptional()
    infractionsInfo?: {};

    @IsString()
    @IsOptional()
    infractionsCode?: string;

    @IsString()
    @IsOptional()
    infractionDescription?: string;

    @IsNumber()
    @IsOptional()
    cause_rejected?: number;

    @IsOptional()
    moviliza_status?: any;
}
