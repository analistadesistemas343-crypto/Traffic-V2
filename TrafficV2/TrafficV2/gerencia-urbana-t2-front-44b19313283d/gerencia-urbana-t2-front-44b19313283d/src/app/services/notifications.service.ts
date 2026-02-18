import { Injectable, EventEmitter } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {

  notifications =  new EventEmitter();
  testSubject = new Subject<string>();


  constructor() { }


  tranferNotification( data: any ){
    const data2 = localStorage.getItem("notifications")
    this.notifications.emit(data);
    this.testSubject.next(data);
  }
}
