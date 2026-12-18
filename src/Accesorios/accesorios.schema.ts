import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'Accesorios' })
export class Accesorio extends Document {
  @Prop({ required: true, unique: true })
  Id: number;

  @Prop({ required: true })
  Titulo: string;

  @Prop({ required: true })
  Precio: string;

  @Prop({ required: false })
  Foto?: string;

  @Prop({ required: false })
  Detalles?: string;
}

export const AccesorioSchema = SchemaFactory.createForClass(Accesorio);