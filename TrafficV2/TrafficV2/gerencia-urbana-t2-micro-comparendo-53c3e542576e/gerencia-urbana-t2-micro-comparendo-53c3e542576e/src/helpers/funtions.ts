import { BadRequestException, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';

export const logger = new Logger()

export const handleDbException = (error: any) => {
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

export function range(start, end) {
    let count = 0;
    var ans = [];
    for (let i = start; i <= end; i++) {
        count++
        ans.push({
            id: count,
            number: i.toString(),
            used: false,
            excluded: false,
            id_comparendo: null,
            created: new Date()
        });
    }
    return ans;
}

export function rangeupdated(start, end) {
    let count = 0;
    var ans = [];
    for (let i = start; i <= end; i++) {
        count++
        ans.push({
            // id: count,
            number: i.toString(),
            excluded: true,
        });
    }
    return ans;
}