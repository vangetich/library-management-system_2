import { IsOptional, IsString, MinLength } from 'class-validator';
export class UpdateGenreDto { @IsOptional() @IsString() @MinLength(1) name?: string; }
