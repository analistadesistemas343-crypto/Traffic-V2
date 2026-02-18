import { IsEmail, IsNotEmpty } from "class-validator";

export class CreateRecoverPasswordDto {

    @IsEmail()
    @IsNotEmpty()
    email: string;
}
