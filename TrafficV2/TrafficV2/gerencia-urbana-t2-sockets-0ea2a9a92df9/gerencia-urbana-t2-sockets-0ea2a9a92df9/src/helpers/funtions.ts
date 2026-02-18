import { BadRequestException, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';

export const logger = new Logger()

export const handleDbException = (error: any) => {
    if (error.code === '23505') {
        throw new BadRequestException(error.detail);
    }
    throw new BadRequestException(error);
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