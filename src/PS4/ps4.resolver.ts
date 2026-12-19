import {
  Resolver,
  Query,
  Int,
  Args,
  Mutation,
} from '@nestjs/graphql';

import { Ps4Service } from './ps4.service';
import { CrearPS4Input } from './dto/crear-PS4.input';
import { PS4Result } from './dto/types/PS4-result.type';
import { PS4Type } from './dto/types/PS4.type';
import { ActualizarPS4Input } from './dto/update-ps4.input';

@Resolver(() => PS4Type)
export class Ps4Resolver {
  constructor(private readonly service: Ps4Service) {}

  @Query(() => PS4Result, { name: 'catalogoPS4' })
  catalogoPS4(
    @Args('page', { type: () => Int, nullable: true }) page = 1,
    @Args('limit', { type: () => Int, nullable: true }) limit = 100,
  ) {
    return this.service.obtenerCatalogo(page, limit);
  }

  @Query(() => PS4Result, { name: 'catalogoFiltradoPS4' })
  catalogoFiltradoPS4(
    @Args('page', { type: () => Int, nullable: true }) page = 1,
    @Args('limit', { type: () => Int, nullable: true }) limit = 100,
    @Args('nombre', { type: () => String, nullable: true }) nombre?: string,
    @Args('annoMin', { type: () => Int, nullable: true }) annoMin?: number,
    @Args('annoMax', { type: () => Int, nullable: true }) annoMax?: number,
  ) {
    return this.service.filtrarCatalogo({
      page,
      limit,
      nombre,
      annoMin,
      annoMax,
    });
  }

  @Query(() => PS4Type, { name: 'juegoPS4', nullable: true })
  juegoPS4(@Args('id', { type: () => Int }) id: number) {
    return this.service.obtenerJuegoPorId(id);
  }

  @Mutation(() => PS4Type, { name: 'crearJuegoPS4' })
  crearJuegoPS4(
    @Args('data', { type: () => CrearPS4Input }) data: CrearPS4Input,
  ) {
    return this.service.crearJuego(data);
  }

  @Mutation(() => PS4Type, { name: 'actualizarJuegoPS4', nullable: true })
  actualizarJuegoPS4(
    @Args('data', { type: () => ActualizarPS4Input })
    data: ActualizarPS4Input,
  ) {
    return this.service.actualizarJuego(data);
  }

  @Mutation(() => Boolean, { name: 'eliminarJuegoPS4' })
  eliminarJuegoPS4(@Args('id', { type: () => Int }) id: number) {
    return this.service.eliminarJuego(id);
  }

  @Query(() => PS4Result, { name: 'ultimosEstrenosPS4' })
  async ultimosEstrenosPS4(
    @Args('limit', { type: () => Int }) limit: number,
  ): Promise<PS4Result> {
    return this.service.obtenerUltimosEstrenos(limit);
  }
}