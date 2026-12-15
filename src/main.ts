import './config/env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';

let cachedServer: any;

async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  await app.init();
  return app.getHttpAdapter().getInstance();
}

// Función que ejecutará Vercel en la nube
export default async function handler(req: any, res: any) {
  if (!cachedServer) {
    cachedServer = await createApp();
  }
  return cachedServer(req, res);
}

// Ejecución tradicional cuando corres el proyecto en tu PC (local)
if (!process.env.VERCEL) {
  async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.enableCors({
      origin: '*',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      credentials: true,
    });
    const port = process.env.PORT || 3000;
    await app.listen(port);
  }
  bootstrap();
}

