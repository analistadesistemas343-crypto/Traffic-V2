
export const EnvConfig = () => ({
    environment: process.env.ENV || 'dev',
    database: {
        host: process.env.HOST_DB || '192.168.1.50',
        password: process.env.PASSWORD_DB || 'admin',
        user: process.env.USER_DB || 'admin',
    },
    trafficSoftV2: process.env.TRAFFIC_V2 || 'http://localhost.4200',
    port: process.env.PORT || 3000,
    smtpConfig: {
        host: process.env.HOST_SMTP || '',
        port: process.env.PORT_SMTP || '',
        user: process.env.USER_NAME_SMTP || '',
        password: process.env.PASSWORD_SMTP || ''
    }
});