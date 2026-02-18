import { IsArray, IsBoolean, IsDateString, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, MinLength } from "class-validator";

export class CreateUserDto {

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    last_name: string;


    @IsString()
    @IsNotEmpty()
    identification_type: string;

    @IsNumber()
    @IsNotEmpty()
    identification_number: string;

    @IsString()
    @IsEmail()
    @IsNotEmpty()
    @Matches(
        /([-!#-'*+/-9=?A-Z^-~]+(\.[-!#-'*+/-9=?A-Z^-~]+)*|"([]!#-[^-~ \t]|(\\[\t -~]))+")@([-!#-'*+/-9=?A-Z^-~]+(\.[-!#-'*+/-9=?A-Z^-~]+)*|\[[\t -Z^-~]*])/, {
            message: 'The email address is invalid'
        }
    )
    email: string;

    @IsBoolean()
    @IsNotEmpty()
    status: boolean;

    @IsBoolean()
    @IsNotEmpty()
    is_agent: boolean;
    
    @IsString()
    @IsNotEmpty()
    role_id: string;

    @IsString()
    @IsNotEmpty()
    secretarie_id: string;

    @IsNumber()
    @IsOptional()
    agent_plate?: string;

    @IsOptional()
    @IsDateString()
    certified_until?: string;

    @IsNumber()
    @IsOptional()
    certified_as?: number;

    @IsOptional()
    @IsArray()
    files?: [] 
    //Todo: crear clase para los files interface

    @IsOptional()
    @IsDateString()
    user_who_certificate_date?: Date

    @IsOptional()
    @IsNumber()
    who_cerificate: number

}
