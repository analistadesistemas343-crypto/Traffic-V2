import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { CreateWhitelistDto } from './create-whitelist.dto';

export class UpdateWhitelistDto extends PartialType(CreateWhitelistDto) {
    
    @IsOptional ()
    update_date?: Date = new Date;
}
