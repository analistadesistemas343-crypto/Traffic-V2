import * as Joi from 'joi';

export const JoiValidationSchema = Joi.object({
    HOST_DB: Joi.required(),
    PASSWORD_DB: Joi.required(),
    USER_DB: Joi.required(),
    NAME_DB: Joi.required(),
    PORT_DB: Joi.required().default(5432),
    TRAFFIC_V2: Joi.required().default('http://localhost.4200'),
    PORT: Joi.number().default(3005),
    HOST_SMTP: Joi.required(),
    PORT_SMTP: Joi.number().default(587),
    USER_NAME_SMTP: Joi.required(),
    PASSWORD_SMTP: Joi.required(),
    MAIL_FROM: Joi.required().default('ejemplo@kompile.co'),
    API_SECRETARIES: Joi.required().default('http://localhost:3002/api/secretarias')
});
