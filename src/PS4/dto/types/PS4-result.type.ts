import { ObjectType, Field, Int } from '@nestjs/graphql';
import { PS4Type } from './PS4.type';

@ObjectType()
export class PS4Result {
  @Field(() => [PS4Type])
  juegos: PS4Type[];

  @Field(() => Int)
  total: number;
}