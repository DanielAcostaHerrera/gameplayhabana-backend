import {
  Resolver,
  Query,
  Int,
  Float,
  Args,
  ResolveField,
  Parent,
  Mutation,
} from '@nestjs/graphql';

import { JuegosService } from './juegos.service';
import { PCType } from './types/PC.type';
import { PCResult } from './types/PC-result.type';
import { CrearPCInput } from './dto/create-PC.input';
import { ActualizarPCInput } from './dto/update-PC.input';

@Resolver(() => PCType)
export class JuegosResolver {
  constructor(private readonly service: JuegosService) {}

  @Query(() => PCResult, { name: 'catalogoPC' })
  catalogoPC(
    @Args('page', { type: () => Int, nullable: true }) page = 1,
    @Args('limit', { type: () => Int, nullable: true }) limit = 100,
  ) {
    return this.service.obtenerCatalogo(page, limit);
  }

  @Query(() => PCResult, { name: 'catalogoFiltradoPC' })
  catalogoFiltradoPC(
    @Args('page', { type: () => Int, nullable: true }) page = 1,
    @Args('limit', { type: () => Int, nullable: true }) limit = 100,
    @Args('nombre', { type: () => String, nullable: true }) nombre?: string,
    @Args('tamanoMin', { type: () => Float, nullable: true }) tamanoMin?: number,
    @Args('tamanoMax', { type: () => Float, nullable: true }) tamanoMax?: number,
    @Args('annoMin', { type: () => Int, nullable: true }) annoMin?: number,
    @Args('annoMax', { type: () => Int, nullable: true }) annoMax?: number,
  ) {
    return this.service.filtrarCatalogo({
      page,
      limit,
      nombre,
      tamanoMin,
      tamanoMax,
      annoMin,
      annoMax,
    });
  }

  @Query(() => PCType, { name: 'juegoPC', nullable: true })
  juegoPC(@Args('id', { type: () => Int }) id: number) {
    return this.service.obtenerJuegoPorId(id);
  }

  @Mutation(() => PCType, { name: 'crearJuegoPC' })
  crearJuegoPC(
    @Args('data', { type: () => CrearPCInput }) data: CrearPCInput,
  ) {
    return this.service.crearJuego(data);
  }

  @Mutation(() => PCType, { name: 'actualizarJuegoPC', nullable: true })
  actualizarJuegoPC(
    @Args('data', { type: () => ActualizarPCInput })
    data: ActualizarPCInput,
  ) {
    return this.service.actualizarJuego(data);
  }

  @Mutation(() => Boolean, { name: 'eliminarJuegoPC' })
  eliminarJuegoPC(@Args('id', { type: () => Int }) id: number) {
    return this.service.eliminarJuego(id);
  }

  @Query(() => PCResult, { name: 'ultimosEstrenosPC' })
  async ultimosEstrenosPC(
    @Args('limit', { type: () => Int }) limit: number,
  ): Promise<PCResult> {
    return this.service.obtenerUltimosEstrenos(limit);
  }

  @ResolveField(() => String)
  TamanoFormateado(@Parent() juego: any) {
    const nombre = juego.Nombre?.toLowerCase() || '';
    const mb = Number(juego.Tamano);

    if (mb === 0 || nombre.includes('[online]')) {
      return 'Variable';
    }

    if (!mb || isNaN(mb)) {
      return 'Desconocido';
    }

    if (mb < 1024) {
      return `${mb} MB`;
    }

    const gb = mb / 1024;
    return `${gb.toFixed(2)} GB`;
  }
}