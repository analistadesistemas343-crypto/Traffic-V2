import { applyDecorators, UseGuards } from '@nestjs/common';
// import { AuthGuard } from '@nestjs/passport';
import { AuthGuard } from '../guards/user-role/user-role.guard';


export function Auth() {
  return applyDecorators(
    // SetMetadata('roles', roles),
    UseGuards(AuthGuard),
//     ApiUnauthorizedResponse({ description: 'Unauthorized' }),
  );
}