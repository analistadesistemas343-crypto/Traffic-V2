import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private url: any = environment.urlApiCore;

  constructor(private http: HttpClient) {
    
  }

  getDashBoard(){
    let path = `${this.url}/dashboard`;
    return this.http.get(path);
  }

  getAllStates(){
    let path = `${this.url}/dashboard/all-states`;
    return this.http.get(path);
  }

  getAllSubpoenasGraphiMini(){
    let path = `${this.url}/dashboard/all-by-days-mini`;
    return this.http.get(path);
  }

  getAllTopSubpoenaAndInfractor(){
    let path = `${this.url}/dashboard/all-tops`;
    return this.http.get(path);
  }
}
