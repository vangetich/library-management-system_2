import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';
@Injectable() export class GenresService {
 constructor(private prisma: PrismaService) {}
 create(data: CreateGenreDto) { return this.prisma.genre.create({ data }).catch((e: any) => { if(e.code==='P2002') throw new ConflictException('Genre already exists'); throw e; }); }
 findAll() { return this.prisma.genre.findMany({ include: { _count: { select: { books: true } } } }); }
 async findOne(id: number) { const row=await this.prisma.genre.findUnique({where:{id},include:{books:true}}); if(!row) throw new NotFoundException('Genre not found'); return row; }
 async update(id:number,data:UpdateGenreDto) { await this.findOne(id); return this.prisma.genre.update({where:{id},data}); }
 async remove(id:number) { await this.findOne(id); return this.prisma.genre.delete({where:{id}}); }
}
