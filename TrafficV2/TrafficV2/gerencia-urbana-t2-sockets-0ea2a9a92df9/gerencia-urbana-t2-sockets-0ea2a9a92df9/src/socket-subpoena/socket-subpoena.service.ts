import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';

interface ConnectedClient {
    [id: string]: Socket

}

@Injectable()
export class SocketSubpoenaService {
    
    private connectClient: ConnectedClient = {}

    registerCliente ( client: Socket ) {
        this.connectClient[client.id] = client;
    }

    removeClient( clientId: string ) {
        delete this.connectClient[clientId];
    }

    getConnetedClients( ):string[] {
        return Object.keys(this.connectClient);
    }
}
