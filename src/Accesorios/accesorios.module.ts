import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Accesorio, AccesorioSchema } from './accesorios.schema';
import { Counter, CounterSchema } from './counter.schema';

import { AccesoriosService } from './accesorios.service';
import { AccesoriosResolver } from './accesorios.resolver';

import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Accesorio.name, schema: AccesorioSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
    UploadModule,
  ],
  providers: [AccesoriosService, AccesoriosResolver],
})
export class AccesoriosModule {}