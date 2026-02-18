import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { categoryActionsFront } from './entities/category_actions_front.entity';

@Injectable()
export class CategoriesService {

  constructor(
    @InjectRepository(categoryActionsFront)
    private readonly categoryToFrontRepository: Repository<categoryActionsFront>
  ) {}

  async findAll() {
    const datatranform =  await this.categoryToFrontRepository.find();
    const datanew: any = datatranform.map( category => {
      return {
        id: category.id,
        fullName: category.name,
        prefix: category.name.toLowerCase(),
        expanded: true,
        items: category.settings
      }
    });
    return datanew;
  }
}
