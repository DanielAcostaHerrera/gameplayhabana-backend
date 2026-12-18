import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Juego } from './juegos.schema';
import { CatalogoResultType } from './types/catalogo-result.type';
import { Counter } from './counter.schema';
import { CrearJuegoInput } from './dto/create-juego.input';
import { ActualizarJuegoInput } from './dto/update-juego.input';
import { UploadService } from '../upload/upload.service';


function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class JuegosService {

    constructor(
        @InjectModel(Juego.name)
        private readonly juegoModel: Model<Juego>,

        @InjectModel(Counter.name)
        private readonly counterModel: Model<Counter>,

        private readonly uploadService: UploadService,
    ) {}

    // ============================================================
    // GENERAR ID AUTOINCREMENTAL
    // ============================================================

    private async getNextId(): Promise<number> {

        let counter = await this.counterModel.findOneAndUpdate(
            { name: 'juegos' },
            { $inc: { value: 1 } },
            { new: true }
        );

        if (!counter) {

            const maxJuego = await this.juegoModel
                .findOne()
                .sort({ Id: -1 })
                .exec();

            counter = await this.counterModel.create({
                name: 'juegos',
                value: maxJuego ? maxJuego.Id + 1 : 1,
            });
        }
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

    async crearJuego(data: CrearJuegoInput): Promise<Juego> {

        const nombre = data.Nombre?.trim();

        if (!nombre) {
            throw new BadRequestException(
                'El nombre es obligatorio'
            );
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
        data: ActualizarJuegoInput
    ): Promise<Juego | null> {

        const actual = await this.juegoModel
            .findOne({ Id: data.Id })
            .exec();

        if (!actual) return null;

        if (
            data.Portada &&
            data.Portada !== actual.Portada
        ) {

            await this.borrarPortada(
                actual.Portada
            );

        }

        return this.juegoModel.findOneAndUpdate(
            { Id: data.Id },
            { $set: data },
            { new: true }
        );

    }

    // ============================================================
    // ELIMINAR JUEGO
    // ============================================================

    async eliminarJuego(Id: number): Promise<boolean> {

        const actual = await this.juegoModel
            .findOne({ Id })
            .exec();

        if (!actual) return false;

        await this.borrarPortada(
            actual.Portada
        );


        const result = await this.juegoModel.deleteOne({
            Id
        });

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
                .exec(),

            this.juegoModel.countDocuments().exec(),
        ]);
        return {
            juegos,
            total
        };
    }

    // ============================================================
    // DETALLES DE UN JUEGO
    // ============================================================

    async obtenerJuegoPorId(id: number) {

        return this.juegoModel
            .findOne({ Id: id })
            .exec();
    }

    // ============================================================
    // ÚLTIMOS ESTRENOS
    // ============================================================

    async obtenerUltimosEstrenos(
        limit: number
    ): Promise<CatalogoResultType> {
        const juegos = await this.juegoModel
            .find(
                {
                    Nombre: {
                        $not: /\[online\]/i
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
            juegos,
            total: juegos.length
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
                $options: 'i'
            };
        }
        if (
            tamanoMin !== undefined ||
            tamanoMax !== undefined
        ) {
            query.Tamano = {};

            if (tamanoMin !== undefined)
                query.Tamano.$gte = tamanoMin * 1024;

            if (tamanoMax !== undefined)
                query.Tamano.$lte = tamanoMax * 1024;
        }
        if (
            annoMin !== undefined ||
            annoMax !== undefined
        ) {
            query.AnnoAct = {};

            if (annoMin !== undefined)
                query.AnnoAct.$gte = annoMin;

            if (annoMax !== undefined)
                query.AnnoAct.$lte = annoMax;

        }

        const juegos = await this.juegoModel
            .find(query, { _id: 0 })
            .sort({ Nombre: 1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .exec();

        const total = await this.juegoModel
            .countDocuments(query);

        return {
            juegos,
            total
        };
    }

}