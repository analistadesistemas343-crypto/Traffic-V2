import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ParametersService } from './parameters.service';
import { Auth } from '../auth/decorators/auth.decorator';

@Controller('parameters')
export class ParametersController {
  constructor(private readonly parametersService: ParametersService) {}

  @Get()
  @Auth()
  findAll() {
    return this.parametersService.findOne();
  }

}
