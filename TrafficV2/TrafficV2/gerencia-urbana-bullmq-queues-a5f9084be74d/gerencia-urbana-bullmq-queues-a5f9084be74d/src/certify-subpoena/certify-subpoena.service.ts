import { InjectQueue } from '@nestjs/bull';
import { Injectable, OnModuleInit } from '@nestjs/common';
// import { Queue } from 'bull';
import { REDIS_QUEUE_PDF_GENERATOR_NAME, REDIS_QUEUE_CERTIFIC_SUBPOENA } from '../utils/constants';
import { io } from 'socket.io-client';
import { Worker } from 'bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class CertifySubpoenaQueueService implements OnModuleInit {
    private socket;
    private readonly myQueue: Queue;

    constructor(
        @InjectQueue("certifySubpoena")
        private readonly certifySubpoenaPdf: Queue
    ) {
        this.socket = io(process.env.API_SOCKET);
    }

    async onModuleInit() {
        const worker = new Worker(
            "certifySubpoena",
            async job => {
                // Process the job and emit an event to WebSocket server
                this.socket.emit('jobProcessed2', job.data);
            },
            {
                connection: {
                    host: process.env.PATH_REDIS,
                    port: +process.env.PORT_REDIS
                },
                concurrency: 5
            }
        );

    }

    async queueCertifySubpoenaPdf(template: any) {
        await this.certifySubpoenaPdf.add(template, {
            removeOnComplete: true,
            // lifo: true,
            removeOnFail: true,
            // stackTraceLimit: 1
        })
    }
}
