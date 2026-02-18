import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';
import { Subpoena } from '../create-subpoena/entities/create-subpoena.entity';
import { Repository, DataSource } from 'typeorm';
import { handleDbException } from '../helpers/funtions';
import { Infractor } from '../infractor/entities/infractor.entity';
import * as _ from 'lodash';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger('DashboardService');
  private readonly supoenaGoal = Number(process.env.GOAL_SUPOENA_DASHBOARD);
  private readonly schema = process.env.SCHEMA_NAME;
  constructor(
    @InjectRepository(Subpoena)
    private readonly subpoenaRespository: Repository<Subpoena>,
    @InjectRepository(Infractor)
    private readonly infractorRespository: Repository<Infractor>,
    private readonly dataSource: DataSource,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,

  ) {}

  async getAllStates() {
    try {            
      const response: any = await this.cacheManager.get('subponeaByStates');

      if (response) {
        return JSON.parse(response);
      }

      const subpoenaByStates = await this.subpoenaRespository.query(`SELECT * FROM ${ this.schema }.get_all_states_v3(${ this.supoenaGoal })`);


      const subponeaByStates = {
        subpoenaByStates:subpoenaByStates.map((subpoena: any) => {
          return {
            ...subpoena,
            percentsubpoena: Math.round(subpoena.percentsubpoena)
          }
        }),
        goal: this.supoenaGoal
      }; 
      await this.cacheManager.set('subponeaByStates', JSON.stringify(subponeaByStates));
      return subponeaByStates;
    } catch (error) {
      this.logger.error(`Error in change state to subpoena certify - ${error}`);
      handleDbException(error);
    }
  }

  async getAllSubpoenasGraphiMini() {
    try {
      const response: any = await this.cacheManager.get('grafhObject');

      if (response) {
        return JSON.parse(response);
      }

      const comparendosByDayStateOne = await this.subpoenaRespository.query(`SELECT * FROM ${ this.schema }.get_per_days_by_state(1)`);
      const label1 = [];
      const series1 = [];
      for (const c of comparendosByDayStateOne) {
        label1.push(c.dayofweek);
        series1.push(c.cantidad)
      }
  
      const grafh1 = {
        labels: label1,
        series: [
          series1
        ]
      }
  
      const comparendosByDayStatethee = await this.subpoenaRespository.query(`SELECT * FROM ${ this.schema }.get_per_months_by_state(3)`);
      const label3 = [];
      const series3 = [];
      for (const c of comparendosByDayStatethee) {
        label3.push(c.mes);
        series3.push(c.cantidad)
      }
  
      const grafh3 = {
        labels: label3,
        series: [
          series3
        ]
      }
  
      const comparendosByDayStateFour = await this.subpoenaRespository.query(`SELECT * FROM ${ this.schema }.get_per_days_by_state(4)`);
      const label4 = [];
      const series4 = [];
      for (const c of comparendosByDayStateFour) {
        label4.push(c.dayofweek);
        series4.push(c.cantidad)
      }
  
      const grafh4 = {
        labels: label4,
        series: [
          series4
        ]
      }

      const grafhObject = {
        grafh1,
        grafh3,
        grafh4
      }

      await this.cacheManager.set('grafhObject', JSON.stringify(grafhObject));

      return grafhObject;
    } catch (error) {
      this.logger.error(`Error in change state to subpoena certify - ${error}`);
      handleDbException(error);
    }

  }

  async getAllTopSubpoenaAndInfractor() {
    try {
      const response: any = await this.cacheManager.get('topObject');

      if (response) {
        return JSON.parse(response);
      }

      const headerRow = ['Codigo', 'Valor', 'Cantidad'];
      const dataRows = [];
      const top3Infracions = await this.subpoenaRespository.query(`SELECT * FROM ${ this.schema }.rank_infractions_v3()`);
  
      let orderInfractios = top3Infracions.map(i => {
        return {
          ...i,
          cantidad: Number(i.cantidad),
        }
      });
      orderInfractios = _.orderBy(orderInfractios, ['cantidad'], ['desc']).slice(0,5);
      for (const t of orderInfractios) {
        dataRows.push(Object.values(t))
      }
      const dataTranformTopInfracions = {
        headerRow,
        dataRows
      }
  
      const headerRow2 = ['No Identificacion', 'Nombre', 'Cantidad'];
      const dataRows2 = [];
      const topFiveInfrators = await this.subpoenaRespository.query(`SELECT * FROM ${ this.schema }.top_five_infractors()`);
      for (const i of topFiveInfrators) {
        dataRows2.push(Object.values(i))
      }
  
      const dataTranformTopInfractors = {
        headerRow: headerRow2,
        dataRows: dataRows2
      }

      const topObject = {
        dataTranformTopInfracions,
        dataTranformTopInfractors,
        goal: this.supoenaGoal
      }

      await this.cacheManager.set('topObject', JSON.stringify(topObject));

      return topObject; 
    } catch (error) {
      this.logger.error(`Error in change state to subpoena certify - ${error}`);
      handleDbException(error);
    }
  }
}
