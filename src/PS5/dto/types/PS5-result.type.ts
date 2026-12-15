import { ObjectType, Field, Int } from '@nestjs/graphql';
import { PS5Type } from './PS5.type';

@ObjectType()
export class PS5Result {
  @Field(() => [PS5Type])
  juegos: PS5Type[];

  @Field(() => Int)
  total: number;
}
