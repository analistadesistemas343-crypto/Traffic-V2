import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Headers } from '@nestjs/common';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { ConsultasService } from './consultas.service';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { User } from 'src/auth/entities/user.entity';

@Controller('consultas')
export class ConsultasController {
  constructor(private readonly consultasService: ConsultasService) {}

  @Post('runt')
  @Auth()
  runtFind(@Body() createConsultaDto: CreateConsultaDto, @Headers() {authorization}: any) {
    return this.consultasService.runtConsulta(createConsultaDto, authorization);
  }

  @Post('internas')
  @Auth()
  internalConsultDataBases(@Body() createConsultaDto: CreateConsultaDto, @Query() paginationDto: PaginationDto, @Headers() {authorization}: any, @GetUser() user: User) {
    return this.consultasService.consultasInternas(createConsultaDto, paginationDto, user);
  }
}
