import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException,  } from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from './entities';
import { DataSource, Repository } from 'typeorm';
import { handleDbException, paginateResponse } from '../helpers/funtions';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Actions } from '../actions/entities/action.entity';
import { RolesActions } from './entities/roles_actions';
import * as _ from 'lodash';
import { CategoriesService } from '../categories/categories.service';

@Injectable()
export class RolesService {
  private readonly logger = new Logger('ProductService');


  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Actions)
    private readonly actionsRepository: Repository<Actions>,
    @InjectRepository(RolesActions)
    private readonly actionRoleRepository: Repository<RolesActions>,
    private readonly dataSource: DataSource,
    private readonly categoryService: CategoriesService
  ) {

  }

  async create(createRoleDto: CreateRoleDto) {
    try {
      let { name, status = false , actions, isAgent } = createRoleDto;

      const roleCreation = this.roleRepository.create({
        name,
        status
      });
      
      actions = actions.filter(d => d) as any

      const resultRoleInsert = await this.roleRepository.save(roleCreation);
      const actionsCreation = this.actionsRepository.create({
        settings: actions
      });
      const resultActionsInsert = await this.actionsRepository.save(actionsCreation);
      const actionsRoleCreation = this.actionRoleRepository.create({
        actions_id: resultActionsInsert.id,
        role_id: resultRoleInsert.id
      });
      await this.actionRoleRepository.save(actionsRoleCreation);
      return;
    } catch (error) {
      this.logger.error(`Error in creation role error - ${error}`);
      handleDbException(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    const pagination = paginationDto;

    const take= pagination.limit || 10
    const page=pagination.offset || 1;
    const skip= (page-1) * take ;

    const roles = await this.roleRepository.findAndCount(
      {
          order: { id: "ASC" },
          take: take,
          skip: skip,
      }
    );

    const keysFromRoles = roles[0].map(r => {
      let [ id, ...rest ] = Object.keys(r);
      const headerTransform = [id, rest[0]='Nombre', rest[1]='Estatus', 'Acciones'];
      return headerTransform;
    })[0];



    const dataSource = roles[0].map(async(role)=> {
      const idActionsManyToMany = await this.actionRoleRepository.findOne({
        where:{
          role_id: role.id,
        }
      });
      const actionById = await this.actionsRepository.findOne({
        where:{
          id: idActionsManyToMany.actions_id
        }
      });
      // console.log("🚀 ~ file: roles.service.ts:96 ~ RolesService ~ dataSource ~ actionById:", actionById)

      const settingActions =  actionById.settings.filter((d: any) => d);

      const filterActions = _.chain(settingActions)
                            .groupBy('id')
                            .map(d => d.pop())
                            .value();

      const allCategory = await this.categoryService.findAll();

      const unionExistActions = _.uniqBy(_.union(filterActions, allCategory), 'id');

      return {
        id: role.id,
        Nombre: role.name,
        Estatus: role.status ? 'Activo': 'Inactivo',
        status: role.status,
        actions: unionExistActions
      }
    });

    const newDataSource = await Promise.all(dataSource)
    .then(result => result)

    roles[0] = newDataSource as any;
    roles.push(keysFromRoles as any);

    return paginateResponse(roles ,page,take);
  }

  async findOne(id: number) {

    let role = await this.roleRepository.findOneBy( { id } );

    if (!role ) throw new NotFoundException(`The role with ${ id } does not exists`);

    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto) {

    let { actions ,...updateTo }: any = updateRoleDto;

    actions = actions.filter(d => d);

    const roleToUpdate = await this.roleRepository.preload({
      id,
      ...updateTo
    });

    if (!roleToUpdate) throw new NotFoundException(`The Role with ${ id } does not exist`);
    
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const findIdActionRole = await this.actionRoleRepository.findOneBy( { role_id: id } );    
      const findActionByIdRole = await this.actionsRepository.findOneBy({ id: findIdActionRole.actions_id });
      
      await this.actionRoleRepository.delete({
        role_id: id,
        actions_id: findActionByIdRole.id
      });

      await this.actionsRepository.delete({ 
        id: findActionByIdRole.id
      });

      const toJsonSettings = actions 
      const actionsCreation = this.actionsRepository.create({
        settings: toJsonSettings
      });

      const resultActionsInsert = await this.actionsRepository.save(actionsCreation);
      const actionsRoleCreation = this.actionRoleRepository.create({
        actions_id: resultActionsInsert.id,
        role_id: id
      });

      await this.actionRoleRepository.save(actionsRoleCreation);
      await queryRunner.manager.save( roleToUpdate );
      await queryRunner.commitTransaction();
      await queryRunner.release();
      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      handleDbException(error);
    }
  }

  async updateStatus(id: number) {
    await this.findOne(id);
  }

  async getAllRoles() {
    return (await this.roleRepository.find()).filter(role => role.status);
  }
}
