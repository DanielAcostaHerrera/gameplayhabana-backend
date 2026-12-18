import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CrearAccesorioInput {
  @Field()
  Titulo: string;

  @Field()
  Precio: string;

  @Field({ nullable: true })
  Foto?: string;

  @Field({ nullable: true })
  Detalles?: string;
}