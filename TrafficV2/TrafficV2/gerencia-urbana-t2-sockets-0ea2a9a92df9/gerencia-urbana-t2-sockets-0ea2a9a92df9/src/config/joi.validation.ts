import * as Joi from 'joi';

export const JoiValidationSchema = Joi.object({
    TRAFFIC_V2: Joi.required().default('http://localhost.4200'),
    PORT: Joi.number().default(3005),
});