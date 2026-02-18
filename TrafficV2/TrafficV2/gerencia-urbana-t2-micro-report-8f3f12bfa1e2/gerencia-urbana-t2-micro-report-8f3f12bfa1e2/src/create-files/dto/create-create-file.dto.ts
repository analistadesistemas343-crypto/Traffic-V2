import { IsNotEmpty, IsString } from "class-validator";

export class CreateCreateFileDto {
    
    @IsString()
    @IsNotEmpty()
    subpoenaid: string;

}
