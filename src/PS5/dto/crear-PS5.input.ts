import { InputType, Field, Int, Float } from '@nestjs/graphql';

@InputType()
export class CrearPS5Input {
  @Field()
  Nombre: string;

  @Field(() => Float)
  Tamano: number;

  @Field(() => Int, { nullable: true })
  AnnoAct?: number;

  @Field({ nullable: true })
  Portada?: string;

  @Field({ nullable: true })
  Sinopsis?: string;

  @Field(() => Int)
  Precio: number;
}
