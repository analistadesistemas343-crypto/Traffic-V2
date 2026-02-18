import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { InfractorService } from './infractor.service';
import { CreateInfractorDto } from './dto/create-infractor.dto';
import { UpdateInfractorDto } from './dto/update-infractor.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { CreateSubpoenaService } from '../create-subpoena/create-subpoena.service';

@Controller('infractor')
export class InfractorController {
  constructor(private readonly infractorService: InfractorService, private readonly createSubpoenaService: CreateSubpoenaService ) {}

  @Post()
  @Auth()
  create(@Body() createInfractorDto: CreateInfractorDto) {
    return this.infractorService.create(createInfractorDto, this.createSubpoenaService);
  }

  @Get()
  findAll() {
    return this.infractorService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.infractorService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateInfractorDto: UpdateInfractorDto) {
    return this.infractorService.update(+id, updateInfractorDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.infractorService.remove(+id);
  }
}
