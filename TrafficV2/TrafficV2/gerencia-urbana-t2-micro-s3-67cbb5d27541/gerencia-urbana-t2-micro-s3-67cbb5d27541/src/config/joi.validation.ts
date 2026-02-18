import * as Joi from 'joi';

export const JoiValidationSchema = Joi.object({
    AMAZON_REGION: Joi.required(),
    AMAZON_KEY: Joi.required(),
    AMAZON_SECRET_KEY: Joi.required(),
    BUCKET_NAME: Joi.required(),
    PORT: Joi.number().default(3005),
});