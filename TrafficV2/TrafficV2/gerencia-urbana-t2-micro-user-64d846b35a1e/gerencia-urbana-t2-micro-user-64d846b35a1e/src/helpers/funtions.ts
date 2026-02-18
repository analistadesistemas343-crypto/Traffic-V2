import { BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { Role } from '../roles/entities/role.entity';

export const logger = new Logger()

export const handleDbException = (error: any) => {
    if (error.code === '23505') {
        throw new BadRequestException(error.detail);
    }
    // logger.error(error);
    throw new InternalServerErrorException('Unexpected error, check server logs');
}

export const paginateResponse = (data: any, page: number, limit: number) => {
    const [result, total, headers] = data;
    const lastPage = Math.ceil(total / limit);
    const nextPage = page + 1 > lastPage ? null : page + 1;
    const prevPage = page - 1 < 1 ? null : page - 1;
    return {
        statusCode: 'success',
        data: [...result],
        headers,
        count: total,
        currentPage: page,
        nextPage: nextPage,
        prevPage: prevPage,
        lastPage: lastPage,
    }
}