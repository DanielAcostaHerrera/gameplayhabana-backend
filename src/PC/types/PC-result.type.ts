import { ObjectType, Field, Int } from '@nestjs/graphql';
import { PCType } from './PC.type';

@ObjectType()
export class PCResult {
  @Field(() => [PCType])
  juegos: PCType[];

  @Field(() => Int)
  total: number;
}