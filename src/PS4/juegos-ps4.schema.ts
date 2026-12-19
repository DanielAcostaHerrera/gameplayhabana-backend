import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'JuegosPS4' })
export class JuegoPS4 extends Document {
  @Prop({ required: true, unique: true })
  Id: number;

  @Prop({ required: true })
  Nombre: string;

  @Prop({ required: false })
  AnnoAct?: number;

  @Prop({ required: false })
  Portada?: string;

  @Prop({ required: false })
  Sinopsis?: string;
}

export const JuegoPS4Schema = SchemaFactory.createForClass(JuegoPS4);