import { Injectable, EventEmitter } from '@angular/core';
import { Subject } from 'rxjs';
import { ModalComponent } from '../components/utils/modal/modal.component';

@Injectable({
  providedIn: 'root'
})
export class ModalService {

  data: any

  rolesSettings =  new EventEmitter();

  messageSubject = new Subject<string>();

  constructor() { }

  tranferData( data: any ){
    this.messageSubject.next(data);
    this.rolesSettings.emit(data);
  }

}
