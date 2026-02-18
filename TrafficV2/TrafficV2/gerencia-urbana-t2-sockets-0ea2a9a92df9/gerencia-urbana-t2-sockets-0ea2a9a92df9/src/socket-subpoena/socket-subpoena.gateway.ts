import { OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayInit, ConnectedSocket } from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { SocketSubpoenaService } from './socket-subpoena.service';
// import { CertifySubpoenaService } from '../certify-subpoena/certify-subpoena.service';
import { Logger, UnauthorizedException } from '@nestjs/common';
import { CoreApi } from '../apis/core.api';
import { HttpService } from '@nestjs/axios';

@WebSocketGateway({ namespace: '/', cors: {
  origin: "*",
  optionsSuccessStatus: 200,
  methods: 'GET, POST',
  credentials: true
}})
export class SocketSubpoenaGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit {

  private readonly logger = new Logger(SocketSubpoenaGateway.name);
  private http = new HttpService();
  private coreService = new CoreApi(this.http);
  
  @WebSocketServer() wss: Server

  changeInDataBase: boolean = false;
  changeCreationSubpoena: boolean = false;

  constructor(
      private readonly socketSubpoenaService: SocketSubpoenaService
    ) {
    }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers['authorization'];

      if (!token) {
        this.socketSubpoenaService.removeClient( client.id )
        throw new UnauthorizedException('Token not provided');
      }

      this.wss.emit('client-updated', this.socketSubpoenaService.getConnetedClients());

      this.logger.log(`Client id: ${client.id} connected`);
    } catch (error) {
      console.error('Connection error:', error.message);
      client.disconnect(); // Disconnect unauthorized clients
    }
  }

  afterInit(server: any) {
    this.logger.log("Initialized");
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Cliend id:${client.id} disconnected`);
    this.socketSubpoenaService.removeClient( client.id )
    this.wss.emit('client-updated', this.socketSubpoenaService.getConnetedClients());
  }

  @SubscribeMessage('subpoena-touched')
  async onSubpoenaTouched( client: Socket,  payload: any) {
    const token = client.handshake.auth?.token || client.handshake.headers['authorization'];
    await this.coreService.updateStatus(payload.id, {
      occupied: payload.occupied
    }, token)
    this.changeInDataBase = true;
    this.wss.emit('change-data-base', {
      id: payload.id,
      status: this.changeInDataBase,
      occupied: payload.occupied,
      user: payload.user
    })
  }

  @SubscribeMessage('change-from-queue-inprocess')
  async onSubpoenaUpdateInprocess( client: Socket,  payload: any) {
    console.log(client.id, payload)
    this.changeCreationSubpoena = true;
    this.wss.emit('change-data-base-inprocess', {
      id: payload.id,
      status: this.changeCreationSubpoena
    })
  }
  @SubscribeMessage('change-from-queue-pdf')
  async onSubpoenaCreatePdf( client: Socket,  payload: any) {
    console.log(client.id, payload)
    this.changeCreationSubpoena = true;
    this.wss.emit('change-data-base-pdf', {
      id: payload.id,
      status: this.changeCreationSubpoena,
    })
  }


  @SubscribeMessage('change-from-queue-url')
  async onSubpoenaUpdatePdf( client: Socket,  payload: any) {
    console.log(client.id, payload)
    this.changeCreationSubpoena = true;
    this.wss.emit('change-data-base-url', {
      id: payload.id,
      status: this.changeCreationSubpoena,
    })
  }

  @SubscribeMessage('change-from-queue-by-certify')
  async onSubpoenaByCertify( client: Socket,  payload: any) {
    console.log('====>',client.id, payload)
    this.changeCreationSubpoena = true;
    this.wss.emit('change-data-by-certify', {
      id: payload.idSubpoena,
      status: this.changeCreationSubpoena,
    })
  }
}
