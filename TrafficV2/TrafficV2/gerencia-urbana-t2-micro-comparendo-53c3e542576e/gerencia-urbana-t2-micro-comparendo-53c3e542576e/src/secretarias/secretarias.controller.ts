import { Controller, Get, Post, Body, Patch, Param, Delete, Query, HttpCode } from '@nestjs/common';
import { SecretariasService } from './secretarias.service';
import { CreateSecretariaDto } from './dto/create-secretaria.dto';
import { UpdateSecretariaDto } from './dto/update-secretaria.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Auth } from '../auth/decorators/auth.decorator';

@Controller('secretarias')
export class SecretariasController {
  constructor(private readonly secretariasService: SecretariasService) {}

  @Post()
  @Auth()
  create(@Body() createSecretariaDto: CreateSecretariaDto) {
    return this.secretariasService.create(createSecretariaDto);
  }

  @Patch(':nit')
  @Auth()
  createUrls(@Body() updateSecretariaDto: UpdateSecretariaDto, @Param('nit') nit: string) {
    return this.secretariasService.insertUrls(updateSecretariaDto, nit);
  }

  @Get()
  @Auth()
  findAll(@Query() PaginationDto:PaginationDto ) {
    return this.secretariasService.findAll(PaginationDto);
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id') id: string) {
    return this.secretariasService.findOne(+id);
  }

  @Get('user_form/data')
  @Auth()
  findAllRolesToUserForm() {
    return this.secretariasService.getAllSecretaries();
  }

  @Patch(':id/mod')
  @Auth()
  update(@Param('id') id: string, @Body() updateSecretariaDto: UpdateSecretariaDto) {
    return this.secretariasService.update(+id, updateSecretariaDto);
  }
}
