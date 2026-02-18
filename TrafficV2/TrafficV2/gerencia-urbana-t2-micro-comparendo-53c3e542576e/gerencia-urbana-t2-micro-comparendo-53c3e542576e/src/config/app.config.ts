// Primero probar en con base de datos local y luego si cambiar a rds de aws

export const EnvConfig = () => ({
    environment: process.env.ENV || '',
    database: {
        host: process.env.HOST_DB || '',
        password: +process.env.PASSWORD_DB || '',
        user: process.env.USER_DB || '',
        nameDb: process.env.NAME_DB || '',
        portdb: process.env.PORT_DB || 5432,
        schema: process.env.SCHEMA_NAME || '',
    },
    trafficSoftV2: process.env.TRAFFIC_V2 || 'http://localhost.4200',
    port: process.env.PORT || 3002
});
