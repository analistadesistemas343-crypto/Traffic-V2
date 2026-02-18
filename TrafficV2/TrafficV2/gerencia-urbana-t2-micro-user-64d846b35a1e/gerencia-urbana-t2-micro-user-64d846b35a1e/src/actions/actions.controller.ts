import { Controller, Get, Param } from '@nestjs/common';
import { ActionsService } from './actions.service';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator';


@ApiTags('Acciones')
@Controller('actions')
export class ActionsController {
  constructor(private readonly actionsService: ActionsService) {}

  @Get()
  @Auth()
  findAll() {
    return this.actionsService.findAll();
  }

}
