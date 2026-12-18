import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class AccesoriosType {
  @Field(() => Int)
  Id: number;

  @Field()
  Titulo: string;

  @Field()
  Precio: string;

  @Field({ nullable: true })
  Foto?: string;

  @Field({ nullable: true })
  Detalles?: string;
}