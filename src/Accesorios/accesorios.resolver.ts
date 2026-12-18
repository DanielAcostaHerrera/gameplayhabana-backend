import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';

import { AccesoriosService } from './accesorios.service';

import { AccesoriosType } from './dto/types/Accesorios.type';
import { AccesoriosResult } from './dto/types/Accesorios-result.type';

import { CrearAccesorioInput } from './dto/crear-accesorio.input';
import { ActualizarAccesorioInput } from './dto/actualizar-accesorio.input';

@Resolver(() => AccesoriosType)
export class AccesoriosResolver {
  constructor(private readonly service: AccesoriosService) {}

  // ==========================================
  // CREAR ACCESORIO
  // ==========================================

  @Mutation(() => AccesoriosType)
  crearAccesorio(@Args('data') data: CrearAccesorioInput) {
    return this.service.crearAccesorio(data);
  }

  // ==========================================
  // ACTUALIZAR ACCESORIO
  // ==========================================

  @Mutation(() => AccesoriosType, { nullable: true })
  actualizarAccesorio(@Args('data') data: ActualizarAccesorioInput) {
    return this.service.actualizarAccesorio(data);
  }

  // ==========================================
  // ELIMINAR ACCESORIO
  // ==========================================

  @Mutation(() => Boolean)
  eliminarAccesorio(@Args('Id', { type: () => Int }) Id: number) {
    return this.service.eliminarAccesorio(Id);
  }

  // ==========================================
  // OBTENER ACCESORIO POR ID
  // ==========================================

  @Query(() => AccesoriosType, { nullable: true })
  accesorio(@Args('Id', { type: () => Int }) Id: number) {
    return this.service.obtenerPorId(Id);
  }

  // ==========================================
  // OBTENER ACCESORIOS PAGINADOS
  // ==========================================

  @Query(() => AccesoriosResult)
  accesorios(
    @Args('page', { type: () => Int }) page: number,

    @Args('limit', {
      type: () => Int,
      nullable: true,
      defaultValue: 100,
    })
    limit?: number,

    @Args('titulo', {
      type: () => String,
      nullable: true,
    })
    titulo?: string,
  ) {
    return this.service.obtenerPaginado(page, limit, titulo);
  }
}