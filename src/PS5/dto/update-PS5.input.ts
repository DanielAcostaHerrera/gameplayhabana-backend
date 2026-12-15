import { InputType, Field, Int, Float } from '@nestjs/graphql';

@InputType()
export class ActualizarJuegoInput {
  @Field(() => Int)
  Id: number;

  @Field({ nullable: true })
  Nombre?: string;

  @Field(() => Float, { nullable: true })
  Tamano?: number;

  @Field(() => Int, { nullable: true })
  AnnoAct?: number;

  @Field({ nullable: true })
  Portada?: string;

  @Field({ nullable: true })
  Sinopsis?: string;

  @Field(() => Int, { nullable: true })
  Precio?: number;
}
