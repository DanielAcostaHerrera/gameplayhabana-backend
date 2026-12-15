import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { Ps5Service } from './ps5.service';
import { PS5Type } from './dto/types/PS5.type';
import { PS5Result } from './dto/types/PS5-result.type';
import { CrearPS5Input } from './dto/crear-PS5.input';
import { ActualizarJuegoInput } from './dto/update-PS5.input';

@Resolver(() => PS5Type)
export class Ps5Resolver {
  constructor(private readonly service: Ps5Service) {}

  @Mutation(() => PS5Type)
  crearJuegoPS5(@Args('data') data: CrearPS5Input) {
    return this.service.crearJuego(data);
  }

  @Mutation(() => PS5Type, { nullable: true })
  actualizarJuegoPS5(@Args('data') data: ActualizarJuegoInput) {
    return this.service.actualizarJuego(data);
  }

  @Mutation(() => Boolean)
  eliminarJuegoPS5(@Args('Id', { type: () => Int }) Id: number) {
    return this.service.eliminarJuego(Id);
  }

  @Query(() => PS5Type, { nullable: true })
  juegoPS5(@Args('Id', { type: () => Int }) Id: number) {
    return this.service.obtenerPorId(Id);
  }

  @Query(() => PS5Result)
  juegosPS5(
    @Args('page', { type: () => Int }) page: number,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 100 })
    limit?: number,
    @Args('nombre', { type: () => String, nullable: true }) nombre?: string,
  ) {
    return this.service.obtenerPaginado(page, limit, nombre);
  }
}
