import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class PCType {
  @Field(() => Int)
  Id: number;

  @Field()
  Nombre: string;

  @Field(() => Float, { nullable: true })
  Tamano?: number;

  @Field(() => Int, { nullable: true })
  AnnoAct?: number;

  @Field({ nullable: true })
  Portada?: string;

  @Field({ nullable: true })
  Sinopsis?: string;

  @Field({ nullable: true })
  Requisitos?: string;

  @Field()
  TamanoFormateado: string;
}