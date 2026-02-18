import { IsArray, IsNumber, ArrayMinSize, ArrayMaxSize } from 'class-validator';

export const MOVILIZA_V2_MAX_IDS = 200;

export class CreateMovilizaIdsDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'ids debe tener al menos un comparendo' })
  @ArrayMaxSize(MOVILIZA_V2_MAX_IDS, {
    message: `ids no puede superar ${MOVILIZA_V2_MAX_IDS} comparendos por request`,
  })
  @IsNumber({}, { each: true })
  ids: number[];
}
