import { PartialType } from '@nestjs/mapped-types';
import { CreateMovilizaDto } from './create-moviliza.dto';

export class UpdateMovilizaDto extends PartialType(CreateMovilizaDto) {}
