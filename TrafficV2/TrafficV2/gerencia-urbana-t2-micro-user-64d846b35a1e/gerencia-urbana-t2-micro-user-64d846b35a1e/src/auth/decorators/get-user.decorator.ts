import { ExecutionContext, createParamDecorator, InternalServerErrorException } from '@nestjs/common';


export const GetUser = createParamDecorator(
    ( data: string, ctx: ExecutionContext ) => {

        const req = ctx.switchToHttp().getRequest();
        let user = req.user;

        if (!user) 
            throw new InternalServerErrorException('Usuario no encontrado validar informacion');
        
        return (!data)
            ? user
            : user[data];
    }
)