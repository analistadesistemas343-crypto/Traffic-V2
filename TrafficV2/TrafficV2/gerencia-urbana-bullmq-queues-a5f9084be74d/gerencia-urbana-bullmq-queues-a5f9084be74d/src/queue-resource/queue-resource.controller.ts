import { Body, Controller, Post, Headers } from '@nestjs/common';
import { QueueResourceService } from './queue-resource.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { User } from '../auth/entities/user.entity';

@Controller('queue')
export class QueueResourceController {
  constructor(private readonly queueResourceService: QueueResourceService) {}

  @Post("subpoena/create")
  @Auth()
  async queueCreateSubpoenaPdf(@Body() template: any, @GetUser() user: User, @Headers() {authorization}: any) {
    template.body.token = authorization
    return this.queueResourceService.queueCreateSubpoenaPdf(template);
  }

  // @Post("subpoena/certify/test")
  // @Auth()
  // async queueCertifySubpone(@Body() template: any, @GetUser() user: User, @Headers() {authorization}: any) {
  //   // template?.body.token = authorization
  //   console.log("===>", template)
  //   return this.queueResourceService.queueCertifySubpoenaPdf(template);
  // }
}
