import { Body, Controller, Post, Headers } from '@nestjs/common';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { User } from '../auth/entities/user.entity';
import { CertifySubpoenaQueueService } from './certify-subpoena.service';

@Controller('queue-cert')
export class CertifySubpoenaQueueController {
  constructor(private readonly queueResourceService: CertifySubpoenaQueueService) {}

  @Post("subpoena/certify")
  @Auth()
  async queueCertifySubpone(@Body() template: any, @GetUser() user: User, @Headers() {authorization}: any) {
    template.body.token = authorization
    return this.queueResourceService.queueCertifySubpoenaPdf(template);
  }
}
