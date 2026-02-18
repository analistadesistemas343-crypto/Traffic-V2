import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  private url: any = environment.urlApiUpload;
  private urlPdf: any = environment.urlApiPdf;
  private reportUrl: any = environment.urlApiReports;


  constructor(private readonly http: HttpClient) { }

  uploadFile(file: any, id?:any) {
    let path = `${this.url}/upload/file`;

    return this.http.post(path, file)
  }

  getFilesFromS3(body) {
    let path = `${this.url}/upload/byname/file`;
    return this.http.post( path, body);
  }

  createPdf(body) {
    let path = `${this.urlPdf}/generatePdf`;
    return this.http.post( path, body);
  }

  getBufferExcel(body: any[]) {
    let path = `${this.reportUrl}/createFiles`;
    return this.http.post(path, body, {
      responseType: 'arraybuffer' 
    })
  }

  presignedUrls(body) {
    let path = `${this.url}/upload/presigned-url`;
    return this.http.post(path, body)
  }

  putPresigned(url, file) {
    return this.http.put( url, file, {
      headers: {
        "Content-Type": file.type,
      },
    } )
  }
}
