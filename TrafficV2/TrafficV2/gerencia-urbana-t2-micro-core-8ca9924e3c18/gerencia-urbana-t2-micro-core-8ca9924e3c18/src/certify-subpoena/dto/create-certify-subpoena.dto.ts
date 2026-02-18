import { IsNotEmpty, IsNumber, IsObject, IsString, Matches } from "class-validator";

export class CreateCertifySubpoenaDto {

    @IsNumber()
    @IsNotEmpty()
    newState: number;

    @IsString()
    @IsNotEmpty()
    @Matches(
        /^([a-zA-Z0-9]{3}\d{3}|[a-zA-Z]{3}\d{2}[a-zA-Z]|[a-zA-Z]{3}\d{2}|\d{3}[a-zA-Z]{3})$/,
        {
            message: 'Number plate not valid'
        } 
    )
    plate: string;

    @IsObject()
    @IsNotEmpty()
    infractionsInfo: {};

    @IsString()
    @IsNotEmpty()
    infractionsCode: string;
}
