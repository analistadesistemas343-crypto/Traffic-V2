import { IsOptional, IsString, IsBoolean, IsArray, IsJSON, IsObject } from "class-validator";


export class CreateRoleDto {

    @IsString()
    name: string;

    @IsArray()
    actions: [];

    @IsOptional()
    @IsBoolean()
    status?: boolean;

    @IsOptional()
    @IsBoolean()
    isAgent?: boolean;
}
