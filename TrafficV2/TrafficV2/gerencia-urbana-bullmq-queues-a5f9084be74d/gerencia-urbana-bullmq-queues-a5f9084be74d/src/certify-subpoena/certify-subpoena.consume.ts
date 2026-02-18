import { Processor, Process } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import { Job } from "bull";
import { HttpService } from '@nestjs/axios';
import { REDIS_QUEUE_PDF_GENERATOR_NAME, REDIS_QUEUE_CERTIFIC_SUBPOENA } from '../utils/constants';
import { PdfApi } from '../apis/pdf.api';
import { CoreApi } from '../apis/core.api';
import { io } from 'socket.io-client';

@Processor("certifySubpoena")
export class CertifySubpoenaQueueCorsumer  {

    private readonly logger = new Logger(CertifySubpoenaQueueCorsumer.name)

    private readonly http = new HttpService();

    // private readonly pdfApi = new PdfApi(this.http);
    private readonly coreApi = new CoreApi(this.http);
    private readonly socket = io(process.env.API_SOCKET); // Connect to the WebSocket server


    @Process()
    async certifySubpoenaPdf(job: Job<unknown | any>) {
        try {
            const { body, id } = job.data;
            const { token, ...rest } = body;
            const reponseToCore = {
                ...rest
            }
            this.coreApi.certifySubpoena(id, reponseToCore, token);
            this.socket.emit('change-from-queue-by-certify', { jobId: job.id, idSubpoena: id });
            this.logger.log(`Transcoding complete for job by certify subpoena ${job.id}`);
        } catch (error) {
            console.log("🚀 ~ QueueResourceCorsumer ~ createSubpoenaPdf ~ error:", error)
            
        }

    }
}