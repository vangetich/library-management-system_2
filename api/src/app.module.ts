import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module.js';
import { BooksModule } from './books/books.module.js';
import { GenresModule } from './genres/genres.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';

@Module({ imports: [PrismaModule, BooksModule, GenresModule, AuthModule, UsersModule, ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }])], providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }] })
export class AppModule {}
