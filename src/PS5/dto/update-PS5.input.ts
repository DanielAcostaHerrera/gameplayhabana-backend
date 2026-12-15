import { InputType, Field, Int, Float } from '@nestjs/graphql';

@InputType()
export class ActualizarJuegoInput {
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
