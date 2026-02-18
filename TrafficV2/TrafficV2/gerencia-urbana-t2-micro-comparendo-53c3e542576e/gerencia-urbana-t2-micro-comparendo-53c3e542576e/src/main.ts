import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe, BadRequestException } from '@nestjs/common';
import helmet from 'helmet';
import { HttpExceptionFilter } from './filters/http-exception-filter.filter';
import { LogsService } from './logs/logs.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('bootstrap');

  // api/user/etc
  app.setGlobalPrefix('api');

  app.use(helmet());


  // cors to connect from frontend
  // TODO: validate
  app.enableCors({
    origin: process.env.TRAFFIC_V2,
    optionsSuccessStatus: 200,
    methods: 'GET, POST, PATCH, DELETE',
    credentials: true
  });


  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (errors) => {
        const result = errors.map((error) => (
          {
          property: error.property,
          message: error.constraints[Object.keys(error.constraints)[0]],
          translate: `Valide la informacion ingresada para este campo`
        }));
        
        return new BadRequestException(result);
      },
      stopAtFirstError: true,
    })
  );
  
  app.useGlobalFilters(new HttpExceptionFilter(app.get(LogsService)));
  
  await app.listen(process.env.PORT);
  logger.log(`app running on port ${process.env.PORT}`);
}
bootstrap();
