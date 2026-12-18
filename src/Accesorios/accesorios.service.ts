import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Accesorio } from './accesorios.schema';
import { Counter } from './counter.schema';

import { CrearAccesorioInput } from './dto/crear-accesorio.input';
import { ActualizarAccesorioInput } from './dto/actualizar-accesorio.input';

import { AccesoriosResult } from './dto/types/Accesorios-result.type';

import { UploadService } from '../upload/upload.service';

// ==========================================
// CONTADOR INDEPENDIENTE
// ==========================================

const COUNTER_NAME = 'accesorios';

// ==========================================
// ESCAPAR EXPRESIONES REGULARES
// ==========================================

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class AccesoriosService {
  constructor(
    @InjectModel(Accesorio.name)
    private readonly accesorioModel: Model<Accesorio>,

    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,

    private readonly uploadService: UploadService,
  ) {}

  // ==========================================
  // GENERAR SIGUIENTE ID
  // ==========================================

  private async getNextId(): Promise<number> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: COUNTER_NAME },
      { $inc: { value: 1 } },
      {
        returnDocument: 'after',
        upsert: true,
      },
    );

    return counter.value;
  }

  // ==========================================
  // ELIMINAR FOTO DE CLOUDINARY
  // ==========================================

  private async borrarFoto(url?: string | null): Promise<void> {
    if (!url) return;

    try {
      await this.uploadService.deleteImageByUrl(url);
    } catch (error) {
      console.error('Error eliminando foto del accesorio:', error);
    }
  }

  // ==========================================
  // CREAR ACCESORIO
  // ==========================================

  async crearAccesorio(
    data: CrearAccesorioInput,
  ): Promise<Accesorio> {
    const titulo = data.Titulo?.trim();

    if (!titulo) {
      throw new BadRequestException(
        'El título es obligatorio',
      );
    }

    const precio = data.Precio?.trim();

    if (!precio) {
      throw new BadRequestException(
        'El precio es obligatorio',
      );
    }

    const nextId = await this.getNextId();

    const nuevo = new this.accesorioModel({
      Id: nextId,
      Titulo: titulo,
      Precio: precio,
      Foto: data.Foto,
      Detalles: data.Detalles,
    });

    return nuevo.save();
  }

  // ==========================================
  // ACTUALIZAR ACCESORIO
  // ==========================================

  async actualizarAccesorio(
    data: ActualizarAccesorioInput,
  ): Promise<Accesorio | null> {
    const actual = await this.accesorioModel
      .findOne({ Id: data.Id })
      .exec();

    if (!actual) return null;

    const update: Record<string, unknown> = {};

    // ACTUALIZAR TÍTULO

    if (data.Titulo !== undefined) {
      const titulo = data.Titulo.trim();

      if (!titulo) {
        throw new BadRequestException(
          'El título es obligatorio',
        );
      }

      update.Titulo = titulo;
    }

    // ACTUALIZAR PRECIO

    if (data.Precio !== undefined) {
      const precio = data.Precio.trim();

      if (!precio) {
        throw new BadRequestException(
          'El precio es obligatorio',
        );
      }

      update.Precio = precio;
    }

    // ACTUALIZAR DETALLES

    if (data.Detalles !== undefined) {
      update.Detalles = data.Detalles;
    }

    // COMPROBAR SI CAMBIÓ LA FOTO

    const fotoCambiada =
      data.Foto !== undefined &&
      data.Foto !== actual.Foto;

    if (fotoCambiada) {
      update.Foto = data.Foto;
    }

    // ACTUALIZAR DOCUMENTO

    const actualizado = await this.accesorioModel.findOneAndUpdate(
      { Id: data.Id },
      { $set: update },
      { returnDocument: 'after' },
    );

    // ELIMINAR FOTO ANTERIOR DESPUÉS DE ACTUALIZAR

    if (actualizado && fotoCambiada) {
      await this.borrarFoto(actual.Foto);
    }

    return actualizado;
  }

  // ==========================================
  // ELIMINAR ACCESORIO
  // ==========================================

  async eliminarAccesorio(Id: number): Promise<boolean> {
    const actual = await this.accesorioModel
      .findOne({ Id })
      .exec();

    if (!actual) return false;

    const result = await this.accesorioModel.deleteOne({
      Id,
    });

    if (result.deletedCount === 1) {
      await this.borrarFoto(actual.Foto);
      return true;
    }

    return false;
  }

  // ==========================================
  // OBTENER ACCESORIO POR ID
  // ==========================================

  async obtenerPorId(
    id: number,
  ): Promise<Accesorio | null> {
    return this.accesorioModel
      .findOne(
        { Id: id },
        { _id: 0, __v: 0 },
      )
      .exec();
  }

  // ==========================================
  // OBTENER ACCESORIOS PAGINADOS
  // ==========================================

  async obtenerPaginado(
    page: number,
    limit = 100,
    titulo?: string,
  ): Promise<AccesoriosResult> {
    const pagina = page < 1 ? 1 : page;

    const tamanoPagina = Math.min(
      Math.max(limit, 1),
      200,
    );

    const skip = (pagina - 1) * tamanoPagina;

    const query: Record<string, unknown> = {};

    // FILTRAR POR TÍTULO

    if (titulo?.trim()) {
      query.Titulo = {
        $regex: escapeRegex(titulo.trim()),
        $options: 'i',
      };
    }

    // CONSULTAR ACCESORIOS Y TOTAL

    const [accesorios, total] = await Promise.all([
      this.accesorioModel
        .find(query, { _id: 0, __v: 0 })
        .sort({ Titulo: 1 })
        .skip(skip)
        .limit(tamanoPagina)
        .exec(),

      this.accesorioModel
        .countDocuments(query)
        .exec(),
    ]);

    return {
      accesorios,
      total,
    };
  }
}