import { Module } from '@nestjs/common';
import { SocketSubpoenaService } from './socket-subpoena.service';
import { SocketSubpoenaGateway } from './socket-subpoena.gateway';

@Module({
  providers: [SocketSubpoenaGateway, SocketSubpoenaService],
  imports: [
  ]
})
export class SocketSubpoenaModule {}
