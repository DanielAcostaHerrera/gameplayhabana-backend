import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { JuegosService } from './juegos.service';
import { JuegosResolver } from './juegos.resolver';
import { JuegoPC, JuegoPCSchema } from './juegos-pc.schema';
import { Counter, CounterSchema } from './counter.schema';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: JuegoPC.name, schema: JuegoPCSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
    UploadModule,
  ],
  providers: [JuegosService, JuegosResolver],
})
export class JuegosModule {}