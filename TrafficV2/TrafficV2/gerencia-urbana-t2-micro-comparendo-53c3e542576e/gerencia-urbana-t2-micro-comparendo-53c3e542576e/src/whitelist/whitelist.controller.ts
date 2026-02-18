import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { WhitelistService } from './whitelist.service';
import { CreateWhitelistDto } from './dto/create-whitelist.dto';
import { UpdateWhitelistDto } from './dto/update-whitelist.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('whitelist')
export class WhitelistController {
  constructor(private readonly whitelistService: WhitelistService) {}

  @Post()
  @Auth()
  create(@Body() createWhitelistDto: CreateWhitelistDto) {
    return this.whitelistService.create(createWhitelistDto);
  }

  @Get()
  @Auth()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.whitelistService.findAll(paginationDto);
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id') id: string) {
    return this.whitelistService.findOne(+id);
  }

  @Patch(':id')
  @Auth()
  update(@Param('id') id: string, @Body() updateWhitelistDto: UpdateWhitelistDto) {
    return this.whitelistService.update(+id, updateWhitelistDto);
  }

  @Get(':plateId/plate')
  @Auth()
  findOnePlate(@Param('plateId') plate: string) {
    return this.whitelistService.findOneByPlate(plate);
  }
}
