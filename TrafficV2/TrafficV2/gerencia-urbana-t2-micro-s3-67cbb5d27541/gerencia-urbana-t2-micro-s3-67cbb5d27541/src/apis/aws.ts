import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { BadRequestException, Injectable } from '@nestjs/common';
import { S3 } from 'aws-sdk';
import { EnvConfig } from '../config';
// import { EnvConfig } from '../config/app.config';

@Injectable()
export class AwsService {
    private configApp = EnvConfig();

    private region = this.configApp.awsConfig.awsRegion;
    private accessKeyId = this.configApp.awsConfig.awsAccessKey;
    private secretAccessKey = this.configApp.awsConfig.awsSecretAccessKey;
    private bucket_name = this.configApp.awsConfig.bucketName
    private bucket_name_public = this.configApp.awsConfig.bucketNamePublic


    public configS3 = new S3Client({
        region: this.region,
        credentials: {
            accessKeyId: this.accessKeyId,
            secretAccessKey: this.secretAccessKey
        }
    });

    public s3 = new S3({
        region: this.region,
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey
    });


    public ParamsToUploadS3(nameFile, folderName, profixFolder ,bodyJson?, options?) {
        
        const data: any = { 
            Bucket: options !== 'private' ? this.bucket_name_public: this.bucket_name,
            Key: `${ profixFolder }/${folderName}/${nameFile}`,
            Body: bodyJson,
        }
        options === 'public' ? data.ACL = 'public-read': null;
        return Promise.resolve(data);
    }

    public ParamsToUploadS3Pdf(nameFile, profixFolder ,bodyJson?, options?, idFolder?) {
        
        const data: any = { 
            Bucket: options !== 'private' ? this.bucket_name_public: this.bucket_name,
            Key: `${ profixFolder }/${idFolder}/${nameFile}`,
            Body: bodyJson,
        }
        options === 'public' ? data.ACL = 'public-read': null;
        return Promise.resolve(data);
    }

    public ParamsToGetS3(folderName, profixFolder) {
        return Promise.resolve({
            Bucket: this.bucket_name,
            Prefix: `${ profixFolder }/${folderName}/`,
            MaxKeys: 1000,
        });
    }

    public ParamsToGetOneFileS3(fileName, option) {
        return Promise.resolve({
            Bucket: option !== 'private' ? this.bucket_name_public: this.bucket_name,
            Key: `${fileName}`,
        });
    }

    public uploadFileS3(params, stream?, filename?,) {
        return new Promise(async (resolve, reject) => {
            let pathS3 = '';
            const command = new PutObjectCommand(params);

            try {
                const uploadImage = await this.s3.upload(params).promise();
                if (!uploadImage) {
                    const response = await this.configS3.send(command);
                    if (response.$metadata.httpStatusCode !== 200) throw new BadRequestException("File don't upload correctly");
                    pathS3 = `https://${this.bucket_name}.s3.amazonaws.com/${params.Key}`;
                } else {
                    pathS3 = uploadImage.Location
                }
                resolve(pathS3)
            } catch (error) {
                console.log(error);
                resolve(error)
            }
        })
    }


    public ListAllFilesS3(params) {
        // console.log("🚀 ~ file: aws.ts:64 ~ AwsService ~ getFilesS3 ~ params:", params)
        return new Promise(async (resolve, reject) => {

            this.s3.listObjects(params, (err, data) => {
                resolve(data);
            })

            // let pathS3 = '';
            // // const command = new GetObjectCommand(param);
            // const command = new ListObjectsV2Command(params);
            // let cycle = true;
            // const keys = [];

            // while (cycle) {
            //     const data = await this.configS3.send(command);
            //     const { Contents, IsTruncated, NextContinuationToken } = data;

            //     if (Contents) {
            //         Contents.forEach((item) => {
            //             keys.push(item.Key);
            //         });
            //     }

            //     if (!IsTruncated || !NextContinuationToken) {
            //         cycle = false;
            //     }
            //     params.ContinuationToken = NextContinuationToken;
            // }

            // resolve(keys)
        })
    }

    public async listAllObjectsFromS3Bucket(bucket, prefix?: any) {
        let isTruncated = true;
        let marker;
        const elements = [];
        while (isTruncated) {
            let params: any = { Bucket: bucket };
            if (prefix) params.Prefix = prefix;
            if (marker) params.Marker = marker;
            try {
                const response = await this.s3.listObjectsV2(params).promise();
                // response.Contents.forEach(item => {
                //     elements.push(item.Key);
                // });
                // isTruncated = response.IsTruncated;
                // if (isTruncated) {
                //     marker = response.Contents.slice(-1)[0].Key;
                // }
            } catch (error) {
                throw error;
            }
        }
        return elements;
    }

    public async getFilesByPath(params: any): Promise<any> {
        return new Promise<any>((resolve, reject) => {
            this.s3.getObject(params, (err, data) => {
                if (err) {
                } else {
                    const fileContent = data.Body;
                    const base64String = fileContent.toString('base64');
                    resolve(base64String);
                }
            });
        })
    }
}