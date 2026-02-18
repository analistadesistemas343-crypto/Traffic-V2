import { InjectQueue } from '@nestjs/bull';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bull';
import { REDIS_QUEUE_PDF_GENERATOR_NAME, REDIS_QUEUE_CERTIFIC_SUBPOENA } from '../utils/constants';
import { io } from 'socket.io-client';
import { Worker } from 'bullmq';

@Injectable()
export class QueueResourceService implements OnModuleInit {
    private socket;

    constructor(
        @InjectQueue("queueSubpoenaPdfCreated")
        private readonly createSubpoenaPdf: Queue,
    ) {
        
    }

    async onModuleInit() {
        const worker = new Worker(
            'queueSubpoenaPdfCreated',
            async job => {
                // Process the job and emit an event to WebSocket server
                this.socket.emit('jobProcessed', job.data);
            },
            {
                connection: {
                    host: process.env.PATH_REDIS,
                    port: +process.env.PORT_REDIS
                },
            }
        );

    }

    async queueCreateSubpoenaPdf(template: any) {
        await this.createSubpoenaPdf.add(template, {
            removeOnComplete: true
        })
    }
}
