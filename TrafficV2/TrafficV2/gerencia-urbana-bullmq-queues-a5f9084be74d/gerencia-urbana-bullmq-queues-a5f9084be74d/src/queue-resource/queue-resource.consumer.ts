import { Processor, Process } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import { Job } from "bull";
import { HttpService } from '@nestjs/axios';
import { PdfApi } from '../apis/pdf.api';
import { CoreApi } from '../apis/core.api';
import { io } from 'socket.io-client';
@Processor("queueSubpoenaPdfCreated")
export class QueueResourceCorsumer {

    private readonly logger = new Logger(QueueResourceCorsumer.name)

    private readonly http = new HttpService();

    private readonly pdfApi = new PdfApi(this.http);
    private readonly coreApi = new CoreApi(this.http);
    private readonly socket = io(process.env.API_SOCKET, {
        auth: {
            token: process.env.KEY_SOCKET
        }
    }); // Connect to the WebSocket server


    @Process()
    async createSubpoenaPdf(job: Job<unknown | any>) {
        try {
            let urls = [];
            urls = job.data.body.urlS3;
            this.logger.log(`Trancoding message: ${job.id}`);
            await this.coreApi.updateStepsToSubpoena(job.data.body.idComparendo, 1, job.data.body.token);
            this.socket.emit('change-from-queue-inprocess', { jobId: job.id, step: 1 });
            // this.logger.debug("Data:", job.data.body.token);
    
            // Creacion de PDF
            delete job.data.body.urlS3

            const urlPdf = await this.pdfApi.createPdfSubpoena(job.data.body, job.data.body.token);

            if (!urlPdf) {
                await this.coreApi.updateStepsToSubpoena(job.data.body.idComparendo, 4, job.data.body.token);
                this.socket.emit('change-from-queue-url', { jobId: job.id, step: 4 });
                return;
            }

            await this.coreApi.updateStepsToSubpoena(job.data.body.idComparendo, 2, job.data.body.token);
    
            // console.log("🚀 ~ TrancodeCorsumer ~ trancode ~ reponse:", urlPdf)
            urls.push(urlPdf);
            this.socket.emit('change-from-queue-pdf', { jobId: job.id, step: 2 });
    
            // Actualizacion de urls
            // console.log("-----> url to S3", urls);
            console.log("-----> id Subpoena", job.data.body.idComparendo);
            await this.coreApi.updateUrlsToSubpoena(job.data.body.idComparendo, urls, job.data.body.token);
    
            await this.coreApi.updateStepsToSubpoena(job.data.body.idComparendo, 3, job.data.body.token);
            this.socket.emit('change-from-queue-url', { jobId: job.id, step: 3 });
    
            this.logger.log(`Transcoding complete for job ${job.id}`);
        } catch (error) {
            await this.coreApi.updateStepsToSubpoena(job.data.body.idComparendo, 4, job.data.body.token);
            this.socket.emit('change-from-queue-url', { jobId: job.id, step: 4 });
        }

    }

    // @Process({
    //     name: 'certifySubpoena'
    // })
    // async certifySubpoenaPdf(job: Job<unknown | any>) {
    //     try {
    //         console.log("🚀 ~ CertifySubpoenaCorsumer ~ certifySubpoenaPdf ~ job:", job)
    //         // let urls = [];
    //         // urls = job.data.body.urlS3;
    //         // this.logger.log(`Trancoding message: ${job.id}`);
    //         // await this.coreApi.updateStepsToSubpoena(job.data.body.idComparendo, 1, job.data.body.token);
    //         // this.socket.emit('change-from-queue-inprocess', { jobId: job.id, step: 1 });
    //         // // this.logger.debug("Data:", job.data.body.token);
    
    //         // // Creacion de PDF
    //         // delete job.data.body.urlS3

    //         // const urlPdf = await this.pdfApi.createPdtSubpoena(job.data.body, job.data.body.token);
    //         // await this.coreApi.updateStepsToSubpoena(job.data.body.idComparendo, 2, job.data.body.token);
    
    //         // // console.log("🚀 ~ TrancodeCorsumer ~ trancode ~ reponse:", urlPdf)
    //         // urls.push(urlPdf);
    //         // this.socket.emit('change-from-queue-pdf', { jobId: job.id, step: 2 });
    
    //         // // Actualizacion de urls
    //         // // console.log("-----> url to S3", urls);
    //         // console.log("-----> id Subpoena", job.data.body.idComparendo);
    //         // await this.coreApi.updateUrlsToSubpoena(job.data.body.idComparendo, urls, job.data.body.token);
    
    //         // await this.coreApi.updateStepsToSubpoena(job.data.body.idComparendo, 3, job.data.body.token);
    //         // this.socket.emit('change-from-queue-url', { jobId: job.id, step: 3 });
    
    //         // this.logger.log(`Transcoding complete for job ${job.id}`);
    //     } catch (error) {
    //         console.log("🚀 ~ QueueResourceCorsumer ~ createSubpoenaPdf ~ error:", error)
            
    //     }

    // }
}