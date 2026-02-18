import { PartialType } from '@nestjs/swagger';
import { IsString, IsStrongPassword } from 'class-validator';
import { CreateRecoverPasswordDto } from './create-recover-password.dto';

export class UpdateRecoverPasswordDto extends PartialType(CreateRecoverPasswordDto) {

    @IsString()
    @IsStrongPassword()
    password: string
}
