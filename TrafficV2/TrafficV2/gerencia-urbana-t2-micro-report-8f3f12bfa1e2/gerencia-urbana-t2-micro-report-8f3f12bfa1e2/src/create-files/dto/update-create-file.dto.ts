import { PartialType } from '@nestjs/mapped-types';
import { CreateCreateFileDto } from './create-create-file.dto';

export class UpdateCreateFileDto extends PartialType(CreateCreateFileDto) {}
