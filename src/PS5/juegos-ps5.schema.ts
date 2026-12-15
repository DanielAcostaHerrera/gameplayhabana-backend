import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'JuegosPS5' })
export class JuegoPS5 extends Document {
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

export const JuegoPS5Schema = SchemaFactory.createForClass(JuegoPS5);
