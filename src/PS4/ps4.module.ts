import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Ps4Service } from './ps4.service';
import { Ps4Resolver } from './ps4.resolver';
import { JuegoPS4, JuegoPS4Schema } from './juegos-ps4.schema';
import { UploadModule } from '../upload/upload.module';
import { Counter, CounterSchema } from './counnter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: JuegoPS4.name, schema: JuegoPS4Schema },
      { name: Counter.name, schema: CounterSchema },
    ]),
    UploadModule,
  ],
  providers: [Ps4Service, Ps4Resolver],
})
export class Ps4Module {}