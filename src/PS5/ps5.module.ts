import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JuegoPS5, JuegoPS5Schema } from './juegos-ps5.schema';
import { Counter, CounterSchema } from './counter.schema';
import { Ps5Service } from './ps5.service';
import { Ps5Resolver } from './ps5.resolver';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: JuegoPS5.name, schema: JuegoPS5Schema },
      { name: Counter.name, schema: CounterSchema },
    ]),
    UploadModule,
  ],
  providers: [Ps5Service, Ps5Resolver],
})
export class Ps5Module {}
