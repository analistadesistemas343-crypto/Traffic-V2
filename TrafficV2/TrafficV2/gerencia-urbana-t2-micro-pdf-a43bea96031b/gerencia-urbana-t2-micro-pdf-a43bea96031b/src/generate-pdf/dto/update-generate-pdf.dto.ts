import { PartialType } from '@nestjs/mapped-types';
import { IsObject, IsString } from 'class-validator';
import { CreateGeneratePdfDto } from './create-generate-pdf.dto';
import { EditedGeneratedPdfDto } from './edite-generate-pdf.dto';

export class UpdateGeneratePdfDto extends PartialType(CreateGeneratePdfDto) {

}


export class UpdateCertifiedPdfDto extends PartialType(EditedGeneratedPdfDto) {

    @IsString()
    range_number: string;

    @IsObject()
    user_agent_info: any;
    
}