import { Injectable } from '@nestjs/common';
import { parameters } from './static/parameters';

@Injectable()
export class ParametersService {

  findOne() {
    return parameters;
  }

}
