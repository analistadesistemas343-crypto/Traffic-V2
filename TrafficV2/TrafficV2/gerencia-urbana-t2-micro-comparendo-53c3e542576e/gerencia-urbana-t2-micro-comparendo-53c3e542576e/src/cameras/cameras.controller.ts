import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Headers } from '@nestjs/common';
import { CamerasService } from './cameras.service';
import { CreateCameraDto } from './dto/create-camera.dto';
import { UpdateCameraDto } from './dto/update-camera.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { User } from 'src/auth/entities/user.entity';

@Controller('cameras')
export class CamerasController {
  constructor(private readonly camerasService: CamerasService) {}

  @Post()
  @Auth()
  create(@Body() createCameraDto: CreateCameraDto) {
    return this.camerasService.create(createCameraDto);
  }

  @Get()
  @Auth()
  findAll(@Query() paginationDto: PaginationDto, @GetUser() user: User) {
    return this.camerasService.findAll(paginationDto, user);
  }

  @Get('user_form/data')
  @Auth()
  findAllCameraToUserForm( @Headers() {authorization}: any, @GetUser() user: User) {
    return this.camerasService.getAllCamerasFront(authorization, user);
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id') id: string, @GetUser() user: User) {
    return this.camerasService.findOne(+id, user);
  }

  @Patch(':id')
  @Auth()
  update(@Param('id') id: string, @Body() updateCameraDto: UpdateCameraDto, @GetUser() user: User) {
    return this.camerasService.update(+id, updateCameraDto, user);
  }

}
