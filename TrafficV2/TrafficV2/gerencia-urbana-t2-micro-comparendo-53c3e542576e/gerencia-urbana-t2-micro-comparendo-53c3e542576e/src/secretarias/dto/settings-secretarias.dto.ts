import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { IsOptionalCustom } from "../../decorators/email-validator-cv.decorator";

export class Settings {

    @IsString()
    @IsNotEmpty()
    days_attentions: string;

    @IsString()
    @IsNotEmpty()
    working_hours_am: string;

    @IsString()
    @IsNotEmpty()
    working_hours_pm: string;
    
    @IsString()
    city: string;

    @IsString()
    @IsOptionalCustom('email_2',{
        message: "The email address is invalid"
    })
    email_2?: string;

    @IsString()
    @IsOptionalCustom('page',{
        message: "The page address is invalid"
    })
    page?: string;

    @IsString()
    @IsOptional()
    comparecer?: string;

    @IsOptional()
    files?: any; 
}


