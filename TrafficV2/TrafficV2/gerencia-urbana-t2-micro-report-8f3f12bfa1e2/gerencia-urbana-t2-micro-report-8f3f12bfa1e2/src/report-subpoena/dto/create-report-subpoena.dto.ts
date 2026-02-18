import { IsNotEmpty, IsNumber, IsObject, IsString, Matches, IsDateString, IsOptional } from "class-validator";



export class CreateReportSubpoenaDto {

    // @IsDateString()
    @IsOptional()
    initialDate?: string;

    // @IsDateString()
    @IsOptional()
    endDate?: string;
    
    @IsOptional()
    @IsNumber()
    state?: number;

    @IsOptional()
    @IsString()
    plate?: string;

    @IsOptional()
    @IsNumber()
    camera_id?: number

    @IsOptional()
    @IsNumber()
    infraction_id?: number

    @IsOptional()
    @IsNumber()
    range_id?: number
}
