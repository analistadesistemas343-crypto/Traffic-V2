import { Type } from "class-transformer";
import { IsEmail, IsJSON, IsNotEmpty, IsNotEmptyObject, IsObject, IsPhoneNumber, IsString, Matches, MaxLength, ValidateNested } from "class-validator";
import { Settings } from "./settings-secretarias.dto";


export class CreateSecretariaDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    address: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    @Matches(
        /^\d+$/, {
        message: 'The nit number is invalid'
    }
    )
    nit: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    @IsEmail()
    @Matches(
        /([-!#-'*+/-9=?A-Z^-~]+(\.[-!#-'*+/-9=?A-Z^-~]+)*|"([]!#-[^-~ \t]|(\\[\t -~]))+")@([-!#-'*+/-9=?A-Z^-~]+(\.[-!#-'*+/-9=?A-Z^-~]+)*|\[[\t -Z^-~]*])/, {
        message: 'The email address is invalid'
    }
    )
    email_1: string;

    @IsString()
    @IsNotEmpty()
    // @IsPhoneNumber("CO", { message: "The phone number is not valid" })
    phone: string;

    @IsObject()
    @IsNotEmptyObject()
    @ValidateNested({ each: true })
    @Type(() => Settings)
    settings: {
        days_attentions: string;
        email_2?: string,
        page?: string;
        working_hours_am?: string;
        working_hours_pm?: string;
        comparecer?: string;
        city: string;
        files: any
    };
}



