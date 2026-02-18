import { Controller, Get, Post, Body, Patch, Param, Delete, HttpStatus, HttpCode } from '@nestjs/common';
import { RecoverPasswordService } from './recover-password.service';
import { CreateRecoverPasswordDto } from './dto/create-recover-password.dto';
import { UpdateRecoverPasswordDto } from './dto/update-recover-password.dto';

@Controller('recover-password')
export class RecoverPasswordController {
  constructor(private readonly recoverPasswordService: RecoverPasswordService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  create(@Body() createRecoverPasswordDto: CreateRecoverPasswordDto) {
    return this.recoverPasswordService.findEmail(createRecoverPasswordDto);
  }

  @Patch(':id')
  resetPassword(@Param('id') id: number, @Body() password: UpdateRecoverPasswordDto,) {
    return this.recoverPasswordService.resetPassword(id, password);
  }

  @Get(':id')
  validateUrl(@Param('id') id: number) {
    return this.recoverPasswordService.validUrl(id);
  }

}
