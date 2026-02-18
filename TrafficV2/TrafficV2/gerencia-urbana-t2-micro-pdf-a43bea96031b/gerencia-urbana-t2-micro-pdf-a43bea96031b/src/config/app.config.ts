
export const EnvConfig = () => ({
    environment: process.env.ENV || 'dev',
    database: {
        host: process.env.HOST_DB || '192.168.1.50',
        password: process.env.PASSWORD_DB || 'admin',
        user: process.env.USER_DB || 'admin',
        database: process.env.DATABASE_DB || 'fotomultas2'
    },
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