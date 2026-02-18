import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { IResponseSecretaries } from '../interfaces/secretaries.interface';
import citys from '../../../static/city.json';
import departaments from '../../../static/departament.json';
import _ from 'lodash';


export class Task {
  ID: number | undefined;
  Assignee: string | undefined;
  Subject: string | undefined;
  disabled?: boolean | undefined;
}

const employeesList: string[] = [
  'John Heart', 'Samantha Bright', 'Arthur Miller', 'Robert Reagan', 'Greta Sims', 'Brett Wade',
  'Sandra Johnson', 'Ed Holmes', 'Barb Banks', 'Kevin Carter', 'Cindy Stanwick', 'Sammy Hill', 'Davey Jones', 'Victor Norris',
  'Mary Stern', 'Robin Cosworth', 'Kelly Rodriguez', 'James Anderson', 'Antony Remmen', 'Olivia Peyton', 'Taylor Riley',
  'Amelia Harper', 'Wally Hobbs', 'Brad Jameson', 'Karen Goodson', 'Marcus Orbison', 'Sandy Bright', 'Morgan Kennedy',
  'Violet Bailey', 'Ken Samuelson', 'Nat Maguiree', 'Bart Arnaz', 'Leah Simpson', 'Arnie Schwartz', 'Billy Zimmer', 'Samantha Piper',
  'Maggie Boxter', 'Terry Bradley', 'Gabe Jones', 'Lucy Ball', 'Jim Packard', 'Hannah Brookly', 'Harv Mudd', 'Clark Morgan',
  'Todd Hoffman', 'Jackie Garmin', 'Lincoln Bartlett', 'Brad Farkus', 'Jenny Hobbs', 'Dallas Lou', 'Stu Pizaro',
];

@Injectable({
  providedIn: 'root'
})
export class AdminParameterService {

  private url: any = environment.urlApiComparendos;


  constructor(private readonly http: HttpClient) { }


  getAllSecretaries(limit?:number, offset?:number): Observable<IResponseSecretaries> {
    let path = `${this.url}/secretarias`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IResponseSecretaries>(path);
  }

  create(body) {
    return this.http.post(`${this.url}/secretarias`, body);
  }

  insertUrl(nit: string, urls: any) {
    let path = `${this.url}/secretarias/${ nit }`;
    return this.http.patch(path, urls);
  }

  getCity(): string[] {
    return departaments.map(departament => departament.name)
  }

  getDepartament() {
    const dataFrontCity = [];
    for (const city of citys) {
      const data = departaments.filter(departament => departament.id_departamento === city.id)
      .map( format => {
        const data = []
        data.push(format.name);
        return data;
      });
      dataFrontCity.push({
        letter: city.departamento,
        names:_.flattenDeep(data)
      });
    }

    return _.flattenDeep(dataFrontCity);
  }

  getAllSecretariesFromUserForm() {
    let path = `${this.url}/secretarias/user_form/data`;
    return this.http.get(path);
  }

  updateSecretarie(id: number, body: any) {
    return this.http.patch(`${ this.url }/secretarias/${ id }/mod`, body);
  }


}
