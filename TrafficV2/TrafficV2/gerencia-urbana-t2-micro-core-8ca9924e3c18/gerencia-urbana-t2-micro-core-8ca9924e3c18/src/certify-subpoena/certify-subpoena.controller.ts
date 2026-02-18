import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, Query } from '@nestjs/common';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { CertifySubpoenaService } from './certify-subpoena.service';
import { CreateCertifySubpoenaDto } from './dto/create-certify-subpoena.dto';
import { UpdateCertifySubpoenaDto } from './dto/update-certify-subpoena.dto';
import { User } from '../auth/entities/user.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UpdateCreateSubpoenaDto } from '../create-subpoena/dto/update-create-subpoena.dto';
import { CreateSubpoenaService } from '../create-subpoena/create-subpoena.service';

@Controller('certifySubpoena')
export class CertifySubpoenaController {
  constructor(private readonly certifySubpoenaService: CertifySubpoenaService, private readonly createSubpoenaService: CreateSubpoenaService) {}

  @Patch(':id')
  @Auth()
  certifySubpoena(@Param('id') id: string, @Body() createCertifySubpoenaDto: CreateCertifySubpoenaDto, @Headers() {authorization}: any,  @GetUser() user: User) {
    return this.certifySubpoenaService.certifySubpna(id, createCertifySubpoenaDto, authorization, user, this.createSubpoenaService);
  }

  @Get()
  @Auth()
  findAll(@Query() paginationDto: PaginationDto,  @GetUser() user: User) {
    return this.certifySubpoenaService.findAll(paginationDto, user);
  }
  

  @Get('certificate')
  @Auth()
  findAllCertificate(@Query() paginationDto: PaginationDto,  @GetUser() user: User) {
    return this.certifySubpoenaService.findAllCertifiedSubpoena(paginationDto, user);
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id') id: string) {
    return this.certifySubpoenaService.findOne(+id);
  }

  @Get(':id/occupied')
  @Auth()
  findByIdOccupiedSubpoena(@Param('id') id: string) {
    return this.certifySubpoenaService.getOccupiedSubpoena(+id);
  }

  @Get(':plate/runt')
  @Auth()
  returnInfoPlate(@Param('plate') plate: string, @Headers() {authorization}: any) {
    return this.certifySubpoenaService.getInfoPlateRunt(plate, authorization);
  }

  @Patch(':id/occupied')
  @Auth()
  update(@Param('id') id: string, @Body() updateCertifySubpoenaDto: UpdateCertifySubpoenaDto) {
    return this.certifySubpoenaService.update(+id, updateCertifySubpoenaDto);
  }

  @Patch(':id/range')
  @Auth()
  updateStateSubpoenaToCertify(@Param('id') id: string, @Body() updateCertifySubpoenaDto: UpdateCertifySubpoenaDto, @Headers() {authorization}: any,  @GetUser() user: User) {
    return this.certifySubpoenaService.certifySubpoena(+id, updateCertifySubpoenaDto, authorization,user, this.createSubpoenaService);
  }

  @Patch(':id/desertification')
  @Auth()
  decertifySubpoena(@Param('id') id: string, @Body() updateCertifySubpoenaDto: UpdateCreateSubpoenaDto, @Headers() {authorization}: any,  @GetUser() user: User) {
    return this.certifySubpoenaService.decertifiedSubpoena(+id, updateCertifySubpoenaDto, authorization,user, this.createSubpoenaService);
  }

  @Patch('update/:id/status')
  @Auth()
  updateStatusSubnoena(@Param('id') id: string, @Body() updateCertifySubpoenaDto: UpdateCertifySubpoenaDto) {
    return this.certifySubpoenaService.update(+id, updateCertifySubpoenaDto);
  }

}
