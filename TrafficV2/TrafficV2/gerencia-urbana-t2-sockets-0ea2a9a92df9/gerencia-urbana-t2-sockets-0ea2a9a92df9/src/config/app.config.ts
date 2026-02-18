
export const EnvConfig = () => ({
    environment: process.env.ENV || 'dev',
    trafficSoftV2: process.env.TRAFFIC_V2 || 'http://localhost.4200',
    port: process.env.PORT || 3000
});