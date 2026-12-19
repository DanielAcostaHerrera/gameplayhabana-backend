import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class PS4Type {
  @Field(() => Int)
  Id: number;

  @Field()
  Nombre: string;

  @Field(() => Int, { nullable: true })
  AnnoAct?: number;

  @Field({ nullable: true })
  Portada?: string;

  @Field({ nullable: true })
  Sinopsis?: string;
}