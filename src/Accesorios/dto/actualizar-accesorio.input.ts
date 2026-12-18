import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class ActualizarAccesorioInput {
  @Field(() => Int)
  Id: number;

  @Field({ nullable: true })
  Titulo?: string;

  @Field({ nullable: true })
  Precio?: string;

  @Field({ nullable: true })
  Foto?: string;

  @Field({ nullable: true })
  Detalles?: string;
}