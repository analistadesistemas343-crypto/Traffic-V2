import { Controller, Get, Post, Body, Patch, Param, Query, Headers } from '@nestjs/common';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { CreateSubpoenaService } from './create-subpoena.service';
import { CreateCreateSubpoenaDto } from './dto/create-create-subpoena.dto';
import { UpdateCreateSubpoenaDto } from './dto/update-create-subpoena.dto';
import { User } from '../auth/entities/user.entity';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('createSubpoena')
export class CreateSubpoenaController {
  constructor(private readonly createSubpoenaService: CreateSubpoenaService) {}

  @Post()
  @Auth()
  create(@Body() createCreateSubpoenaDto: CreateCreateSubpoenaDto, @GetUser() user?: User) {
    return this.createSubpoenaService.create(createCreateSubpoenaDto, user);
  }

  @Get()
  @Auth()
  findAll(@Query() paginationDto: PaginationDto, @GetUser() user?: User) {
    return this.createSubpoenaService.findAll(paginationDto, user);
  }
  
  @Get('rejectedAll')
  @Auth()
  findAllRejected(@Query() paginationDto: PaginationDto, @GetUser() user?: User) {
    return this.createSubpoenaService.findAllRejected(paginationDto, user);
  }

  @Get('failed/all')
  @Auth()
  findAllFailed(@Query() paginationDto: PaginationDto, @GetUser() user?: User) {
    return this.createSubpoenaService.findFailedSubpoenas(paginationDto, user);
  }

  @Post('retry/multiple')
  @Auth()
  retryMultipleSubpoenas(@Body() body: { ids: number[] }, @Headers() headers: any) {
    const token = headers['authorization'] || headers['Authorization'];
    return this.createSubpoenaService.retryMultipleSubpoenas(body.ids, token);
  }

  @Post(':id/retry')
  @Auth()
  retrySubpoena(@Param('id') id: string, @Headers() headers: any) {
    const token = headers['authorization'] || headers['Authorization'];
    return this.createSubpoenaService.retrySubpoena(+id, token);
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id') id: string) {
    return this.createSubpoenaService.findOne(+id);
  }

  @Patch(':id')
  @Auth()
  update(@Param('id') id: string, @Body() updateCreateSubpoenaDto: UpdateCreateSubpoenaDto) {
    return this.createSubpoenaService.update(+id, updateCreateSubpoenaDto);
  }

  @Patch(':id/urls')
  @Auth()
  updateUrls(@Param('id') id: string, @Body() urls: []) {
    return this.createSubpoenaService.updateUrls(+id, urls);
  }

  @Patch(':id/:step')
  @Auth()
  updateStep(@Param('id') id: string, @Param('step') step: string) {
    return this.createSubpoenaService.updateStep(+id, +step);
  }

  @Patch(':id/rejected')
  @Auth()
  rejectCauseSubpoena(@Param('id') id: string, @Body() updateCreateSubpoenaDto: UpdateCreateSubpoenaDto, @GetUser() user: User) {
    return this.createSubpoenaService.update(+id, updateCreateSubpoenaDto, user);
  }

  @Get('/runt/token')
  @Auth()
  getTokenRunt() {
    return this.createSubpoenaService.getTokenRunt();
  }

  @Post('/runt/plate')
  @Auth()
  getInfoPlateRunt(@Body() createCreateSubpoenaDto: any, @Headers() test: any) {
    // console.log("🚀 ~ CreateSubpoenaController ~ getInfoPlateRunt ~ test:", test)
    const headerFromRequest = test['x-runt'];
    return this.createSubpoenaService.getInfoRuntPlate(createCreateSubpoenaDto, headerFromRequest);
  }
}
