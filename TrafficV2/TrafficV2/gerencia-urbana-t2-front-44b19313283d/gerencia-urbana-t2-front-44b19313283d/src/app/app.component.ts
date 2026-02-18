import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd, NavigationStart, ActivatedRoute } from '@angular/router';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { Idle, DEFAULT_INTERRUPTSOURCES } from '@ng-idle/core';
import { Keepalive } from '@ng-idle/keepalive';

@Component({
  selector: 'app-my-app',
  templateUrl: './app.component.html'
})

export class AppComponent implements OnInit, OnDestroy {
  private _router: Subscription;
  public onload = true;
  public modalState = false;
  public reponseUser = false;
  public outOfPrincipalPages = false;
  public auxModal = false;

  subcriptionRouter: Subscription

  idleState = "NOT_STARTED";
  countdown?: number = null;
  lastPing?: Date = null;

  constructor(private router: Router, private idle: Idle, keepalive: Keepalive, cd: ChangeDetectorRef, activeRouter: ActivatedRoute) {
    router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        const matchRouter = e.url.match(/login|forgot|reset/gm)
        if (!matchRouter) {
          this.reset();
          this.outOfPrincipalPages = true;
          this.modalState = true;
        } else {
          this.outOfPrincipalPages = false;
          this.modalState = true;
          return;
        }
      }
    });

    idle.setIdle(1800); // how long can they be inactive before considered idle, in seconds
    idle.setTimeout(10); // how long can they be idle before considered timed out, in seconds
    idle.setInterrupts(DEFAULT_INTERRUPTSOURCES); // provide sources that will "interrupt" aka provide events indicating the user is active


    idle.onIdleStart.subscribe(() => {
      this.idleState = "IDLE";
      this.modalState = false;
    });

    idle.onIdleEnd.subscribe(() => {
      this.idleState = "NOT_IDLE";
      // console.log(`${this.idleState} ${new Date()}`)
      // this.countdown = null;
      cd.detectChanges(); // how do i avoid this kludge?
    });
    // do something when the user has timed out
    idle.onTimeout.subscribe(() => {
      this.idleState = "TIMED_OUT"
      // this.reponseUser = false;
      this.router.navigateByUrl('/auth/login');
      localStorage.clear();
      this.modalState = false;
      this.auxModal = true;
    });
    // do something as the timeout countdown does its thing
    idle.onTimeoutWarning.subscribe(seconds => {
      this.countdown = seconds;
    });
    // set keepalive parameters, omit if not using keepalive
    keepalive.interval(15); // will ping at this interval while not idle, in seconds
    keepalive.onPing.subscribe(() => this.lastPing = new Date()); // do something when it pings
  }

  ngOnDestroy(): void {
    // this.subcriptionRouter.unsubscribe();
  }

  ngOnInit() {
    window.addEventListener("load", (event) => {
      this.onload = false;
    });

    this._router = this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      const body = document.getElementsByTagName('body')[0];
      const modalBackdrop = document.getElementsByClassName('modal-backdrop')[0];
      if (body.classList?.contains('modal-open')) {
        body.classList?.remove('modal-open');
        modalBackdrop?.remove();
      }
    });

    this.reset();
  }

  reset() {
    // we'll call this method when we want to start/reset the idle process
    // reset any component state and be sure to call idle.watch()
    this.idle.watch();
    this.idleState = "NOT_IDLE";
    this.countdown = null;
    this.lastPing = null;
  }

  eventoClickNo($event) {
    this.modalState = true;
    this.router.navigateByUrl('/auth/login');
    localStorage.clear();

    this.reset()

  }

  eventoClickYes($event) {
    this.modalState = true;
    this.reset()


  }
}
