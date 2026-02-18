import { PartialType } from '@nestjs/mapped-types';
import { CreateReportSubpoenaDto } from './create-report-subpoena.dto';

export class UpdateReportSubpoenaDto extends PartialType(CreateReportSubpoenaDto) {}
