import { BadRequestException, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';

export const logger = new Logger()

export const handleDbException = (error: any) => {
    if (error.code === '23505') {
        throw new BadRequestException(error.detail);
    }
}