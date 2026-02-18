
export const EnvConfig = () => ({
    environment: process.env.ENV || 'dev',
    awsConfig: {
        awsRegion: process.env.AMAZON_REGION || '',
        awsAccessKey: process.env.AMAZON_KEY || '',
        awsSecretAccessKey: process.env.AMAZON_SECRET_KEY || '',
        bucketName: process.env.BUCKET_NAME || '',
        bucketNamePublic: process.env.BUCKET_NAME_COMPARENDOS || ''
    },
    trafficSoftV2: process.env.TRAFFIC_V2 || 'http://localhost.4200',
    port: process.env.PORT || 3000
});