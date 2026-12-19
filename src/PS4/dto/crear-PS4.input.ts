import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class CrearPS4Input {
  @Field()
  Nombre: string;

  @Field(() => Int, { nullable: true })
  AnnoAct?: number;

  @Field({ nullable: true })
  Portada?: string;

  @Field({ nullable: true })
  Sinopsis?: string;
}