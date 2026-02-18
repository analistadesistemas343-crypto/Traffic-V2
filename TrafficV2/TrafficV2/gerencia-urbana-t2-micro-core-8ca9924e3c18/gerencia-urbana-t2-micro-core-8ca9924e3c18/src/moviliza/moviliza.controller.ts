import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { MovilizaService } from './moviliza.service';
import { CreateMovilizaDto } from './dto/create-moviliza.dto';
import { CreateMovilizaIdsDto } from './dto/create-moviliza-ids.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { User } from '../auth/entities/user.entity';

@Controller('moviliza')
export class MovilizaController {
  constructor(private readonly movilizaService: MovilizaService) {}

  @Post()
  @Auth()
  create(@Body() createMovilizaDto: CreateMovilizaDto[]) {
    return this.movilizaService.create(createMovilizaDto);
  }

  @Post('v2')
  @Auth()
  createFromIds(@Body() dto: CreateMovilizaIdsDto, @GetUser() user: User) {
    return this.movilizaService.createFromIds(dto, user);
  }

  @Get()
  @Auth()
  getAll(@Query() paginationDto: PaginationDto, @GetUser() user: User) {
    return this.movilizaService.getAllMoviliza(paginationDto, user);
  }
}
