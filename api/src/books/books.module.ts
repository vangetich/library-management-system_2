import { Module } from '@nestjs/common'; import { BooksController } from './books.controller.js'; import { BooksService } from './books.service.js'; import { RolesGuard } from '../auth/roles.guard.js';
@Module({controllers:[BooksController],providers:[BooksService,RolesGuard]}) export class BooksModule {}
