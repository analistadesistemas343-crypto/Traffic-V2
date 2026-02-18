import { BadRequestException, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import * as bwipjs from 'bwip-js';

export const logger = new Logger()

export const handleDbException = (error: any) => {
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


export const generateBarCode = (param) => {
    return new Promise<Buffer>((resolve, reject) => {
        bwipjs.toBuffer(
            {
                bcid: 'code128', // Barcode type
                text: param,       // Data to encode
                scale: 3,         // Scaling factor
                height: 10,       // Barcode height
                includetext: true // Include human-readable text
            },
            (err, buffer) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(buffer);
                }
            }
        );
    });
}