import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { InfraccionesService } from './infracciones.service';
import { CreateInfraccioneDto } from './dto/create-infraccione.dto';
import { UpdateInfraccioneDto } from './dto/update-infraccione.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('infracciones')
export class InfraccionesController {
  constructor(private readonly infraccionesService: InfraccionesService) {}

  @Post()
  @Auth()
  create(@Body() createInfraccioneDto: CreateInfraccioneDto) {
    return this.infraccionesService.create(createInfraccioneDto);
  }

  @Get()
  @Auth()
  findAll(@Query() PaginationDto:PaginationDto ) {
    return this.infraccionesService.findAll(PaginationDto);
  }

  @Get('user_form/data')
  @Auth()
  findAllCameraToUserForm() {
    return this.infraccionesService.getAllInfractions();
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id') id: string) {
    return this.infraccionesService.findOne(+id);
  }

  @Get(':name/name')
  @Auth()
  findOneByName(@Param('name') name: string) {
    return this.infraccionesService.findOneByName(name);
  }

  @Patch(':id')
  @Auth()
  update(@Param('id') id: string, @Body() updateInfraccioneDto: UpdateInfraccioneDto) {
    return this.infraccionesService.update(+id, updateInfraccioneDto);
  }

}
