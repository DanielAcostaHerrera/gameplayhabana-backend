import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { JuegoPC } from './juegos-pc.schema';
import { PCResult } from './types/PC-result.type';
import { Counter } from './counter.schema';
import { CrearPCInput } from './dto/create-PC.input';
import { ActualizarPCInput } from './dto/update-PC.input';
import { UploadService } from '../upload/upload.service';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class JuegosService {
  constructor(
    @InjectModel(JuegoPC.name)
    private readonly juegoModel: Model<JuegoPC>,

    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,

    private readonly uploadService: UploadService,
  ) {}

  // ============================================================
  // FORMATEAR TAMAÑO (MB -> GB si aplica)
  // ============================================================
  private formatear(juego: any) {
    const tamanoMb = Number(juego.Tamano ?? 0);
    let TamanoFormateado: string;

    if (tamanoMb >= 1024) {
      const gb = tamanoMb / 1024;
      TamanoFormateado = `${gb.toFixed(1).replace(/\.0$/, '')} GB`;
    } else {
      TamanoFormateado = `${Math.round(tamanoMb)} MB`;
    }

    return { ...juego, TamanoFormateado };
  }

  // ============================================================
  // GENERAR ID AUTOINCREMENTAL
  // ============================================================
  private async getNextId(): Promise<number> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: 'juegos_pc' },
      { $inc: { value: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    return counter.value;
  }

  // ============================================================
  // BORRAR PORTADA CLOUDINARY
  // ============================================================
  private async borrarPortada(url?: string | null): Promise<void> {
    if (!url) return;
    try {
      await this.uploadService.deleteImageByUrl(url);
    } catch {
      // Ignorar si no existe
    }
  }

  // ============================================================
  // CREAR JUEGO
  // ============================================================
  async crearJuego(data: CrearPCInput): Promise<JuegoPC> {
    const nombre = data.Nombre?.trim();

    if (!nombre) {
      throw new BadRequestException('El nombre es obligatorio');
    }

    const nextId = await this.getNextId();

    const nuevo = new this.juegoModel({
      Id: nextId,
      ...data,
      Nombre: nombre,
    });

    return nuevo.save();
  }

  // ============================================================
  // EDITAR JUEGO
  // ============================================================
  async actualizarJuego(
    data: ActualizarPCInput,
  ): Promise<JuegoPC | null> {
    const actual = await this.juegoModel
      .findOne({ Id: data.Id })
      .exec();

    if (!actual) return null;

    if (data.Nombre !== undefined) {
      const nombre = data.Nombre.trim();
      if (!nombre) {
        throw new BadRequestException('El nombre es obligatorio');
      }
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

  // ============================================================
  // ELIMINAR JUEGO
  // ============================================================
  async eliminarJuego(Id: number): Promise<boolean> {
    const actual = await this.juegoModel.findOne({ Id }).exec();

    if (!actual) return false;

    await this.borrarPortada(actual.Portada);

    const result = await this.juegoModel.deleteOne({ Id });

    return result.deletedCount === 1;
  }

  // ============================================================
  // CATÁLOGO NORMAL
  // ============================================================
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

    return {
      juegos: juegos.map((j) => this.formatear(j)),
      total,
    };
  }

  // ============================================================
  // DETALLES DE UN JUEGO
  // ============================================================
  async obtenerJuegoPorId(id: number) {
    const juego = await this.juegoModel
        .findOne({ Id: id }, { _id: 0 })
        .lean()
        .exec();

    return juego ? this.formatear(juego) : null;
    }

  // ============================================================
  // ÚLTIMOS ESTRENOS
  // ============================================================
  async obtenerUltimosEstrenos(
    limit: number,
  ): Promise<PCResult> {
    const juegos = await this.juegoModel
      .find(
        {
          Nombre: {
            $not: /\[online\]/i,
          },
        },
        {
          _id: 0,
        },
      )
      .sort({ Id: -1 })
      .limit(limit)
      .lean();

    return {
      juegos: juegos.map((j) => this.formatear(j)),
      total: juegos.length,
    };
  }

  // ============================================================
  // CATÁLOGO FILTRADO
  // ============================================================
  async filtrarCatalogo(filtros: any) {
    const {
      page,
      limit,
      nombre,
      tamanoMin,
      tamanoMax,
      annoMin,
      annoMax,
    } = filtros;

    const query: any = {};

    if (nombre) {
      query.Nombre = {
        $regex: escapeRegex(nombre),
        $options: 'i',
      };
    }

    if (tamanoMin !== undefined || tamanoMax !== undefined) {
      query.Tamano = {};

      if (tamanoMin !== undefined) query.Tamano.$gte = tamanoMin * 1024;
      if (tamanoMax !== undefined) query.Tamano.$lte = tamanoMax * 1024;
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

    return {
      juegos: juegos.map((j) => this.formatear(j)),
      total,
    };
  }
}