import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Headers, UseFilters } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { InserUrlsDto } from './dto/insert-urls-user.dto';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { User } from './entities/user.entity';
import { Auth } from '../auth/decorators/auth.decorator';
import { ApiTags, ApiResponse, ApiBody } from "@nestjs/swagger";
import { IUserReponse } from './models/user-response.model';
import { HttpExceptionFilter } from '../filters/http-exception-filter.filter';
@ApiTags('Usuarios')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Auth()
  @ApiResponse({ status: 201, description: 'Creacion de usuario exitoso' })
  @ApiResponse({ status: 400, description: 'Bad request'})
  @ApiResponse({ status: 401, description: 'Unauthorized - Acceso no valido'})
  @ApiResponse({ status: 403, description: 'Forbidden - token related'})
  @UseFilters(new HttpExceptionFilter())
  create(@Body() createUserDto: CreateUserDto, @Headers() {authorization}: any) {
    return this.usersService.create(createUserDto, authorization);
  }

  @Post('insert_urls/:id')
  insertUrls(@Body() inserUrlsDto: InserUrlsDto, @Param('id') id: string) {
    return this.usersService.insertUrls(inserUrlsDto, id);
  }

  @Get()
  @Auth()
  @ApiResponse({ status: 200, description: 'Retorno de todos los usuarios', type: User })
  @ApiResponse({ status: 400, description: 'Bad request'})
  @ApiResponse({ status: 401, description: 'Unauthorized - Acceso no valido'})
  @ApiResponse({ status: 403, description: 'Forbidden - token related'})
  findAll( 
    @Query() PaginationDto:PaginationDto,
    // @GetUser() user: User
  ) {
    return this.usersService.findAll(PaginationDto);
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }

  // TODO: Agregar a serverless imporatnte
  @Get('find_parameter/:id/parameter/:param')
  @Auth()
  findOneByParameter(@Param('id') id: string, @Param('param') param: string) {
    return this.usersService.findOneValidateParams(id, param);
  }

  @Patch(':id')
  @Auth()
  @UseFilters(new HttpExceptionFilter())
  update(@Param('id') id: number, @Body() updateUserDto: UpdateUserDto, @Headers() {authorization}: any) {
    return this.usersService.update(id, updateUserDto, authorization);
  }
}
