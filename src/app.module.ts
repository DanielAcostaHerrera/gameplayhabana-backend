import './config/env';

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { UploadModule } from './upload/upload.module';
import { Ps5Module } from './PS5/ps5.module';
import { AccesoriosModule } from './Accesorios/accesorios.module';
import { JuegosModule } from './PC/juegos.module';
import { Ps4Module } from './PS4/ps4.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI as string),

    GraphQLModule.forRoot({
      driver: ApolloDriver,
      autoSchemaFile: true,
      introspection: true,
      csrfPrevention: false,
    }),

    Ps5Module,
    Ps4Module,
    AccesoriosModule,
    JuegosModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
