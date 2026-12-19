import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { JuegoPS4 } from './juegos-ps4.schema';
import { CrearPS4Input } from './dto/crear-PS4.input';
import { ActualizarPS4Input } from './dto/update-ps4.input';
import { UploadService } from '../upload/upload.service';
import { PS4Result } from './dto/types/PS4-result.type';
import { Counter } from './counnter.schema';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class Ps4Service {
  constructor(
    @InjectModel(JuegoPS4.name)
    private readonly juegoModel: Model<JuegoPS4>,

    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,

    private readonly uploadService: UploadService,
  ) {}

  private async getNextId(): Promise<number> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: 'juegos_ps4' },
      { $inc: { value: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    return counter.value;
  }

  private async borrarPortada(url?: string | null): Promise<void> {
    if (!url) return;
    try {
      await this.uploadService.deleteImageByUrl(url);
    } catch {
      // Ignorar
    }
  }

  async crearJuego(data: CrearPS4Input): Promise<JuegoPS4> {
    const nombre = data.Nombre?.trim();
    if (!nombre) throw new BadRequestException('El nombre es obligatorio');

    const nextId = await this.getNextId();

    const nuevo = new this.juegoModel({
      Id: nextId,
      ...data,
      Nombre: nombre,
    });

    return nuevo.save();
  }

  async actualizarJuego(data: ActualizarPS4Input): Promise<JuegoPS4 | null> {
    const actual = await this.juegoModel.findOne({ Id: data.Id }).exec();
    if (!actual) return null;

    if (data.Nombre !== undefined) {
      const nombre = data.Nombre.trim();
      if (!nombre) throw new BadRequestException('El nombre es obligatorio');
      data.Nombre = nombre;
    }

    if (data.Portada && data.Portada !== actual.Portada) {
      await this.borrarPortada(actual.Portada);
    }

    const { Id, ...resto } = data;

    return this.juegoModel.findOneAndUpdate(
      { Id },
      { $set: resto },
      { new: true },
    );
  }

  async eliminarJuego(Id: number): Promise<boolean> {
    const actual = await this.juegoModel.findOne({ Id }).exec();
    if (!actual) return false;

    await this.borrarPortada(actual.Portada);

    const result = await this.juegoModel.deleteOne({ Id });
    return result.deletedCount === 1;
  }

  async obtenerCatalogo(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [juegos, total] = await Promise.all([
      this.juegoModel
        .find({}, { _id: 0 })
        .sort({ Nombre: 1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),

      this.juegoModel.countDocuments().exec(),
    ]);

    return { juegos, total };
  }

  async obtenerJuegoPorId(id: number) {
    return this.juegoModel.findOne({ Id: id }, { _id: 0 }).lean().exec();
  }

  async obtenerUltimosEstrenos(limit: number): Promise<PS4Result> {
    const juegos = await this.juegoModel
      .find(
        { Nombre: { $not: /\[online\]/i } },
        { _id: 0 },
      )
      .sort({ Id: -1 })
      .limit(limit)
      .lean();

    return { juegos, total: juegos.length };
  }

  async filtrarCatalogo(filtros: any) {
    const { page, limit, nombre, annoMin, annoMax } = filtros;

    const query: any = {};

    if (nombre) {
      query.Nombre = {
        $regex: escapeRegex(nombre),
        $options: 'i',
      };
    }

    if (annoMin !== undefined || annoMax !== undefined) {
      query.AnnoAct = {};
      if (annoMin !== undefined) query.AnnoAct.$gte = annoMin;
      if (annoMax !== undefined) query.AnnoAct.$lte = annoMax;
    }

    const juegos = await this.juegoModel
      .find(query, { _id: 0 })
      .sort({ Nombre: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();

    const total = await this.juegoModel.countDocuments(query);

    return { juegos, total };
  }
}