import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JuegoPS5 } from './juegos-ps5.schema';
import { Counter } from './counter.schema';
import { CrearPS5Input } from './dto/crear-PS5.input';
import { ActualizarJuegoInput } from './dto/update-PS5.input';
import { PS5Result } from './dto/types/PS5-result.type';
import { formatearTamano, normalizarTamano } from './tamano.util';
import { UploadService } from '../upload/upload.service';

const COUNTER_NAME = 'PS5';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class Ps5Service {
  constructor(
    @InjectModel(JuegoPS5.name)
    private readonly juegoModel: Model<JuegoPS5>,

    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,

    private readonly uploadService: UploadService,
  ) {}

  private async getNextId(): Promise<number> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: COUNTER_NAME },
      { $inc: { value: 1 } },
      { returnDocument: 'after', upsert: true },
    );

    return counter.value;
  }

  private prepararTamano(tamano: number): {
    Tamano: number;
    TamanoFormateado: string;
  } {
    try {
      const Tamano = normalizarTamano(tamano);
      return { Tamano, TamanoFormateado: formatearTamano(Tamano) };
    } catch {
      throw new BadRequestException('Tamano invalido');
    }
  }

  private async borrarPortada(url?: string | null): Promise<void> {
    if (!url) return;

    try {
      await this.uploadService.deleteImageByUrl(url);
    } catch {
      // La portada puede ya no existir en Cloudinary.
    }
  }

  async crearJuego(data: CrearPS5Input): Promise<JuegoPS5> {
    const nombre = data.Nombre?.trim();
    if (!nombre) {
      throw new BadRequestException('El nombre es obligatorio');
    }

    const nextId = await this.getNextId();
    const tamano = this.prepararTamano(data.Tamano);

    const nuevo = new this.juegoModel({
      Id: nextId,
      Nombre: nombre,
      Tamano: tamano.Tamano,
      AnnoAct: data.AnnoAct,
      Portada: data.Portada,
      Sinopsis: data.Sinopsis,
      Precio: data.Precio,
      TamanoFormateado: tamano.TamanoFormateado,
    });

    return nuevo.save();
  }

  async actualizarJuego(
    data: ActualizarJuegoInput,
  ): Promise<JuegoPS5 | null> {
    const actual = await this.juegoModel.findOne({ Id: data.Id }).exec();
    if (!actual) return null;

    const update: Record<string, unknown> = {};

    if (data.Nombre !== undefined) {
      const nombre = data.Nombre.trim();
      if (!nombre) {
        throw new BadRequestException('El nombre es obligatorio');
      }
      update.Nombre = nombre;
    }

    if (data.Tamano !== undefined) {
      const tamano = this.prepararTamano(data.Tamano);
      update.Tamano = tamano.Tamano;
      update.TamanoFormateado = tamano.TamanoFormateado;
    }

    if (data.AnnoAct !== undefined) update.AnnoAct = data.AnnoAct;
    if (data.Sinopsis !== undefined) update.Sinopsis = data.Sinopsis;
    if (data.Precio !== undefined) update.Precio = data.Precio;

    if (data.Portada !== undefined && data.Portada !== actual.Portada) {
      await this.borrarPortada(actual.Portada);
      update.Portada = data.Portada;
    }

    return this.juegoModel.findOneAndUpdate(
      { Id: data.Id },
      { $set: update },
      { returnDocument: 'after' },
    );
  }

  async eliminarJuego(Id: number): Promise<boolean> {
    const actual = await this.juegoModel.findOne({ Id }).exec();
    if (!actual) return false;

    await this.borrarPortada(actual.Portada);

    const result = await this.juegoModel.deleteOne({ Id });
    return result.deletedCount === 1;
  }

  async obtenerPorId(id: number): Promise<JuegoPS5 | null> {
    return this.juegoModel.findOne({ Id: id }, { _id: 0, __v: 0 }).exec();
  }

  async obtenerPaginado(
    page: number,
    limit = 100,
    nombre?: string,
  ): Promise<PS5Result> {
    const pagina = page < 1 ? 1 : page;
    const tamanoPagina = Math.min(Math.max(limit, 1), 200);
    const skip = (pagina - 1) * tamanoPagina;

    const query: Record<string, unknown> = {};
    if (nombre?.trim()) {
      query.Nombre = { $regex: escapeRegex(nombre.trim()), $options: 'i' };
    }

    const [juegos, total] = await Promise.all([
      this.juegoModel
        .find(query, { _id: 0, __v: 0 })
        .sort({ Nombre: 1 })
        .skip(skip)
        .limit(tamanoPagina)
        .exec(),
      this.juegoModel.countDocuments(query).exec(),
    ]);

    return { juegos, total };
  }
}
