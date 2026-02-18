
import { Sort } from '@angular/material/sort';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Observable, Observer, of as observableOf } from 'rxjs';
import { UploadService } from '../services/upload.service';

declare const $: any;


export class FuntionsHelpers {

    private notify = [];

    
    constructor(
        private readonly _liveAnnouncer: LiveAnnouncer,
        private readonly uploadService?: UploadService
    ) {

    }

    showNotification(from: any, align: any, colorNotification: number, message: any, icon?: string) {
        const type = ['', 'info', 'success', 'warning', 'danger', 'rose', 'primary'];
        icon = !icon ? "notifications" : icon
        const notifyInstance = $.notify({
            icon: 'notifications',
            message,
        }, {
            type: type[colorNotification],
            placement: {
                from: from,
                align: align
            },
            template: '<div data-notify="container" class="col-xs-11 col-sm-3 alert alert-{0} alert-with-icon" role="alert">' +
                '<button mat-raised-button type="button" aria-hidden="true" class="close" data-notify="dismiss">  <i class="material-icons">close</i></button>' +
                `<i class="material-icons" data-notify="icon">${ icon }</i> ` +
                '<span data-notify="title">{1}</span> ' +
                '<span data-notify="message">{2}</span>' +
                '<div class="progress" data-notify="progressbar">' +
                '<div class="progress-bar progress-bar-{0}" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" style="width: 0%;"></div>' +
                '</div>' +
                '<a href="{3}" target="{4}" data-notify="url"></a>' +
                '</div>'
        });

        if (localStorage.getItem("notify")) {
            const notification = JSON.parse(localStorage.getItem("notify"));
            notification.push({
                message
            })

            this.notify = notification
            localStorage.setItem("notify", JSON.stringify(this.notify))
        } else {
            this.notify.push({message: message})
            localStorage.setItem("notify", JSON.stringify(this.notify))
        }
    }

    announceSortChange(sortState: Sort) {
        if (sortState.direction) {
            this._liveAnnouncer.announce(`Sorted ${sortState.direction}ending`);
        } else {
            this._liveAnnouncer.announce('Sorting cleared');
        }
    }

    uploadFiles(fileUpload: any, idNumber: string, folder: string, option: string) {
        const filesIncludes = ['png', 'pdf', 'jpg', 'jpeg', 'mp4', 'avi'];
        const formDataSign = new FormData();
        formDataSign.set('file', fileUpload.file);
        formDataSign.set('metadata', JSON.stringify({
            "id_number": idNumber,
            "type": fileUpload.type,
            "folder": folder,
            "option": option
        }));
        // console.log("🚀 ~ file: funtions.ts:64 ~ FuntionsHelpers ~ uploadFiles ~ formDataSign:", formDataSign)
        if (!filesIncludes.includes(fileUpload.file.type.split('/')[1])) {
            return null;
        } else {
            return new Observable<any>((observer: Observer<any>) => {
                this.uploadService.uploadFile(formDataSign)
                    .subscribe((file: any) => {
                        observer.next({
                            path: file.path,
                            file_type: file.extension,
                            original_file_name: fileUpload.file.name,
                            type: fileUpload.type,
                        });
                        observer.complete();
                    })
            })
        }

    }


    fileUploadVideo(fileUpload: any, url) {
        const filesIncludes = ['mp4'];
        const formDataSign = new FormData();
        formDataSign.set('file', fileUpload.file);

        // console.log("🚀 ~ file: funtions.ts:64 ~ FuntionsHelpers ~ uploadFiles ~ formDataSign:", formDataSign)
        if (!filesIncludes.includes(fileUpload.file.type.split('/')[1])) {
            this.showNotification('top', 'right', 4, `Ohh!, ha ocurrido un error - Verifica lo archivos`);
            return null;
        } else {
            return new Observable<any>((observer: Observer<any>) => {
                this.uploadService.putPresigned(url, formDataSign)
                    .subscribe((file: any) => {
                        observer.next({
                            // path: file.path,
                            // file_type: file.extension,
                            // original_file_name: fileUpload.file.name,
                            // type: fileUpload.type,
                        });
                        observer.complete();
                    })
            })
        }

    }
}