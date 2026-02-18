import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { CreateCertifySubpoenaDto } from './create-certify-subpoena.dto';

export class UpdateCertifySubpoenaDto extends PartialType(CreateCertifySubpoenaDto) {


    @IsBoolean()
    @IsOptional()
    occupied?: boolean;

    @IsNumber()
    @IsOptional()
    idSecretary?: number;

    @IsNumber()
    @IsOptional()
    idSubpoena?: string;

    @IsNumber()
    @IsOptional()
    base_subpoena?: number;
}
