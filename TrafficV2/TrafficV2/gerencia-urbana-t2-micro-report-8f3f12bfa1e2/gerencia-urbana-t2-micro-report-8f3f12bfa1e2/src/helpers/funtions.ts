import { BadRequestException, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';

export const logger = new Logger()

export const handleDbException = (error: any) => {
    // console.log("🚀 ~ file: funtions.ts:6 ~ handleDbException ~ error:", error)
    if (error.code === '23505' || error.code === '22P02') {
        throw new BadRequestException(error.detail);
    } else if (error.status === 404) {
        throw new NotFoundException(error.response.message);
    } else if (error.status === 400) {
        throw new BadRequestException(error.response.message);
    } else {
        throw new InternalServerErrorException('Unexpected error, check server logs');
    }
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