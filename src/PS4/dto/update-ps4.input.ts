import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class ActualizarPS4Input {
  @Field(() => Int)
  Id: number;

  @Field({ nullable: true })
  Nombre?: string;

  @Field(() => Int, { nullable: true })
  AnnoAct?: number;

  @Field({ nullable: true })
  Portada?: string;

  @Field({ nullable: true })
  Sinopsis?: string;
}