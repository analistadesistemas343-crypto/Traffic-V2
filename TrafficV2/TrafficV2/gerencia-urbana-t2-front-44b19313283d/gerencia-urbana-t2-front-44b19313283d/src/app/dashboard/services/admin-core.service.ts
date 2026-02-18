import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { IComparendo } from '../interfaces/IComparendo';
import { Observable } from 'rxjs';
import { Socket } from 'ngx-socket-io';

@Injectable({
  providedIn: 'root'
})
export class AdminCoreService {
  public statusServer = false;
  private url: any = environment.urlApiCore;
  private urlQueue: any = environment.urlQueueSubpoena;
  private http = inject(HttpClient);
  private webSocket = inject(Socket);
  public reloadDataBase = false;

  constructor() { 
    this.statusCheck();
  }

  // socket
  statusCheck() {
    // this.webSocket.of("/api/v1")
    this.webSocket.ioSocket.nsp = "/"

    this.webSocket.on('connect', () => {
      console.log('Server connected');
      this.statusServer = true;
    })

    this.webSocket.on('disconnect', () => {
      console.log('Server disconnected');
      this.statusServer = false;
    })

    this.webSocket.on('client-updated', (client: string[]) => {
      // console.log({client})
    })

  }

  touchedSubpoena(payload) {
    this.webSocket.emit('subpoena-touched', {
      ...payload
    })
  }

  changeFromByCertify(evento) {
    return this.webSocket.fromEvent(evento)
  }


  changeDataBasesCreatePdf(evento) {
    return this.webSocket.fromEvent(evento)
  }

  dectectChangesInDataBases(evento) {
    return this.webSocket.fromEvent(evento)
  }

  // colas

  testQueue(body: any) {
    let path = `${this.urlQueue}/queue/subpoena/create`;
    return this.http.post(path, body)
  }

  certifySubpoenaQueue(body: any) {
    let path = `${this.urlQueue}/queue-cert/subpoena/certify`;
    return this.http.post(path, body)
  }

  // rest
  getAllSubpoenas(limit?:number, offset?:number): Observable<IComparendo> {
    let path = `${this.url}/createSubpoena`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IComparendo>(path);
  }

  getAllSubpoenasByCertify(limit?:number, offset?:number): Observable<IComparendo> {
    let path = `${this.url}/certifySubpoena`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IComparendo>(path);
  }

  createSuppoena(body: any) {
    return this.http.post(`${this.url}/createSubpoena`, body)
  }

  updateSubpoena(id: number, body: any) {
    return this.http.patch(`${ this.url }/createSubpoena/${ id }`, body);
  }

  updateUrlsSubpoena(id: number, body: any) {
    return this.http.patch(`${ this.url }/createSubpoena/${ id }/urls`, body);
  }

  bycertifySubpoena(id: string, body): Observable<any> {
    return this.http.patch(`${ this.url }/certifySubpoena/${ id }`, body);
  }

  getOccupedSubpoena(id: number) {
    return this.http.get(`${this.url}/certifySubpoena/${ id }/occupied`);
  }

  updateOcupped(id, body) {
    return this.http.patch(`${ this.url }/certifySubpoena/${ id }/occupied`, body);
  }

  updateCertifiedSubpoene(id, body) {
    return this.http.patch(`${ this.url }/certifySubpoena/${ id }/range`, body);
  }

  updateDesertifiedSubpoena(id, body) {
    return this.http.patch(`${ this.url }/certifySubpoena/${ id }/desertification`, body);
  }

  getAllCertifiedSubpoenas(limit?:number, offset?:number) {
    let path = `${this.url}/certifySubpoena/certificate`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IComparendo>(path);
  }

  getAllRejectedSubpoenas(limit?:number, offset?:number) {
    let path = `${this.url}/createSubpoena/rejectedAll`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IComparendo>(path);
  }

  // Moviliza
  sendToMoviliza(body) {
    return this.http.post(`${this.url}/moviliza`, body)
  }

  sendToMovilizaV2(ids: number[]) {
    return this.http.post(`${this.url}/moviliza/v2`, { ids })
  }

  getAllMoviliza(limit?:number, offset?:number) {
    let path = `${this.url}/moviliza`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<any>(path);
  }

  runtService(plate: string) {
    return this.http.get(`${this.url}/certifySubpoena/${ plate }/runt`);
  }

  updateStep(id: number, step: number){
    return this.http.patch(`${ this.url }/createSubpoena/${ id }/${ step }`, '');
  }

  retrySubpoena(id: number): Observable<any> {
    return this.http.post(`${ this.url }/createSubpoena/${ id }/retry`, {});
  }
}
