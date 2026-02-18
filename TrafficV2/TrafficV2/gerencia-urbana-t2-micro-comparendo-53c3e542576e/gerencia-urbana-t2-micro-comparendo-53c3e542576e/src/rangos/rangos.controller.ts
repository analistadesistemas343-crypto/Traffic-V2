import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { RangosService } from './rangos.service';
import { CreateRangoDto } from './dto/create-rango.dto';
import { UpdateRangoDto } from './dto/update-rango.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { User } from 'src/auth/entities/user.entity';

@Controller('rango')
export class RangosController {
  constructor(private readonly rangosService: RangosService) {}

  @Post()
  @Auth()
  create(@Body() createRangoDto: CreateRangoDto) {
    return this.rangosService.create(createRangoDto);
  }

  @Get()
  @Auth()
  findAll(@Query() paginationDto: PaginationDto, @GetUser() user: User) {
    return this.rangosService.findAll(paginationDto, user);
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id') id: string, @GetUser() user: User) {
    return this.rangosService.findOne(+id, user);
  }

  @Patch(':id/status')
  @Auth()
  updateStatus(@Param('id') id: string, @Body() updateRangoDto: UpdateRangoDto, @GetUser() user: User) {
    return this.rangosService.changeStatus(+id, updateRangoDto, user);
  }

  @Patch(':id/update_range')
  @Auth()
  updateRanges(@Param('id') id: string, @Body() updateRangoDto: UpdateRangoDto, @GetUser() user: User) {
    return this.rangosService.update(+id, updateRangoDto, user);
  }

}
