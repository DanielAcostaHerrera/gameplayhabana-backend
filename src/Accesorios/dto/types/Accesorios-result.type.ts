import { ObjectType, Field, Int } from '@nestjs/graphql';
import { AccesoriosType } from './Accesorios.type';

@ObjectType()
export class AccesoriosResult {
  @Field(() => [AccesoriosType])
  accesorios: AccesoriosType[];

  @Field(() => Int)
  total: number;
}