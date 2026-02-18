import { Injectable } from '@nestjs/common';
import { CreateActionDto } from './dto/create-action.dto';
import { UpdateActionDto } from './dto/update-action.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Actions } from './entities/action.entity';

@Injectable()
export class ActionsService {

  constructor(
      @InjectRepository(Actions)
      private readonly viewActionsRepository: Repository<Actions>
    ) {
    
  }

  async findAll() {
    return await this.viewActionsRepository.find()
  }

}
